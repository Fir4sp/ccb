<?php
/* =====================================================================
   Sistema CCB v2 — nucleo/ccb1/ponte.php
   Faz o CNS Limpeza do Sistema CCB v1 (CnsControlador, EstoqueControlador, Estoque — copiados SEM mudança de regra)
   rodar dentro do sistema novo (base SGClim): mesmo banco, mesmo login, mesmas Casas de Oração.
   Aqui ficam só as "traduções": Db → db() do sistema novo; Sessao/Acesso → perfis do sistema novo;
   Auditoria → auditar(); Anexos → tabela anexos do sistema novo.
   ===================================================================== */
declare(strict_types=1);
namespace Ccb;

if (!defined('KSAAS')) { http_response_code(403); exit; }

require_once __DIR__ . '/Http.php';

/* Resposta::json(…, 201) dos controladores vira retorno normal */
final class RespostaPronta extends \RuntimeException { public function __construct(public readonly mixed $dados) { parent::__construct('resposta'); } }
final class Resposta { public static function json(mixed $dados, int $status = 200): never { throw new RespostaPronta($dados); } }

final class Db
{
    public static function pdo(): \PDO { return \db(); }
    public static function run(string $sql, array $params = []): \PDOStatement { $st = self::pdo()->prepare($sql); $st->execute($params); return $st; }
    public static function one(string $sql, array $params = []): ?array { $r = self::run($sql, $params)->fetch(); return $r === false ? null : $r; }
    public static function all(string $sql, array $params = []): array { return self::run($sql, $params)->fetchAll(); }
    public static function insert(string $sql, array $params = []): int { self::run($sql, $params); return (int) self::pdo()->lastInsertId(); }
    public static function transacao(callable $fn): mixed
    {
        $pdo = self::pdo();
        if ($pdo->inTransaction()) return $fn();
        $pdo->beginTransaction();
        try { $r = $fn(); $pdo->commit(); return $r; }
        catch (\Throwable $e) { if ($pdo->inTransaction()) $pdo->rollBack(); throw $e; }
    }
    public static function in(array $ids): string { return $ids ? '(' . implode(',', array_fill(0, count($ids), '?')) . ')' : '(NULL)'; }
}

final class Sessao
{
    public static function tenantId(): int { return (int) \tenant(); }
    public static function usuario(): array { $u = \eu(); return ['id' => (int) $u['id'], 'nome' => $u['nome'], 'tenant_id' => (int) $u['tenant_id']]; }
}

/* Perfis do sistema novo → perfis do CCB v1 (as regras do CNS usam os nomes da v1) */
final class Acesso
{
    public const PERFIL_V1 = [
        'admin' => 'administrador', 'cliente' => 'casa_oracao', 'orientadora' => 'orientadora_cns', 'coord_cns' => 'coordenacao_cns',
        'compras' => 'compras', 'coord' => 'coordenacao_manutencao', 'gestao' => 'gestao_manutencao', 'tecnico' => 'equipe_manutencao',
        'procurador' => 'procurador', 'seguranca' => 'seguranca_trabalho',
        'escrita' => 'casa_oracao', 'sec_manut' => 'gestao_manutencao', 'sec_setor' => 'secretaria_setor',   /* CCB v2.1: a Escrita usa o CNS como a Casa */
    ];
    /* mesmas permissões do CNS que a v1 dava a cada perfil (Catalogo::permissoesDoPerfil) */
    public const PERMISSOES = [
        'administrador'   => ['cns.ver'],
        'casa_oracao'     => ['cns.ver', 'cns.pedir'],
        'orientadora_cns' => ['cns.ver', 'cns.pedir', 'cns.conferir'],
        'coordenacao_cns' => ['cns.ver', 'cns.pedir', 'cns.conferir', 'cns.gerir', 'cns.compras'],
        'compras'         => ['cns.ver', 'cns.compras'],
    ];
    private static ?array $cache = null;

    public static function contexto(): array
    {
        if (self::$cache !== null) return self::$cache;
        $u = \eu();
        $perfis = [];
        foreach (\perfis_de($u) as $p) if (isset(self::PERFIL_V1[$p])) $perfis[] = self::PERFIL_V1[$p];
        $perfis = array_values(array_unique($perfis));
        $perm = [];
        foreach ($perfis as $p) $perm = array_merge($perm, self::PERMISSOES[$p] ?? []);
        $gp = [];
        foreach (Db::all('SELECT perfil, grupo_id FROM usuario_grupos WHERE tenant_id = ? AND usuario_id = ?', [Sessao::tenantId(), (int) $u['id']]) as $r)
            $gp[self::PERFIL_V1[$r['perfil']] ?? $r['perfil']][] = (int) $r['grupo_id'];
        $escopoTenant = (bool) array_diff($perfis, ['casa_oracao', 'orientadora_cns']);
        $grupos = [];
        foreach ($gp as $p => $l) if (in_array($p, $perfis, true)) $grupos = array_merge($grupos, $l);
        return self::$cache = ['perfis' => $perfis, 'permissoes' => array_values(array_unique($perm)), 'grupos' => array_values(array_unique($grupos)),
                               'grupos_perfil' => $gp, 'areas' => [], 'escopo_tenant' => $escopoTenant];
    }
    public static function tem(string $permissao): bool { return in_array($permissao, self::contexto()['permissoes'], true); }
    public static function exigir(string $permissao): void { if (!self::tem($permissao)) throw HttpErro::proibido(); }
    public static function temPerfil(string $perfil): bool { return in_array($perfil, self::contexto()['perfis'], true); }
    /** Casas ligadas ao usuário da Casa de Oração (perfil "cliente" do sistema novo). */
    public static function casasDoUsuario(): array
    {
        $u = \eu();
        $l = array_map('intval', array_column(Db::all('SELECT cliente_id FROM usuario_clientes WHERE tenant_id = ? AND usuario_id = ?', [Sessao::tenantId(), (int) $u['id']]), 'cliente_id'));
        if (!empty($u['cliente_id'])) $l[] = (int) $u['cliente_id'];
        return array_values(array_unique($l));
    }
    public static function casasVisiveis(): array
    {
        $t = Sessao::tenantId();
        $ctx = self::contexto();
        if ($ctx['escopo_tenant']) return array_map('intval', array_column(Db::all('SELECT id FROM casas_oracao WHERE tenant_id = ?', [$t]), 'id'));
        $ids = [];
        if ($ctx['grupos']) $ids = array_column(Db::all('SELECT id FROM casas_oracao WHERE tenant_id = ? AND grupo_id IN ' . Db::in($ctx['grupos']), array_merge([$t], $ctx['grupos'])), 'id');
        if (self::temPerfil('casa_oracao')) $ids = array_merge($ids, self::casasDoUsuario());
        return array_values(array_unique(array_map('intval', $ids)));
    }
    public static function gruposDoPerfil(string $perfil): array { return self::contexto()['grupos_perfil'][$perfil] ?? []; }
    public static function casasDaOrientadora(): array
    {
        if (!self::temPerfil('orientadora_cns')) return [];
        $g = self::gruposDoPerfil('orientadora_cns');
        if (!$g) return [];
        return array_map('intval', array_column(Db::all('SELECT id FROM casas_oracao WHERE tenant_id = ? AND grupo_id IN ' . Db::in($g), array_merge([Sessao::tenantId()], $g)), 'id'));
    }
    public static function areas(): array { return []; }
    public static function ehDaArea(?int $areaId): bool { return false; }
    public static function podeVerCasa(int $casaId): bool { return in_array($casaId, self::casasVisiveis(), true); }
    public static function limparCache(): void { self::$cache = null; }
}

final class Auditoria
{
    public static function registrar(string $acao, string $entidade, ?int $entidadeId, ?array $antes, ?array $depois, ?string $ip = null, ?int $tenantId = null, ?int $usuarioId = null): void
    {
        $txt = $depois !== null ? json_encode($depois, JSON_UNESCAPED_UNICODE) : ($antes !== null ? 'antes: ' . json_encode($antes, JSON_UNESCAPED_UNICODE) : null);
        \auditar('cns_' . $acao, $entidade, $entidadeId, $txt !== null ? mb_substr($txt, 0, 2000) : null);
    }
}

/* Foto do produto (data URL vinda do app): regravada em JPEG (tira GPS e conteúdo escondido) e guardada na tabela anexos do sistema novo */
final class Anexos
{
    public const LADO_MAX = 1600;
    public static function salvar(int $t, string $donoTipo, int $donoId, string $categoria, mixed $dataUrl, ?string $nome, bool $aceitaPdf = false, ?string $expiraEm = null): array
    {
        if (!is_string($dataUrl) || !preg_match('#^data:([\w/+.-]+);base64,(.+)$#s', $dataUrl, $m)) throw HttpErro::invalido(['arquivo' => 'Arquivo inválido.']);
        $bytes = base64_decode($m[2], true);
        if ($bytes === false || $bytes === '' || strlen($bytes) > 8 * 1024 * 1024) throw HttpErro::invalido(['arquivo' => 'Foto inválida ou maior que 8 MB.']);
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->buffer($bytes) ?: '';
        if (!in_array($mime, ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], true)) throw HttpErro::invalido(['arquivo' => 'Envie uma foto (JPG ou PNG).']);
        $img = @imagecreatefromstring($bytes);
        if (!$img) throw HttpErro::invalido(['arquivo' => 'Não foi possível ler esta foto.']);
        [$w, $h] = [imagesx($img), imagesy($img)];
        $f = min(1, self::LADO_MAX / max($w, $h));
        if ($f < 1) { $n = imagescale($img, (int) round($w * $f), (int) round($h * $f)); imagedestroy($img); $img = $n; [$w, $h] = [imagesx($img), imagesy($img)]; }
        $rel = sprintf('%d/%s/%s.jpg', $t, date('Y/m'), bin2hex(random_bytes(16)));
        $dir = \ARQUIVOS_DIR . '/' . dirname($rel);
        if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) throw new \RuntimeException('Não foi possível criar a pasta de arquivos.');
        imagejpeg($img, \ARQUIVOS_DIR . '/' . $rel, 82);
        imagedestroy($img);
        $id = Db::insert('INSERT INTO anexos (tenant_id, dono_tipo, dono_id, categoria, nome_original, caminho, mime, tamanho, largura, altura, criado_por) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
            [$t, $donoTipo, $donoId, $categoria, $nome ? mb_substr($nome, 0, 200) : null, $rel, 'image/jpeg', (int) filesize(\ARQUIVOS_DIR . '/' . $rel), $w, $h, Sessao::usuario()['id']]);
        return ['id' => $id];
    }
    public static function excluir(int $t, int $id): void
    {
        $a = Db::one('SELECT caminho FROM anexos WHERE tenant_id = ? AND id = ?', [$t, $id]);
        Db::run('UPDATE anexos SET excluido_em = NOW() WHERE tenant_id = ? AND id = ?', [$t, $id]);
        if ($a) @unlink(\ARQUIVOS_DIR . '/' . $a['caminho']);
    }
}

require_once __DIR__ . '/Estoque.php';
require_once __DIR__ . '/CnsControlador.php';
require_once __DIR__ . '/EstoqueControlador.php';

/* as mesmas rotas da v1 (backend/public/index.php) */
const CNS_ROTAS = [
    ['GET', '/cns/resumo', 'Cns', 'resumo'], ['GET', '/cns/loja', 'Cns', 'loja'], ['PUT', '/cns/loja', 'Cns', 'salvarCarrinho'],
    ['GET', '/cns/pedidos', 'Cns', 'listarPedidos'], ['GET', '/cns/pedidos/{id}', 'Cns', 'verPedido'],
    ['POST', '/cns/pedidos/{id}/acoes', 'Cns', 'acaoPedido'], ['DELETE', '/cns/pedidos/{id}', 'Cns', 'excluirPedido'],
    ['GET', '/cns/ciclos', 'Cns', 'listarCiclos'], ['POST', '/cns/ciclos', 'Cns', 'criarCiclo'], ['PUT', '/cns/ciclos/{id}', 'Cns', 'editarCiclo'],
    ['POST', '/cns/ciclos/{id}/acoes', 'Cns', 'acaoCiclo'], ['GET', '/cns/ciclos/{id}/consolidado', 'Cns', 'consolidado'],
    ['POST', '/cns/ciclos/{id}/receber', 'Cns', 'receberCompra'], ['PUT', '/cns/ciclos/{id}/compra', 'Cns', 'salvarCompra'],
    ['GET', '/cns/agenda', 'Cns', 'verAgenda'], ['PUT', '/cns/agenda', 'Cns', 'salvarAgenda'],
    ['GET', '/estoque/locais', 'Estoque', 'locais'], ['GET', '/estoque/locais/{id}', 'Estoque', 'ver'],
    ['POST', '/estoque/locais/{id}/contagem', 'Estoque', 'contar'], ['POST', '/estoque/locais/{id}/movimentos', 'Estoque', 'movimentar'],
    ['GET', '/cns/produtos', 'Cns', 'listarProdutos'], ['POST', '/cns/produtos', 'Cns', 'criarProduto'],
    ['PUT', '/cns/produtos/{id}', 'Cns', 'editarProduto'], ['POST', '/cns/produtos/{id}/foto', 'Cns', 'fotoProduto'],
];

/** Garante o DML Central e um DML Local para cada Casa de Oração (a v1 criava ao cadastrar a casa). */
function cns_sincronizar_dmls(int $t): void
{
    Estoque::central($t);
    Db::run("INSERT INTO locais_estoque (tenant_id, tipo, casa_id, nome)
             SELECT c.tenant_id, 'local', c.id, CONCAT('DML Local — ', c.nome) FROM casas_oracao c
              WHERE c.tenant_id = ? AND c.ativo = 1 AND NOT EXISTS (SELECT 1 FROM locais_estoque l WHERE l.tenant_id = c.tenant_id AND l.casa_id = c.id)", [$t]);
}

/** Executa uma rota da v1: devolve os dados ou lança HttpErro. */
function cns_despachar(string $metodo, string $caminho, array $query, array $corpo): mixed
{
    $caminho = '/' . trim(parse_url($caminho, PHP_URL_PATH) ?: '', '/');
    foreach (CNS_ROTAS as [$m, $padrao, $ctl, $acao]) {
        $re = '#^' . preg_replace('#\{(\w+)\}#', '(\d+)', $padrao) . '$#';
        if ($m !== $metodo || !preg_match($re, $caminho, $mm)) continue;
        $classe = $ctl === 'Cns' ? Controladores\CnsControlador::class : Controladores\EstoqueControlador::class;
        $r = new Requisicao($metodo, $caminho, $query, $corpo, (string) ($_SERVER['REMOTE_ADDR'] ?? ''), []);
        try { return $classe::$acao($r, ...array_map('intval', array_slice($mm, 1))); }
        catch (RespostaPronta $p) { return $p->dados; }
    }
    throw new HttpErro(404, 'Endereço não encontrado.');
}

<?php
/* CCB v2 — api/importar.php  ·  importação ÚNICA dos dados da v1 (sistema antigo do CCB)
   Traz: grupos, Casas de Oração, usuários (com a MESMA senha, perfis convertidos e grupos/casas) e o catálogo de limpeza
   (com as fotos, se a pasta de arquivos da v1 estiver configurada). Chamados, obras e pedidos de teste NÃO vêm.

   Como ligar (no servidor, só no nucleo/config.php — nunca no GitHub), um dos dois jeitos:
     1) define('V1_PASTA', '/caminho/da/pasta/do/ccb/antigo');   // o importador lê sozinho o nucleo/config/config.local.php da v1
                                                                  // e as fotos de nucleo/arquivos — nenhuma senha é copiada
     2) define('V1_DB_HOST', ...); define('V1_DB_NOME', ...); define('V1_DB_USUARIO', ...); define('V1_DB_SENHA', ...);
        define('V1_ARQUIVOS_DIR', '...');   // opcional: fotos dos produtos
   Depois de importar, apague essas linhas do config.php.

   Ações (só administrador): estado · simular (faz tudo e desfaz, mostrando o que aconteceria) · gravar {confirmar:true}.
   Só grava uma vez: fica marcado em config 'importacao_v1'. */
if (!defined('KSAAS')) { http_response_code(403); exit; }

/* v1 → v2 */
const IMP_PERFIS = [
    'administrador' => 'admin', 'coordenacao_manutencao' => 'coord', 'gestao_manutencao' => 'gestao', 'procurador' => 'procurador',
    'seguranca_trabalho' => 'seguranca', 'equipe_manutencao' => 'tecnico', 'engenharia' => 'coord',
    'orientadora_cns' => 'orientadora', 'coordenacao_cns' => 'coord_cns', 'compras' => 'compras', 'casa_oracao' => 'cliente',
];
/* perfil principal (define a tela inicial): o primeiro desta lista que a pessoa tiver */
const IMP_ORDEM = ['admin', 'coord', 'gestao', 'procurador', 'seguranca', 'coord_cns', 'orientadora', 'compras', 'tecnico', 'cliente'];

/* dados de acesso da v1: lidos do config.local.php da própria v1 (V1_PASTA) ou dos V1_DB_* */
function imp_cfg() {
    static $c = null;
    if ($c !== null) return $c;
    if (defined('V1_PASTA')) {
        $arq = rtrim(V1_PASTA, '/') . '/nucleo/config/config.local.php';
        $v = is_file($arq) ? (include $arq) : null;
        if (!is_array($v) || !is_array($v['db'] ?? null)) return $c = false;
        $db = $v['db'];
        return $c = ['host' => ($db['host'] ?? 'localhost') . (!empty($db['port']) ? ';port=' . (int) $db['port'] : ''), 'nome' => $db['nome'] ?? '', 'usuario' => $db['usuario'] ?? '', 'senha' => $db['senha'] ?? '',
                     'arquivos' => is_string($v['pasta_arquivos'] ?? null) && $v['pasta_arquivos'] !== '' ? $v['pasta_arquivos'] : rtrim(V1_PASTA, '/') . '/nucleo/arquivos'];
    }
    if (defined('V1_DB_NOME') && defined('V1_DB_USUARIO') && defined('V1_DB_SENHA'))
        return $c = ['host' => defined('V1_DB_HOST') ? V1_DB_HOST : 'localhost', 'nome' => V1_DB_NOME, 'usuario' => V1_DB_USUARIO, 'senha' => V1_DB_SENHA,
                     'arquivos' => defined('V1_ARQUIVOS_DIR') ? V1_ARQUIVOS_DIR : null];
    return $c = false;
}
function imp_configurado() { return (bool) imp_cfg(); }

function imp_v1() {
    $c = imp_cfg();
    if (!$c) erro(defined('V1_PASTA') ? 'Não achei o config.local.php da v1 na pasta informada em V1_PASTA. Confira o caminho.' : 'A importação não está ligada: falta V1_PASTA no config.php do servidor.');
    static $pdo = null;
    if ($pdo) return $pdo;
    try {
        $pdo = new PDO('mysql:host=' . $c['host'] . ';dbname=' . $c['nome'] . ';charset=utf8mb4', $c['usuario'], $c['senha'],
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    } catch (Throwable $e) { erro('Não consegui abrir o banco da v1. Confira a pasta (V1_PASTA) ou os dados V1_DB_* no config.php do servidor.'); }
    return $pdo;
}
function imp_l($sql, $p = []) { $s = imp_v1()->prepare($sql); $s->execute($p); return $s->fetchAll(); }

/* lê tudo o que interessa da v1 */
function imp_ler() {
    $ts = imp_l("SELECT id, nome FROM tenants ORDER BY id");
    if (!$ts) erro('O banco da v1 não tem nenhuma organização.');
    if (count($ts) > 1 && !defined('V1_TENANT_ID')) erro('O banco da v1 tem mais de uma organização. Defina V1_TENANT_ID no config.php.');
    $t = defined('V1_TENANT_ID') ? (int) V1_TENANT_ID : (int) $ts[0]['id'];
    $tem = function ($tab, $col) { try { imp_l("SELECT `$col` FROM `$tab` LIMIT 0"); return true; } catch (Throwable $e) { return false; } };
    $colsProd = array_values(array_filter(['codigo', 'fornecedor', 'nome', 'familia', 'variacao', 'embalagem', 'unidade', 'categoria', 'foto_id', 'preco_ref', 'max_por_pedido', 'minimo_central', 'ativo', 'ordem'],
        function ($c) use ($tem) { return $tem('cns_produtos', $c); }));
    return [
        'tenant' => $t,
        'grupos' => imp_l("SELECT id, nome, ativo FROM grupos WHERE tenant_id = ? ORDER BY id", [$t]),
        'casas' => imp_l("SELECT * FROM casas_oracao WHERE tenant_id = ? ORDER BY id", [$t]),
        'usuarios' => imp_l("SELECT id, nome, email, telefone, senha_hash, trocar_senha, ativo FROM usuarios WHERE tenant_id = ? AND plataforma_admin = 0 ORDER BY id", [$t]),
        'perfis' => imp_l("SELECT up.usuario_id, p.codigo, up.grupo_id FROM usuarios_perfis up JOIN perfis p ON p.id = up.perfil_id WHERE up.tenant_id = ?", [$t]),
        'casasUsuario' => imp_l("SELECT usuario_id, casa_id FROM usuarios_casas WHERE tenant_id = ? ORDER BY usuario_id, casa_id", [$t]),
        'produtos' => imp_l("SELECT id, " . implode(', ', $colsProd) . " FROM cns_produtos WHERE tenant_id = ? ORDER BY ordem, id", [$t]),
        'fotos' => $tem('cns_produtos', 'foto_id') ? imp_l("SELECT a.id, a.caminho, a.mime, a.nome_original FROM anexos a JOIN cns_produtos p ON p.foto_id = a.id AND p.tenant_id = a.tenant_id
                                                            WHERE a.tenant_id = ? AND a.excluido_em IS NULL", [$t]) : [],
    ];
}

/* copia a foto da v1 para a pasta da v2; devolve o id do anexo ou null */
function imp_foto($a, $tid, $prodId, $uid, $gravar, $donoTipo = 'cns_produto') {
    $dirV1 = imp_cfg()['arquivos'] ?? null;
    if (!$dirV1 || !$a) return null;
    $orig = rtrim($dirV1, '/') . '/' . ltrim((string) $a['caminho'], '/');
    if (strpos($a['caminho'], '..') !== false || !is_file($orig)) return null;
    if (!$gravar) return -1;   /* simulação: conta, não copia */
    $ext = strtolower(pathinfo($orig, PATHINFO_EXTENSION)) ?: 'jpg';
    if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'gif'], true)) return null;
    $rel = sprintf('%d/%s/%s.%s', $tid, date('Y/m'), bin2hex(random_bytes(16)), $ext);
    $dir = ARQUIVOS_DIR . '/' . dirname($rel);
    if (!is_dir($dir) && !@mkdir($dir, 0750, true) && !is_dir($dir)) return null;
    if (!@copy($orig, ARQUIVOS_DIR . '/' . $rel)) return null;
    $tam = @getimagesize(ARQUIVOS_DIR . '/' . $rel) ?: [null, null];
    q("INSERT INTO anexos (tenant_id, dono_tipo, dono_id, categoria, nome_original, caminho, mime, tamanho, largura, altura, criado_por) VALUES (?, ?, ?, 'foto', ?, ?, ?, ?, ?, ?, ?)",
      [$tid, $donoTipo, $prodId, $a['nome_original'], $rel, $a['mime'] ?: 'image/jpeg', (int) filesize(ARQUIVOS_DIR . '/' . $rel), $tam[0], $tam[1], $uid]);
    return (int) db()->lastInsertId();
}

/* faz a importação; com $gravar = false tudo é desfeito no fim (simulação) */
function imp_executar($gravar) {
    $u = eu(); $tid = (int) $u['tenant_id']; $uid = (int) $u['id'];
    $v = imp_ler();
    $avisos = []; $n = ['grupos' => 0, 'gruposExistentes' => 0, 'casas' => 0, 'casasExistentes' => 0, 'casasInativas' => 0,
                         'usuarios' => 0, 'usuariosPulados' => 0, 'produtos' => 0, 'produtosAtualizados' => 0, 'produtosRemovidos' => 0, 'fotos' => 0, 'fotosFaltando' => 0];
    $porPerfil = [];
    db()->beginTransaction();
    try {
        /* grupos (mesmo nome = o mesmo grupo) */
        $mg = [];
        foreach ($v['grupos'] as $g) {
            $ex = valor("SELECT id FROM grupos WHERE tenant_id = ? AND nome = ?", [$tid, $g['nome']]);
            if ($ex) { $mg[(int) $g['id']] = (int) $ex; $n['gruposExistentes']++; continue; }
            q("INSERT INTO grupos (tenant_id, nome, ativo) VALUES (?, ?, ?)", [$tid, mb_substr($g['nome'], 0, 80), (int) $g['ativo']]);
            $mg[(int) $g['id']] = (int) db()->lastInsertId(); $n['grupos']++;
        }
        /* casas → clientes (mesmo código = a mesma casa). Casa inativa na v1 entra arquivada. */
        $mc = [];
        foreach ($v['casas'] as $c) {
            $ex = $c['codigo'] !== '' ? valor("SELECT id FROM clientes WHERE tenant_id = ? AND codigo = ? AND excluido_em IS NULL", [$tid, $c['codigo']]) : false;
            if ($ex) { $mc[(int) $c['id']] = (int) $ex; $n['casasExistentes']++; continue; }
            $end = implode(' · ', array_filter([trim((string) $c['endereco']), trim((string) ($c['bairro'] ?? '')), trim((string) ($c['cidade'] ?? '')), trim((string) ($c['cep'] ?? ''))]));
            $obs = implode("\n", array_filter([
                !empty($c['horarios_culto']) ? 'Cultos: ' . $c['horarios_culto'] : '', !empty($c['capacidade']) ? 'Capacidade: ' . $c['capacidade'] . ' pessoas' : '',
                trim((string) ($c['observacoes'] ?? ''))]));
            q("INSERT INTO clientes (tenant_id, numero, nome, codigo, grupo_id, tipo_pessoa, contato, endereco, situacao, obs, criado_por, excluido_em)
               VALUES (?, ?, ?, ?, ?, 'PJ', ?, ?, 'antigo', ?, ?, ?)",
              [$tid, numero_livre('cliente', 'clientes', $tid), mb_substr($c['nome'], 0, 200), mb_substr((string) $c['codigo'], 0, 20) ?: null, $mg[(int) $c['grupo_id']] ?? null,
               mb_substr((string) ($c['responsaveis'] ?? ''), 0, 150) ?: null, mb_substr($end, 0, 255) ?: null, $obs ?: null, $uid, (int) $c['ativo'] ? null : date('Y-m-d H:i:s')]);
            $mc[(int) $c['id']] = (int) db()->lastInsertId(); $n['casas']++;
            if (!(int) $c['ativo']) $n['casasInativas']++;
        }
        /* usuários: mesma senha (o hash vem igual), perfis convertidos */
        $perfisDe = []; foreach ($v['perfis'] as $p) $perfisDe[(int) $p['usuario_id']][] = $p;
        $casasDe = []; foreach ($v['casasUsuario'] as $x) if (isset($mc[(int) $x['casa_id']])) $casasDe[(int) $x['usuario_id']][] = $mc[(int) $x['casa_id']];
        foreach ($v['usuarios'] as $us) {
            $email = mb_strtolower(trim($us['email']));
            if (valor("SELECT id FROM usuarios WHERE tenant_id = ? AND email = ? AND excluido_em IS NULL", [$tid, $email])) {
                $n['usuariosPulados']++; $avisos[] = 'Usuário já existe no sistema novo, ficou como está: ' . $email; continue;
            }
            $ps = []; $grp = [];
            foreach ($perfisDe[(int) $us['id']] ?? [] as $p) {
                $novo = IMP_PERFIS[$p['codigo']] ?? null;
                if (!$novo) { $avisos[] = $email . ': perfil "' . $p['codigo'] . '" da v1 não existe no sistema novo (ignorado).'; continue; }
                if ($p['codigo'] === 'engenharia') $avisos[] = $email . ': perfil Engenharia virou Coordenação (as obras agora são OS comuns).';
                $ps[$novo] = true;
                if ($p['grupo_id'] && isset($mg[(int) $p['grupo_id']]) && in_array($novo, ['coord', 'orientadora'], true)) $grp[$novo][] = $mg[(int) $p['grupo_id']];
            }
            $ps = array_keys($ps);
            if (!$ps) { $n['usuariosPulados']++; $avisos[] = 'Usuário sem perfil na v1, não importado: ' . $email; continue; }
            if (in_array('cliente', $ps, true) && count($ps) > 1) {   /* no sistema novo a casa não acumula com perfis da equipe */
                $ps = array_values(array_diff($ps, ['cliente']));
                $avisos[] = $email . ': tinha perfil de Casa de Oração junto com perfis da equipe; ficou só com os da equipe.';
            }
            $principal = null; foreach (IMP_ORDEM as $o) if (in_array($o, $ps, true)) { $principal = $o; break; }
            $casas = array_values(array_unique($casasDe[(int) $us['id']] ?? []));
            if ($principal === 'cliente' && !$casas) $avisos[] = $email . ': perfil de Casa de Oração sem casa ligada na v1 (ligue a casa em Usuários).';
            q("INSERT INTO usuarios (tenant_id, nome, email, telefone, perfil, status, senha_hash, trocar_senha, cliente_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
              [$tid, mb_substr($us['nome'], 0, 150), $email, mb_substr((string) $us['telefone'], 0, 30) ?: null, $principal, (int) $us['ativo'] ? 'ativo' : 'inativo',
               $us['senha_hash'], (int) $us['trocar_senha'], $principal === 'cliente' && $casas ? $casas[0] : null]);
            $novoId = (int) db()->lastInsertId(); $n['usuarios']++;
            if ($principal !== 'cliente') foreach ($ps as $p) q("INSERT INTO usuario_perfis (tenant_id, usuario_id, perfil, criado_por) VALUES (?, ?, ?, ?)", [$tid, $novoId, $p, $uid]);
            if ($principal === 'cliente') foreach (array_slice($casas, 1) as $c) q("INSERT INTO usuario_clientes (tenant_id, usuario_id, cliente_id) VALUES (?, ?, ?)", [$tid, $novoId, $c]);
            foreach ($grp as $perf => $gs) foreach (array_unique($gs) as $g) q("INSERT IGNORE INTO usuario_grupos (tenant_id, usuario_id, perfil, grupo_id) VALUES (?, ?, ?, ?)", [$tid, $novoId, $perf, $g]);
            foreach ($ps as $p) $porPerfil[$p] = ($porPerfil[$p] ?? 0) + 1;
        }
        /* catálogo de limpeza: o do sistema novo (exemplos) sai, se não foi usado em pedido; entra o da v1 */
        if ($v['produtos']) {
            foreach (linhas("SELECT id FROM cns_produtos p WHERE p.tenant_id = ? AND NOT EXISTS (SELECT 1 FROM cns_pedidos_itens i WHERE i.tenant_id = p.tenant_id AND i.produto_id = p.id)", [$tid]) as $p) {
                q("DELETE FROM estoque_saldos WHERE tenant_id = ? AND produto_id = ?", [$tid, $p['id']]);
                q("DELETE FROM cns_produtos WHERE tenant_id = ? AND id = ?", [$tid, $p['id']]);
                $n['produtosRemovidos']++;
            }
        }
        $fotos = []; foreach ($v['fotos'] as $a) $fotos[(int) $a['id']] = $a;
        foreach ($v['produtos'] as $p) {
            $campos = $p; unset($campos['id'], $campos['foto_id']);
            $ex = valor("SELECT id FROM cns_produtos WHERE tenant_id = ? AND nome = ? AND " . ($p['embalagem'] === null ? "embalagem IS NULL" : "embalagem = ?"),
                        array_merge([$tid, $p['nome']], $p['embalagem'] === null ? [] : [$p['embalagem']]));
            if ($ex) {
                $set = implode(', ', array_map(function ($k) { return "`$k` = ?"; }, array_keys($campos)));
                q("UPDATE cns_produtos SET $set WHERE id = ? AND tenant_id = ?", array_merge(array_values($campos), [$ex, $tid]));
                $pid = (int) $ex; $n['produtosAtualizados']++;
            } else {
                $campos['tenant_id'] = $tid;
                q("INSERT INTO cns_produtos (`" . implode('`, `', array_keys($campos)) . "`) VALUES (" . implode(', ', array_fill(0, count($campos), '?')) . ")", array_values($campos));
                $pid = (int) db()->lastInsertId(); $n['produtos']++;
            }
            if (!empty($p['foto_id'])) {
                $f = imp_foto($fotos[(int) $p['foto_id']] ?? null, $tid, $pid, $uid, $gravar);
                if ($f) { $n['fotos']++; if ($f > 0) q("UPDATE cns_produtos SET foto_id = ? WHERE id = ? AND tenant_id = ?", [$f, $pid, $tid]); }
                else $n['fotosFaltando']++;
            }
        }
        if ($n['fotosFaltando']) $avisos[] = $n['fotosFaltando'] . ' foto(s) de produto não encontrada(s)' . (!empty(imp_cfg()['arquivos']) ? ' na pasta de arquivos da v1.' : ': a pasta de arquivos da v1 não está configurada.');
        if ($gravar) {
            require_once dirname(__DIR__) . '/nucleo/ccb1/ponte.php';
            \Ccb\cns_sincronizar_dmls($tid);   /* um DML para cada casa nova */
            q("INSERT INTO config (tenant_id, chave, valor) VALUES (?, 'importacao_v1', ?) ON DUPLICATE KEY UPDATE valor = VALUES(valor)",
              [$tid, json_encode(['em' => date('Y-m-d H:i:s'), 'por' => $uid, 'numeros' => $n], JSON_UNESCAPED_UNICODE)]);
            db()->commit();
            auditar('importacao_v1', 'config', 0, json_encode($n));
        } else {
            db()->rollBack();
        }
    } catch (Throwable $e) {
        if (db()->inTransaction()) db()->rollBack();
        throw $e;
    }
    ksort($porPerfil);
    return ['gravado' => $gravar, 'numeros' => $n, 'porPerfil' => $porPerfil, 'avisos' => array_slice($avisos, 0, 200)];
}

/* CCB v2.1 — complemento das casas: traz da v1 o ministério (casas_ministerio) e a foto de capa (anexos 'casa' / 'foto_casa')
   das casas que já foram importadas (mesmo código). Só preenche o que está vazio na v2; nada é apagado. */
function imp_complementar($gravar) {
    $u = eu(); $tid = (int) $u['tenant_id']; $uid = (int) $u['id'];
    $t = (int) imp_ler()['tenant'];
    $casasV1 = imp_l("SELECT id, codigo, nome, horarios_culto FROM casas_oracao WHERE tenant_id = ?", [$t]);
    $minV1 = []; try { foreach (imp_l("SELECT casa_id, cargo, nome, telefone FROM casas_ministerio WHERE tenant_id = ? ORDER BY casa_id, ordem, id", [$t]) as $m) $minV1[(int) $m['casa_id']][] = ['cargo' => $m['cargo'], 'nome' => $m['nome'], 'telefone' => (string) $m['telefone']]; } catch (Throwable $e) {}
    $fotoV1 = []; try { foreach (imp_l("SELECT id, dono_id, caminho, mime, nome_original FROM anexos WHERE tenant_id = ? AND dono_tipo = 'casa' AND categoria = 'foto_casa' AND excluido_em IS NULL ORDER BY capa DESC, ordem, id", [$t]) as $a) if (!isset($fotoV1[(int) $a['dono_id']])) $fotoV1[(int) $a['dono_id']] = $a; } catch (Throwable $e) {}
    $n = ['casas' => 0, 'ministerio' => 0, 'fotos' => 0, 'fotosFaltando' => 0, 'semPar' => 0];
    db()->beginTransaction();
    try {
        foreach ($casasV1 as $c) {
            $v2 = $c['codigo'] !== '' ? linha("SELECT id, ministerio, foto_anexo_id FROM clientes WHERE tenant_id = ? AND codigo = ? AND excluido_em IS NULL", [$tid, $c['codigo']]) : null;
            if (!$v2) { $n['semPar']++; continue; }
            $n['casas']++;
            $min = $minV1[(int) $c['id']] ?? [];
            if ($min && !$v2['ministerio']) { q("UPDATE clientes SET ministerio = ? WHERE id = ?", [json_encode($min, JSON_UNESCAPED_UNICODE), (int) $v2['id']]); $n['ministerio']++; }
            if (!empty($fotoV1[(int) $c['id']]) && !$v2['foto_anexo_id']) {
                $aid = imp_foto($fotoV1[(int) $c['id']], $tid, (int) $v2['id'], $uid, $gravar, 'cliente');
                if ($aid === null) $n['fotosFaltando']++;
                else { $n['fotos']++; if ($aid > 0) q("UPDATE clientes SET foto_anexo_id = ? WHERE id = ?", [$aid, (int) $v2['id']]); }
            }
        }
        if ($gravar) { db()->commit(); auditar('importacao_v1_casas', 'clientes', 0, json_encode($n)); } else db()->rollBack();
    } catch (Throwable $e) { if (db()->inTransaction()) db()->rollBack(); throw $e; }
    return ['gravado' => $gravar, 'numeros' => $n];
}

function imp_feito($tid) {
    $v = valor("SELECT valor FROM config WHERE tenant_id = ? AND chave = 'importacao_v1'", [$tid]);
    return $v ? json_decode((string) $v, true) : null;
}

return [
    'estado' => function ($d) {
        exigir_perfil('admin');
        return ['configurado' => imp_configurado(), 'fotos' => !empty((imp_cfg() ?: [])['arquivos']), 'feito' => imp_feito(tenant())];
    },
    'simular' => function ($d) {
        exigir_perfil('admin');
        if (imp_feito(tenant())) erro('A importação da v1 já foi feita.');
        return imp_executar(false);
    },
    /* CCB v2.1: ministério e foto das casas que já vieram da v1 — {gravar?: true} */
    'complementar' => function ($d) {
        exigir_perfil('admin');
        return imp_complementar(!empty($d['gravar']));
    },
    'gravar' => function ($d) {
        exigir_perfil('admin');
        if (empty($d['confirmar'])) erro('Confirme a importação.');
        if (imp_feito(tenant())) erro('A importação da v1 já foi feita.');
        return imp_executar(true);
    },
];

<?php
/* =====================================================================
   Sistema CCB v2.1 — nucleo/autocadastro.php
   Regras do autocadastro, usadas pela página pública (api/cadastro.php) e pelo administrador (api/usuarios.php).
   ===================================================================== */
if (!defined('KSAAS')) { http_response_code(403); exit; }

/* funções que a pessoa pode declarar. automatico = libera sozinho se não houver conflito.
   vinculo: casa (função local), grupo (marca o grupo) ou nenhum. Administrador nunca aparece aqui. */
const AUTOCAD_FUNCOES = [
    ['perfil' => 'cliente',     'nome' => 'Casa de Oração (conta da casa)',   'depto' => 'ADM',        'vinculo' => 'casa',  'automatico' => true],
    ['perfil' => 'tecnico',     'nome' => 'Manutenção local',                 'depto' => 'Manutenção',            'vinculo' => 'casa',  'automatico' => true],
    ['perfil' => 'escrita',     'nome' => 'Escrita',                          'depto' => 'ADM',                   'vinculo' => 'casa',  'automatico' => false],
    ['perfil' => 'assessor',    'nome' => 'Assessor de grupo',                'depto' => 'ADM',                   'vinculo' => 'grupo', 'automatico' => false],   /* v2.1.1: acesso a definir */
    ['perfil' => 'procurador',  'nome' => 'Procurador',                       'depto' => 'ADM',                   'vinculo' => '',      'automatico' => false],
    ['perfil' => 'coord',       'nome' => 'Apoio da Manutenção',              'depto' => 'Manutenção',            'vinculo' => 'grupo', 'automatico' => false],
    ['perfil' => 'gestao',      'nome' => 'Gestão da Manutenção',             'depto' => 'Manutenção',            'vinculo' => '',      'automatico' => false],
    ['perfil' => 'sec_manut',   'nome' => 'Secretário da Manutenção',         'depto' => 'Manutenção',            'vinculo' => '',      'automatico' => false],
    ['perfil' => 'seguranca',   'nome' => 'Segurança do Trabalho',            'depto' => 'Segurança do Trabalho', 'vinculo' => '',      'automatico' => false],
    ['perfil' => 'orientadora', 'nome' => 'Orientadora CNS',                  'depto' => 'CNS Limpeza',           'vinculo' => 'grupo', 'automatico' => false],
    ['perfil' => 'coord_cns',   'nome' => 'Coordenação CNS',                  'depto' => 'CNS Limpeza',           'vinculo' => '',      'automatico' => false],
    ['perfil' => 'compras',     'nome' => 'Compras',                          'depto' => 'CNS Limpeza',           'vinculo' => '',      'automatico' => false],
    ['perfil' => 'sec_setor',   'nome' => 'Secretaria do Setor',              'depto' => 'Secretaria do Setor',   'vinculo' => '',      'automatico' => false],
];

function autocad_funcao($perfil) {
    foreach (AUTOCAD_FUNCOES as $f) if ($f['perfil'] === $perfil) return $f;
    return null;
}
function autocad_norm($s) {
    $s = mb_strtolower(trim((string) $s));
    $s = strtr($s, ['á'=>'a','à'=>'a','ã'=>'a','â'=>'a','é'=>'e','ê'=>'e','í'=>'i','ó'=>'o','ô'=>'o','õ'=>'o','ú'=>'u','ü'=>'u','ç'=>'c']);
    return preg_replace('/\s+/', ' ', $s);
}

/* conflitos do pedido: [{codigo, texto}] — vazio = pode liberar (se a função for automática) */
function autocad_conflitos($tid, $pid) {
    $p = linha("SELECT * FROM autocadastros WHERE id = ? AND tenant_id = ?", [$pid, $tid]);
    if (!$p) return [['codigo' => 'sumiu', 'texto' => 'Pedido não encontrado.']];
    $out = [];
    if (valor("SELECT id FROM usuarios WHERE email = ? AND excluido_em IS NULL", [$p['email']]))
        $out[] = ['codigo' => 'email', 'texto' => 'Já existe um usuário com este e-mail.'];
    if (valor("SELECT id FROM autocadastros WHERE email = ? AND status = 'pendente' AND id <> ?", [$p['email'], $pid]))
        $out[] = ['codigo' => 'email_pendente', 'texto' => 'Já existe outro pedido com este e-mail aguardando liberação.'];
    if ($p['cliente_id']) {
        $n = autocad_norm($p['nome']);
        foreach (linhas("SELECT nome FROM usuarios WHERE tenant_id = ? AND cliente_id = ? AND excluido_em IS NULL", [$tid, (int) $p['cliente_id']]) as $r)
            if (autocad_norm($r['nome']) === $n) { $out[] = ['codigo' => 'nome', 'texto' => 'Já existe uma pessoa com este nome nesta Casa de Oração.']; break; }
        /* a conta da casa (perfil Casa de Oração) é uma por casa */
        if ($p['perfil'] === 'cliente' && valor("SELECT id FROM usuarios WHERE tenant_id = ? AND cliente_id = ? AND perfil = 'cliente' AND status = 'ativo' AND excluido_em IS NULL", [$tid, (int) $p['cliente_id']]))
            $out[] = ['codigo' => 'casa_conta', 'texto' => 'Esta Casa de Oração já tem a conta da casa ativa.'];
    }
    $f = autocad_funcao($p['perfil']);
    if (!$f) $out[] = ['codigo' => 'funcao', 'texto' => 'Função inválida.'];
    return $out;
}

/* cria o usuário a partir do pedido (dados já conferidos). $ajustes = correções do administrador. Devolve o id do usuário. */
function autocad_aprovar($tid, $pid, $adminId, $ajustes = []) {
    $p = linha("SELECT * FROM autocadastros WHERE id = ? AND tenant_id = ? AND status = 'pendente'", [$pid, $tid]);
    if (!$p) erro('Este pedido já foi decidido.', 409);
    foreach (['nome', 'email', 'perfil', 'cliente_id', 'grupo_id'] as $k) if (array_key_exists($k, $ajustes)) $p[$k] = $ajustes[$k];
    $f = autocad_funcao($p['perfil']);
    if (!$f) erro('Função inválida.');
    if (valor("SELECT id FROM usuarios WHERE email = ?", [$p['email']])) erro('Já existe um usuário com o e-mail ' . $p['email'] . '. Corrija o e-mail antes de liberar.', 409);
    if ($f['vinculo'] === 'casa' && !$p['cliente_id']) erro('Escolha a Casa de Oração antes de liberar.');
    q("INSERT INTO usuarios (tenant_id, nome, email, telefone, perfil, status, senha_hash, trocar_senha, cliente_id, data_batismo, foto_anexo_id)
       VALUES (?, ?, ?, ?, ?, 'ativo', ?, 0, ?, ?, ?)",
      [$tid, $p['nome'], $p['email'], $p['telefone'], $p['perfil'], $p['senha_hash'], $f['vinculo'] === 'casa' ? (int) $p['cliente_id'] : null, $p['data_batismo'], $p['foto_anexo_id']]);
    $uid = (int) db()->lastInsertId();
    if ($f['vinculo'] === 'grupo' && $p['grupo_id']) q("INSERT IGNORE INTO usuario_grupos (tenant_id, usuario_id, perfil, grupo_id) VALUES (?, ?, ?, ?)", [$tid, $uid, $p['perfil'], (int) $p['grupo_id']]);
    if ($p['foto_anexo_id']) q("UPDATE anexos SET dono_tipo = 'usuario', dono_id = ? WHERE id = ? AND tenant_id = ?", [$uid, (int) $p['foto_anexo_id'], $tid]);
    q("UPDATE autocadastros SET status = 'aprovado', usuario_id = ?, decidido_por = ?, decidido_em = NOW(), nome = ?, email = ?, perfil = ?, cliente_id = ?, grupo_id = ? WHERE id = ?",
      [$uid, $adminId, $p['nome'], $p['email'], $p['perfil'], $p['cliente_id'] ?: null, $p['grupo_id'] ?: null, $pid]);
    return $uid;
}

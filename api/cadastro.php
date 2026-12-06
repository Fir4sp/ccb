<?php
/* =====================================================================
   Sistema CCB v2.1 — api/cadastro.php  ·  AUTOCADASTRO (página pública, sem login)
   A pessoa abre o link (#/cadastro/<código>), escolhe a função, a Casa de Oração ou o grupo,
   manda foto, data de batismo e cria a própria senha (guardada só cifrada, password_hash).
   · Sem conflito e função de liberação automática (Casa de Oração, Manutenção local): o acesso sai na hora.
   · Com conflito, ou função que pede aprovação: fica "aguardando liberação" para o administrador.
   Nenhuma função administrativa é dada pela declaração da pessoa (Administrador não aparece no formulário).
   ===================================================================== */
if (!defined('KSAAS') || !defined('KPUB')) { http_response_code(403); exit; }

require_once dirname(__DIR__) . '/nucleo/anexos.php';
require_once dirname(__DIR__) . '/nucleo/email.php';
require_once dirname(__DIR__) . '/nucleo/autocadastro.php';

/* empresa do código do link (desligado ou código errado = link inválido) */
function cad_tenant($codigo) {
    $codigo = (string) $codigo;
    if (!preg_match('/^[a-f0-9]{24}$/', $codigo)) erro('Link de cadastro inválido. Peça um link novo ao administrador.', 404, 'LINK');
    $tid = (int) valor("SELECT tenant_id FROM config WHERE chave = 'autocadastro_codigo' AND valor = ?", [$codigo]);
    if (!$tid) erro('Link de cadastro inválido. Peça um link novo ao administrador.', 404, 'LINK');
    if (valor("SELECT valor FROM config WHERE tenant_id = ? AND chave = 'autocadastro_ativo'", [$tid]) === '0') erro('O cadastro pelo link está desligado no momento.', 403, 'LINK');
    return $tid;
}

return [

    /* {codigo} → nome da organização, funções, casas e grupos para o formulário */
    'dados' => function ($d) {
        $tid = cad_tenant($d['codigo'] ?? '');
        $t = linha("SELECT nome FROM tenants WHERE id = ? AND ativo = 1", [$tid]);
        if (!$t) erro('Link de cadastro inválido.', 404, 'LINK');
        return [
            'organizacao' => $t['nome'],
            'funcoes' => AUTOCAD_FUNCOES,
            'casas' => array_map(function ($r) { return ['id' => (int) $r['id'], 'nome' => $r['nome'], 'grupoId' => $r['grupo_id'] !== null ? (int) $r['grupo_id'] : null, 'codigo' => $r['codigo']]; },
                linhas("SELECT id, nome, grupo_id, codigo FROM clientes WHERE tenant_id = ? AND excluido_em IS NULL ORDER BY nome", [$tid])),
            'grupos' => array_map(function ($r) { return ['id' => (int) $r['id'], 'nome' => $r['nome']]; },
                linhas("SELECT id, nome FROM grupos WHERE tenant_id = ? AND ativo = 1 ORDER BY nome", [$tid])),
        ];
    },

    /* multipart: arquivo = foto; codigo, nome, email, telefone, funcao, casaId, grupoId, dataBatismo, senha */
    'enviar' => function ($d) {
        $kIp = 'cadastro:' . ip();
        if (login_bloqueado_seg($kIp) > 0) erro('Muitos cadastros deste aparelho. Tente de novo mais tarde.', 429, 'BLOQUEADO');
        $tid = cad_tenant($d['codigo'] ?? '');
        login_falhou($kIp, 30);   /* conta cada envio: no máximo 30 por janela de 15 min por IP (reunião com muitos no mesmo Wi-Fi) */

        $nome = txt($d['nome'] ?? '', 150);
        $email = mb_strtolower(txt($d['email'] ?? '', 190));
        $tel = txt($d['telefone'] ?? '', 30);
        $funcao = (string) ($d['funcao'] ?? '');
        $casaId = (int) ($d['casaId'] ?? 0);
        $grupoId = (int) ($d['grupoId'] ?? 0);
        $batismo = trim((string) ($d['dataBatismo'] ?? ''));
        $senha = (string) ($d['senha'] ?? '');
        $campos = [];
        if (mb_strlen($nome) < 5 || strpos($nome, ' ') === false) $campos['nome'] = 'Escreva o nome completo.';
        if (!email_valido($email)) $campos['email'] = 'Informe um e-mail válido. Ele será o seu login.';
        if (mb_strlen(preg_replace('/\D/', '', $tel)) < 10) $campos['telefone'] = 'Informe o telefone com DDD.';
        $fn = autocad_funcao($funcao);
        if (!$fn) $campos['funcao'] = 'Escolha a sua função.';
        if ($fn && $fn['vinculo'] === 'casa' && !valor("SELECT id FROM clientes WHERE id = ? AND tenant_id = ? AND excluido_em IS NULL", [$casaId, $tid])) $campos['casaId'] = 'Escolha a sua Casa de Oração.';
        if ($fn && $fn['vinculo'] === 'grupo' && !valor("SELECT id FROM grupos WHERE id = ? AND tenant_id = ? AND ativo = 1", [$grupoId, $tid])) $campos['grupoId'] = 'Escolha o seu grupo.';
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $batismo) || $batismo > date('Y-m-d') || $batismo < '1920-01-01') $campos['dataBatismo'] = 'Informe a data de batismo.';
        if (!senha_valida($senha)) $campos['senha'] = 'A senha precisa ter pelo menos 8 caracteres, com letras e números.';
        if (empty($_FILES['arquivo']) || ($_FILES['arquivo']['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) $campos['foto'] = 'Mande uma foto sua (de rosto).';
        if ($campos) { $e = new ErroApi('Confira os campos marcados.', 422, 'CAMPOS'); $e->campos = $campos; throw $e; }
        if ($fn['vinculo'] !== 'casa') $casaId = 0;
        if ($fn['vinculo'] !== 'grupo') $grupoId = $fn['vinculo'] === 'casa' ? (int) valor("SELECT grupo_id FROM clientes WHERE id = ?", [$casaId]) : 0;

        if (valor("SELECT id FROM autocadastros WHERE email = ? AND status = 'pendente'", [$email]))
            erro('Já existe um cadastro com este e-mail aguardando liberação. Aguarde o administrador.', 409, 'PENDENTE');

        db()->beginTransaction();
        q("INSERT INTO autocadastros (tenant_id, nome, email, telefone, perfil, cliente_id, grupo_id, data_batismo, senha_hash, status, ip) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pendente', ?)",
          [$tid, $nome, $email, $tel, $fn['perfil'], $casaId ?: null, $grupoId ?: null, $batismo, password_hash($senha, PASSWORD_DEFAULT), ip()]);
        $pid = (int) db()->lastInsertId();
        $foto = salvar_anexo($_FILES['arquivo'], 'autocadastro', $pid, 'foto', true, false, $tid);
        q("UPDATE autocadastros SET foto_anexo_id = ? WHERE id = ?", [$foto, $pid]);
        $conf = autocad_conflitos($tid, $pid);
        q("UPDATE autocadastros SET conflitos = ? WHERE id = ?", [$conf ? json_encode($conf, JSON_UNESCAPED_UNICODE) : null, $pid]);
        $liberado = false;
        if (!$conf && $fn['automatico']) { autocad_aprovar($tid, $pid, null); $liberado = true; }
        db()->commit();
        auditar($liberado ? 'autocadastro_liberado' : 'autocadastro_pendente', 'autocadastros', $pid, $nome . ' · ' . $fn['nome'], $tid, null);

        $link = url_sistema();
        if ($liberado) {
            enviar_email($email, 'Seu acesso ao Sistema CCB está liberado',
                email_modelo('Acesso liberado', '<p>A paz de Deus, ' . htmlspecialchars($nome) . '.</p><p>Seu cadastro como <b>' . htmlspecialchars($fn['nome']) . '</b> foi concluído. Entre com o seu e-mail e a senha que você criou:</p>' .
                    '<p><a href="' . htmlspecialchars($link) . '" style="background:#043dac;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Entrar no sistema</a></p><p style="font-size:12px;color:#666">' . htmlspecialchars($link) . '</p>'));
        } else {
            $admins = array_column(linhas("SELECT id FROM usuarios WHERE tenant_id = ? AND perfil = 'admin' AND status = 'ativo' AND excluido_em IS NULL", [$tid]), 'id');
            if ($admins) { require_once dirname(__DIR__) . '/nucleo/notificacoes.php';
                if (function_exists('notificar')) notificar($tid, $admins, 'Pedido de acesso: ' . $nome, $fn['nome'] . ($conf ? ' · precisa de correção' : ' · aguarda liberação'), 'url:/#/usuarios', 'usuarios', null); }
        }
        return ['liberado' => $liberado, 'link' => $link,
                /* não diz qual dado conflita (não revela e-mails já cadastrados); o administrador vê os detalhes */
                'motivos' => $liberado ? [] : ($conf ? ['Algumas informações precisam ser conferidas pelo administrador.'] : ['A função ' . $fn['nome'] . ' é liberada pelo administrador.'])];
    },
];

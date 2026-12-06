<?php
/* KONSTANTE SaaS — api/usuarios.php  ·  usuários da própria empresa
   v1.13.0: usuário cliente com várias unidades (cliente regional) — usuario_clientes */
if (!defined('KSAAS')) { http_response_code(403); exit; }

require_once dirname(__DIR__) . '/nucleo/anexos.php';   /* v1.35.2: foto do usuário */
require_once dirname(__DIR__) . '/nucleo/autocadastro.php';   /* CCB v2.1 */

/* link do autocadastro: cria o código na primeira vez */
function autocad_link($tid) {
    $cod = valor("SELECT valor FROM config WHERE tenant_id = ? AND chave = 'autocadastro_codigo'", [$tid]);
    if (!$cod) { $cod = bin2hex(random_bytes(12)); q("INSERT INTO config (tenant_id, chave, valor) VALUES (?, 'autocadastro_codigo', ?) ON DUPLICATE KEY UPDATE valor = VALUES(valor)", [$tid, $cod]); }
    require_once dirname(__DIR__) . '/nucleo/email.php';
    return ['codigo' => $cod, 'ativo' => valor("SELECT valor FROM config WHERE tenant_id = ? AND chave = 'autocadastro_ativo'", [$tid]) !== '0', 'url' => url_sistema() . '#/cadastro/' . $cod];
}

const PERFIS = PERFIS_TODOS;   /* v1.22.0: admin, financeiro, comercial, coord, tecnico, cliente */

/* v1.22.0: perfis extras de cada usuário: [usuario_id => [{perfil, validoAte, vencido}]] */
function usuarios_extras($tid) {
    $out = [];
    try {
        foreach (linhas("SELECT usuario_id, perfil, valido_ate FROM usuario_perfis WHERE tenant_id = ? ORDER BY perfil", [$tid]) as $r)
            $out[(int) $r['usuario_id']][] = ['perfil' => $r['perfil'], 'validoAte' => $r['valido_ate'],
                                              'vencido' => $r['valido_ate'] !== null && $r['valido_ate'] < date('Y-m-d')];
    } catch (Throwable $e) { /* SQL 16 ainda não rodado */ }
    return $out;
}

/* unidades extras de cada usuário cliente: [usuario_id => [{id, nome}]] */
function usuarios_unidades($tid) {
    $out = [];
    try {
        foreach (linhas("SELECT uc.usuario_id, c.id, c.nome FROM usuario_clientes uc JOIN clientes c ON c.tenant_id = uc.tenant_id AND c.id = uc.cliente_id
                          WHERE uc.tenant_id = ? AND c.excluido_em IS NULL ORDER BY c.nome", [$tid]) as $r)
            $out[(int) $r['usuario_id']][] = ['id' => (int) $r['id'], 'nome' => $r['nome']];
    } catch (Throwable $e) { /* SQL 08 ainda não rodado */ }
    return $out;
}

function usuarios_tem_batismo() {
    static $t = null;
    if ($t === null) { try { valor("SELECT data_batismo FROM usuarios LIMIT 1"); $t = true; } catch (Throwable $e) { $t = false; } }
    return $t;
}

function admins_ativos_restantes($tid, $excetoId) {
    return (int) valor("SELECT COUNT(*) FROM usuarios
                         WHERE tenant_id = ? AND perfil = 'admin' AND status = 'ativo'
                           AND excluido_em IS NULL AND id <> ?", [$tid, $excetoId]);
}

return [

    'listar' => function ($d) {
        exigir_perfil('admin', 'coord');
        $tid = tenant();
        $rows = linhas("SELECT u.*, c.nome AS cliente_nome FROM usuarios u LEFT JOIN clientes c ON c.tenant_id = u.tenant_id AND c.id = u.cliente_id
                         WHERE u.tenant_id = ? AND u.excluido_em IS NULL ORDER BY u.nome", [$tid]);
        $uni = usuarios_unidades($tid);
        $ext = usuarios_extras($tid);
        $grp = []; $grc = []; $gra = [];   /* CCB v2: grupos em que a pessoa é Orientadora CNS / Apoio · v2.1.1: Assessor de grupo */
        try { foreach (linhas("SELECT usuario_id, perfil, grupo_id FROM usuario_grupos WHERE tenant_id = ? AND perfil IN ('orientadora','coord','assessor')", [$tid]) as $g) {
            if ($g['perfil'] === 'coord') $grc[(int) $g['usuario_id']][] = (int) $g['grupo_id'];
            elseif ($g['perfil'] === 'assessor') $gra[(int) $g['usuario_id']][] = (int) $g['grupo_id'];
            else $grp[(int) $g['usuario_id']][] = (int) $g['grupo_id']; } } catch (Throwable $e) {}
        $gNomes = array_column(linhas("SELECT id, nome FROM grupos WHERE tenant_id = ?", [$tid]), 'nome', 'id');   /* CCB v2.1 */
        return array_map(function ($r) use ($uni, $ext, $grp, $grc, $gra, $gNomes) {
            $gs = array_values(array_unique(array_merge($grc[(int) $r['id']] ?? [], $grp[(int) $r['id']] ?? [], $gra[(int) $r['id']] ?? [])));
            return array_merge(usuario_publico($r), ['clienteNome' => $r['cliente_nome'], 'unidades' => $uni[(int) $r['id']] ?? [], 'extras' => $ext[(int) $r['id']] ?? [],
                                                     'gruposOrientadora' => $grp[(int) $r['id']] ?? [], 'gruposCoord' => $grc[(int) $r['id']] ?? [], 'gruposAssessor' => $gra[(int) $r['id']] ?? [],
                                                     'gruposNomes' => array_values(array_filter(array_map(function ($g) use ($gNomes) { return $gNomes[$g] ?? null; }, $gs)))]);
        }, $rows);
    },

    /* cria (sem id) ou edita (com id). Só admin. */
    'salvar' => function ($d) {
        $eu  = exigir_perfil('admin');
        $tid = tenant();
        $id  = (int) ($d['id'] ?? 0);

        $nome   = txt($d['nome'] ?? '', 150);
        $email  = mb_strtolower(txt($d['email'] ?? '', 190));
        $perfil = (string) ($d['perfil'] ?? 'tecnico');
        $status = ($d['status'] ?? 'ativo') === 'inativo' ? 'inativo' : 'ativo';
        if ($nome === '') erro('Informe o nome.');
        if (!email_valido($email)) erro('Informe um e-mail válido. Ele é o login da pessoa.');
        if (!in_array($perfil, PERFIS, true)) erro('Perfil inválido.');
        if (valor("SELECT id FROM usuarios WHERE email = ? AND id <> ?", [$email, $id])) erro('Esse e-mail já está em uso.');

        $clienteId = null;
        if ($perfil === 'cliente' || in_array($perfil, PERFIS_LOCAIS, true)) {   /* CCB v2.1: Manutenção local e Escrita também são da casa */
            $clienteId = (int) ($d['clienteId'] ?? 0);
            if (!$clienteId || !valor("SELECT id FROM clientes WHERE id = ? AND tenant_id = ?", [$clienteId, $tid]))
                erro('Escolha a Casa de Oração desta pessoa (a função dela é local).');
        }
        $batismo = trim((string) ($d['dataBatismo'] ?? ''));
        if ($batismo !== '' && (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $batismo) || $batismo > date('Y-m-d'))) erro('Data de batismo inválida.');
        $equipeId = (int) ($d['equipeId'] ?? 0) ?: null;
        if ($equipeId && !valor("SELECT id FROM equipes WHERE id = ? AND tenant_id = ?", [$equipeId, $tid])) $equipeId = null;

        $campos = [
            'nome' => $nome, 'email' => $email, 'perfil' => $perfil, 'status' => $status,
            'telefone' => txt_ou_null($d['telefone'] ?? '', 30),
            'cargo' => txt_ou_null($d['cargo'] ?? '', 80),
            'especialidade' => txt_ou_null($d['especialidade'] ?? '', 120),
            'registro' => txt_ou_null($d['registro'] ?? '', 60),
            'disponibilidade' => txt($d['disponibilidade'] ?? 'Disponível', 30) ?: 'Disponível',
            'equipe_id' => $equipeId, 'cliente_id' => $clienteId,
        ];
        if (usuarios_tem_batismo()) $campos['data_batismo'] = $batismo !== '' ? $batismo : null;

        if ($id) {
            $atual = linha("SELECT * FROM usuarios WHERE id = ? AND tenant_id = ? AND excluido_em IS NULL", [$id, $tid]);
            if (!$atual) erro('Usuário não encontrado.', 404);
            /* v1.30.0: passar a contar no limite do plano (reativar ou sair do perfil cliente) */
            $contava = $atual['status'] === 'ativo' && $atual['perfil'] !== 'cliente';
            if (!$contava && $status === 'ativo' && $perfil !== 'cliente' && function_exists('assinatura_conferir_limite')) assinatura_conferir_limite($tid, $id);
            if ($id === (int) $eu['id'] && ($perfil !== 'admin' || $status !== 'ativo'))
                erro('Você não pode tirar o seu próprio acesso de administrador.');
            if ($atual['perfil'] === 'admin' && ($perfil !== 'admin' || $status !== 'ativo') && admins_ativos_restantes($tid, $id) === 0)
                erro('A empresa precisa de pelo menos um administrador ativo.');
            $set = implode(', ', array_map(function ($k) { return "$k = ?"; }, array_keys($campos)));
            q("UPDATE usuarios SET $set WHERE id = ? AND tenant_id = ?", array_merge(array_values($campos), [$id, $tid]));
            auditar('usuario_editar', 'usuarios', $id, $nome);
        } else {
            $senha = (string) ($d['senha'] ?? '');
            if (!senha_valida($senha)) erro('A senha inicial precisa ter pelo menos 8 caracteres, com letras e números.');
            if ($status === 'ativo' && $perfil !== 'cliente' && function_exists('assinatura_conferir_limite')) assinatura_conferir_limite($tid);   /* v1.30.0 */
            $campos['tenant_id'] = $tid;
            $campos['senha_hash'] = password_hash($senha, PASSWORD_DEFAULT);
            $campos['trocar_senha'] = 1;
            $cols = implode(', ', array_keys($campos));
            $ph   = implode(', ', array_fill(0, count($campos), '?'));
            q("INSERT INTO usuarios ($cols) VALUES ($ph)", array_values($campos));
            $id = (int) db()->lastInsertId();
            auditar('usuario_criar', 'usuarios', $id, $nome);
        }
        /* cliente regional: unidades além da principal */
        if (array_key_exists('unidades', $d) || $perfil !== 'cliente') {
            $extras = [];
            if ($perfil === 'cliente')
                foreach (array_unique(array_map('intval', is_array($d['unidades'] ?? null) ? $d['unidades'] : [])) as $cid)
                    if ($cid && $cid !== $clienteId && valor("SELECT id FROM clientes WHERE id = ? AND tenant_id = ? AND excluido_em IS NULL", [$cid, $tid])) $extras[] = $cid;
            try {
                q("DELETE FROM usuario_clientes WHERE tenant_id = ? AND usuario_id = ?", [$tid, $id]);
                foreach ($extras as $cid) q("INSERT INTO usuario_clientes (tenant_id, usuario_id, cliente_id) VALUES (?, ?, ?)", [$tid, $id, $cid]);
            } catch (Throwable $e) {
                if ($extras) erro('Para ligar mais de uma unidade, rode antes o SQL 08 da versão 1.13.0.');
            }
        }
        /* v1.22.0: perfis extras (acúmulo), com validade opcional. Cliente não acumula. */
        if (array_key_exists('extras', $d) || $perfil === 'cliente') {
            $ext = [];
            if ($perfil !== 'cliente') foreach ((array) ($d['extras'] ?? []) as $x) {
                $p = (string) ($x['perfil'] ?? '');
                if (!in_array($p, PERFIS_INTERNOS, true) || $p === $perfil || isset($ext[$p])) continue;
                $ate = trim((string) ($x['validoAte'] ?? ''));
                if ($ate !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $ate)) erro('Data de validade inválida no perfil extra.');
                if ($ate !== '' && $ate < date('Y-m-d')) erro('A validade do perfil extra precisa ser hoje ou depois.');
                $ext[$p] = $ate !== '' ? $ate : null;
            }
            try {
                $antes = [];
                foreach (linhas("SELECT perfil, valido_ate FROM usuario_perfis WHERE tenant_id = ? AND usuario_id = ?", [$tid, $id]) as $r) $antes[$r['perfil']] = $r['valido_ate'];
                if ($antes != $ext) {
                    q("DELETE FROM usuario_perfis WHERE tenant_id = ? AND usuario_id = ?", [$tid, $id]);
                    foreach ($ext as $p => $ate) q("INSERT INTO usuario_perfis (tenant_id, usuario_id, perfil, valido_ate, criado_por) VALUES (?, ?, ?, ?, ?)", [$tid, $id, $p, $ate, (int) $eu['id']]);
                    $txt = $ext ? implode(', ', array_map(function ($p, $a) { return $p . ($a ? ' até ' . date('d/m/Y', strtotime($a)) : ''); }, array_keys($ext), $ext)) : 'nenhum';
                    auditar('usuario_perfis', 'usuarios', $id, $nome . ' · perfis extras: ' . $txt);
                }
            } catch (Throwable $e) {
                if ($ext) erro('Para dar mais de um perfil ao usuário, rode antes o SQL 16 da versão 1.22.0.');
            }
        }
        /* CCB v2: Orientadora CNS — grupos (as casas destes grupos são as dela) */
        if (array_key_exists('gruposOrientadora', $d)) {
            $temOri = $perfil === 'orientadora' || (bool) valor("SELECT 1 FROM usuario_perfis WHERE tenant_id = ? AND usuario_id = ? AND perfil = 'orientadora'", [$tid, $id]);
            $gs = [];
            if ($temOri) foreach (array_unique(array_map('intval', (array) $d['gruposOrientadora'])) as $g)
                if ($g && valor("SELECT id FROM grupos WHERE id = ? AND tenant_id = ?", [$g, $tid])) $gs[] = $g;
            if ($temOri && !$gs) erro('Marque o grupo (ou os grupos) em que a pessoa é Orientadora CNS.');
            q("DELETE FROM usuario_grupos WHERE tenant_id = ? AND usuario_id = ? AND perfil = 'orientadora'", [$tid, $id]);
            foreach ($gs as $g) q("INSERT INTO usuario_grupos (tenant_id, usuario_id, perfil, grupo_id) VALUES (?, ?, 'orientadora', ?)", [$tid, $id, $g]);
        }
        /* CCB v2.1.1: Assessor de grupo — grupos dele */
        if (array_key_exists('gruposAssessor', $d)) {
            $temAs = $perfil === 'assessor' || (bool) valor("SELECT 1 FROM usuario_perfis WHERE tenant_id = ? AND usuario_id = ? AND perfil = 'assessor'", [$tid, $id]);
            $gs = [];
            if ($temAs) foreach (array_unique(array_map('intval', (array) $d['gruposAssessor'])) as $g)
                if ($g && valor("SELECT id FROM grupos WHERE id = ? AND tenant_id = ?", [$g, $tid])) $gs[] = $g;
            q("DELETE FROM usuario_grupos WHERE tenant_id = ? AND usuario_id = ? AND perfil = 'assessor'", [$tid, $id]);
            foreach ($gs as $g) q("INSERT INTO usuario_grupos (tenant_id, usuario_id, perfil, grupo_id) VALUES (?, ?, 'assessor', ?)", [$tid, $id, $g]);
        }
        /* CCB v2: Coordenação de Manutenção — grupos que atende (vazio = todas as casas). Só o administrador muda. */
        if (array_key_exists('gruposCoord', $d) && tem_perfil(eu(), 'admin')) {
            $temCoord = $perfil === 'coord' || (bool) valor("SELECT 1 FROM usuario_perfis WHERE tenant_id = ? AND usuario_id = ? AND perfil = 'coord'", [$tid, $id]);
            $gs = [];
            if ($temCoord) foreach (array_unique(array_map('intval', (array) $d['gruposCoord'])) as $g)
                if ($g && valor("SELECT id FROM grupos WHERE id = ? AND tenant_id = ?", [$g, $tid])) $gs[] = $g;
            q("DELETE FROM usuario_grupos WHERE tenant_id = ? AND usuario_id = ? AND perfil = 'coord'", [$tid, $id]);
            foreach ($gs as $g) q("INSERT INTO usuario_grupos (tenant_id, usuario_id, perfil, grupo_id) VALUES (?, ?, 'coord', ?)", [$tid, $id, $g]);
        }
        $r = usuario_publico(linha("SELECT * FROM usuarios WHERE id = ? AND tenant_id = ?", [$id, $tid]));
        $r['extras'] = usuarios_extras($tid)[$id] ?? [];
        $r['gruposCoord'] = array_map('intval', array_column(linhas("SELECT grupo_id FROM usuario_grupos WHERE tenant_id = ? AND usuario_id = ? AND perfil = 'coord'", [$tid, $id]), 'grupo_id'));
        $r['gruposOrientadora'] = array_map('intval', array_column(linhas("SELECT grupo_id FROM usuario_grupos WHERE tenant_id = ? AND usuario_id = ? AND perfil = 'orientadora'", [$tid, $id]), 'grupo_id'));
        return $r;
    },

    /* v1.35.2: admin coloca / troca a foto de qualquer usuário da empresa — arquivo em "arquivo", {usuarioId} */
    'foto' => function ($d) {
        exigir_perfil('admin');
        $tid = tenant();
        $alvo = linha("SELECT id, nome, foto_anexo_id FROM usuarios WHERE id = ? AND tenant_id = ? AND excluido_em IS NULL", [(int) ($d['usuarioId'] ?? 0), $tid]);
        if (!$alvo) erro('Usuário não encontrado.', 404);
        $aid = salvar_anexo($_FILES['arquivo'] ?? null, 'usuario', (int) $alvo['id'], 'foto', true);
        q("UPDATE usuarios SET foto_anexo_id = ? WHERE id = ? AND tenant_id = ?", [$aid, $alvo['id'], $tid]);
        if ($alvo['foto_anexo_id']) q("UPDATE anexos SET excluido_em = NOW() WHERE id = ? AND tenant_id = ? AND dono_tipo = 'usuario'", [(int) $alvo['foto_anexo_id'], $tid]);
        auditar('usuario_foto', 'usuarios', (int) $alvo['id'], $alvo['nome']);
        return ['fotoId' => $aid];
    },

    'foto_remover' => function ($d) {
        exigir_perfil('admin');
        $tid = tenant();
        $alvo = linha("SELECT id, foto_anexo_id FROM usuarios WHERE id = ? AND tenant_id = ? AND excluido_em IS NULL", [(int) ($d['usuarioId'] ?? 0), $tid]);
        if (!$alvo) erro('Usuário não encontrado.', 404);
        q("UPDATE usuarios SET foto_anexo_id = NULL WHERE id = ? AND tenant_id = ?", [$alvo['id'], $tid]);
        if ($alvo['foto_anexo_id']) q("UPDATE anexos SET excluido_em = NOW() WHERE id = ? AND tenant_id = ? AND dono_tipo = 'usuario'", [(int) $alvo['foto_anexo_id'], $tid]);
        return ['fotoId' => null];
    },

    /* admin define uma senha nova; a pessoa troca no próximo acesso */
    'definir_senha' => function ($d) {
        exigir_perfil('admin');
        $tid = tenant();
        $id = (int) ($d['id'] ?? 0);
        $senha = (string) ($d['senha'] ?? '');
        if (!valor("SELECT id FROM usuarios WHERE id = ? AND tenant_id = ? AND excluido_em IS NULL", [$id, $tid]))
            erro('Usuário não encontrado.', 404);
        if (!senha_valida($senha)) erro('A senha precisa ter pelo menos 8 caracteres, com letras e números.');
        q("UPDATE usuarios SET senha_hash = ?, trocar_senha = 1 WHERE id = ? AND tenant_id = ?",
          [password_hash($senha, PASSWORD_DEFAULT), $id, $tid]);
        auditar('usuario_definir_senha', 'usuarios', $id);
        return true;
    },

    /* ---------- CCB v2.1: autocadastro (pedidos de acesso pelo link) ---------- */
    'autocad.link' => function ($d) {
        exigir_perfil('admin');
        return autocad_link(tenant());
    },
    'autocad.link_novo' => function ($d) {
        exigir_perfil('admin');
        $tid = tenant();
        q("INSERT INTO config (tenant_id, chave, valor) VALUES (?, 'autocadastro_codigo', ?) ON DUPLICATE KEY UPDATE valor = VALUES(valor)", [$tid, bin2hex(random_bytes(12))]);
        auditar('autocadastro_link_novo', 'config', null, 'Link de autocadastro trocado');
        return autocad_link($tid);
    },
    'autocad.ativo' => function ($d) {
        exigir_perfil('admin');
        $tid = tenant();
        q("INSERT INTO config (tenant_id, chave, valor) VALUES (?, 'autocadastro_ativo', ?) ON DUPLICATE KEY UPDATE valor = VALUES(valor)", [$tid, !empty($d['ativo']) ? '1' : '0']);
        return autocad_link($tid);
    },
    'autocad.listar' => function ($d) {
        exigir_perfil('admin');
        $tid = tenant();
        try { $rows = linhas("SELECT a.*, c.nome AS casa_nome, g.nome AS grupo_nome, u.nome AS decidido_nome FROM autocadastros a
                                LEFT JOIN clientes c ON c.tenant_id = a.tenant_id AND c.id = a.cliente_id LEFT JOIN grupos g ON g.tenant_id = a.tenant_id AND g.id = a.grupo_id
                                LEFT JOIN usuarios u ON u.tenant_id = a.tenant_id AND u.id = a.decidido_por
                               WHERE a.tenant_id = ? AND (a.status = 'pendente' OR a.decidido_em >= DATE_SUB(NOW(), INTERVAL 30 DAY)) ORDER BY a.status = 'pendente' DESC, a.id DESC LIMIT 200", [$tid]); }
        catch (Throwable $e) { return ['itens' => [], 'funcoes' => [], 'semTabela' => true]; }
        return ['funcoes' => AUTOCAD_FUNCOES, 'itens' => array_map(function ($r) use ($tid) {
            $f = autocad_funcao($r['perfil']);
            return ['id' => (int) $r['id'], 'nome' => $r['nome'], 'email' => $r['email'], 'telefone' => $r['telefone'], 'perfil' => $r['perfil'], 'funcao' => $f ? $f['nome'] : $r['perfil'],
                    'clienteId' => $r['cliente_id'] !== null ? (int) $r['cliente_id'] : null, 'casaNome' => $r['casa_nome'], 'grupoId' => $r['grupo_id'] !== null ? (int) $r['grupo_id'] : null, 'grupoNome' => $r['grupo_nome'],
                    'dataBatismo' => $r['data_batismo'], 'fotoId' => $r['foto_anexo_id'] !== null ? (int) $r['foto_anexo_id'] : null, 'status' => $r['status'],
                    'conflitos' => $r['status'] === 'pendente' ? autocad_conflitos($tid, (int) $r['id']) : (json_decode((string) $r['conflitos'], true) ?: []),
                    'automatico' => $f ? $f['automatico'] : false, 'criadoEm' => $r['criado_em'], 'decididoEm' => $r['decidido_em'], 'decididoPor' => $r['decidido_nome'], 'motivo' => $r['motivo']];
        }, $rows)];
    },
    /* {id, nome?, email?, perfil?, clienteId?, grupoId?} — o administrador corrige e libera */
    'autocad.aprovar' => function ($d) {
        $eu = exigir_perfil('admin');
        $tid = tenant();
        $aj = [];
        if (isset($d['nome'])) { $aj['nome'] = txt($d['nome'], 150); if ($aj['nome'] === '') erro('Informe o nome.'); }
        if (isset($d['email'])) { $aj['email'] = mb_strtolower(txt($d['email'], 190)); if (!email_valido($aj['email'])) erro('E-mail inválido.'); }
        if (isset($d['perfil'])) { if (!autocad_funcao((string) $d['perfil'])) erro('Função inválida.'); $aj['perfil'] = (string) $d['perfil']; }
        if (array_key_exists('clienteId', $d)) { $c = (int) $d['clienteId']; if ($c && !valor("SELECT id FROM clientes WHERE id = ? AND tenant_id = ?", [$c, $tid])) erro('Casa inválida.'); $aj['cliente_id'] = $c ?: null; }
        if (array_key_exists('grupoId', $d)) { $g = (int) $d['grupoId']; if ($g && !valor("SELECT id FROM grupos WHERE id = ? AND tenant_id = ?", [$g, $tid])) erro('Grupo inválido.'); $aj['grupo_id'] = $g ?: null; }
        db()->beginTransaction();
        $uid = autocad_aprovar($tid, (int) ($d['id'] ?? 0), (int) $eu['id'], $aj);
        db()->commit();
        $u = linha("SELECT nome, email FROM usuarios WHERE id = ?", [$uid]);
        auditar('autocadastro_aprovar', 'usuarios', $uid, $u['nome']);
        require_once dirname(__DIR__) . '/nucleo/email.php';
        $link = url_sistema();
        enviar_email($u['email'], 'Seu acesso ao Sistema CCB está liberado', email_modelo('Acesso liberado',
            '<p>A paz de Deus, ' . htmlspecialchars($u['nome']) . '.</p><p>Seu cadastro foi liberado pelo administrador. Entre com o seu e-mail e a senha que você criou:</p><p><a href="' . htmlspecialchars($link) . '" style="background:#043dac;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Entrar no sistema</a></p><p style="font-size:12px;color:#666">' . htmlspecialchars($link) . '</p>'));
        return ['usuarioId' => $uid, 'link' => $link];
    },
    /* {id, motivo} */
    'autocad.recusar' => function ($d) {
        $eu = exigir_perfil('admin');
        $tid = tenant();
        $motivo = txt($d['motivo'] ?? '', 500);
        if (mb_strlen($motivo) < 3) erro('Escreva o motivo.');
        $p = linha("SELECT id, nome FROM autocadastros WHERE id = ? AND tenant_id = ? AND status = 'pendente'", [(int) ($d['id'] ?? 0), $tid]);
        if (!$p) erro('Este pedido já foi decidido.', 409);
        q("UPDATE autocadastros SET status = 'recusado', motivo = ?, decidido_por = ?, decidido_em = NOW() WHERE id = ?", [$motivo, (int) $eu['id'], (int) $p['id']]);
        auditar('autocadastro_recusar', 'autocadastros', (int) $p['id'], $p['nome'] . ' · ' . $motivo);
        return true;
    },

    /* exclusão lógica: some das listas, mas o histórico continua ligado */
    'excluir' => function ($d) {
        $eu = exigir_perfil('admin');
        $tid = tenant();
        $id = (int) ($d['id'] ?? 0);
        if ($id === (int) $eu['id']) erro('Você não pode excluir o seu próprio usuário.');
        $u = linha("SELECT * FROM usuarios WHERE id = ? AND tenant_id = ? AND excluido_em IS NULL", [$id, $tid]);
        if (!$u) erro('Usuário não encontrado.', 404);
        if ($u['perfil'] === 'admin' && admins_ativos_restantes($tid, $id) === 0)
            erro('A empresa precisa de pelo menos um administrador ativo.');
        /* libera o e-mail para uso futuro, mantendo o registro */
        q("UPDATE usuarios SET excluido_em = NOW(), status = 'inativo',
                  email = LEFT(CONCAT('excluido-', id, '-', email), 190) WHERE id = ? AND tenant_id = ?", [$id, $tid]);
        auditar('usuario_excluir', 'usuarios', $id, $u['nome']);
        return true;
    },
];

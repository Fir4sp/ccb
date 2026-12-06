<?php
/* =====================================================================
   Sistema CCB v2.1 — api/seguranca.php  ·  módulo SEGURANÇA DO TRABALHO
   · voluntários de cada Casa de Oração (com ou sem login) e os certificados deles (NR 10, NR 35…)
   · pedidos de EPI por casa · entregas de EPI (base ÚNICA, aberta também em Chamados e CNS Limpeza)
   · pareceres e técnicos designados nos chamados (o parecer continua dentro do chamado)
   Escopo: Segurança, Gestão, Secretário da Manutenção e administração = todas as casas;
           Apoio e Orientadora = casas dos grupos deles; Coordenação CNS = todas;
           Casa de Oração, Escrita e Manutenção local = a própria casa.
   ===================================================================== */
if (!defined('KSAAS')) { http_response_code(403); exit; }

require_once dirname(__DIR__) . '/nucleo/anexos.php';
require_once dirname(__DIR__) . '/nucleo/certificado.php';

const SEG_TODOS = ['admin', 'seguranca', 'gestao', 'sec_manut', 'coord', 'coord_cns', 'orientadora', 'tecnico', 'escrita', 'cliente', 'procurador'];
const EPI_ITENS = ['Capacete', 'Óculos de proteção', 'Protetor auricular', 'Luva de vaqueta', 'Luva isolante', 'Luva de látex', 'Botina de segurança', 'Bota de borracha',
                   'Cinto paraquedista', 'Talabarte', 'Máscara PFF2', 'Avental', 'Uniforme', 'Outro'];
const CERT_TREINAMENTOS = ['NR 10 — Segurança em instalações elétricas', 'NR 35 — Trabalho em altura', 'NR 6 — Uso de EPI', 'NR 12 — Máquinas e equipamentos',
                           'NR 18 — Construção civil', 'NR 23 — Proteção contra incêndio', 'NR 33 — Espaço confinado', 'Primeiros socorros', 'Brigada de incêndio', 'Outro'];

/* casas que a pessoa enxerga no módulo: null = todas · [] = nenhuma */
function seg_casas($u) {
    $reais = perfis_reais($u);
    if (array_intersect($reais, ['admin', 'seguranca', 'gestao', 'sec_manut', 'coord_cns', 'procurador'])) return null;
    $tid = (int) $u['tenant_id']; $ids = [];
    if (in_array('coord', $reais, true)) { $c = casas_do_escopo($u); if ($c === null) return null; $ids = array_merge($ids, $c); }
    if (in_array('orientadora', $reais, true))
        $ids = array_merge($ids, array_map('intval', array_column(linhas("SELECT c.id FROM clientes c JOIN usuario_grupos g ON g.tenant_id = c.tenant_id AND g.grupo_id = c.grupo_id
            WHERE c.tenant_id = ? AND g.usuario_id = ? AND g.perfil = 'orientadora' AND c.excluido_em IS NULL", [$tid, (int) $u['id']]), 'id')));
    if (($u['perfil'] ?? '') === 'cliente') $ids = array_merge($ids, unidades_cliente($u) ?: []);
    if (array_intersect($reais, PERFIS_LOCAIS) && casa_local($u)) $ids[] = casa_local($u);
    return array_values(array_unique(array_map('intval', $ids)));
}
function seg_sql($col, $u) { $c = seg_casas($u); return $c === null ? '' : " AND $col IN (" . implode(',', $c ?: [0]) . ")"; }
function seg_exigir_casa($casaId, $u) {
    $c = seg_casas($u);
    if (!valor("SELECT id FROM clientes WHERE id = ? AND tenant_id = ? AND excluido_em IS NULL", [(int) $casaId, (int) $u['tenant_id']])) erro('Escolha a Casa de Oração.');
    if ($c !== null && !in_array((int) $casaId, $c, true)) erro('Esta Casa de Oração não é do seu escopo.', 403, 'SEM_PERMISSAO');
}
/* só leitura: Procurador e Escrita acompanham */
function seg_pode_editar($u) { return tem_perfil($u, 'admin', 'seguranca', 'gestao', 'sec_manut', 'coord', 'coord_cns', 'orientadora', 'tecnico', 'cliente'); }
function seg_eh_tecnico_seg($u) { return tem_perfil($u, 'admin', 'seguranca'); }

function seg_voluntario($r) {
    return ['id' => (int) $r['id'], 'clienteId' => (int) $r['cliente_id'], 'casaNome' => $r['casa_nome'] ?? null, 'nome' => $r['nome'], 'telefone' => $r['telefone'], 'funcao' => $r['funcao'],
            'documento' => $r['documento'], 'dataBatismo' => $r['data_batismo'], 'usuarioId' => $r['usuario_id'] !== null ? (int) $r['usuario_id'] : null, 'temLogin' => $r['usuario_id'] !== null,
            'ativo' => (int) $r['ativo'] === 1, 'obs' => $r['obs'], 'certificados' => isset($r['n_cert']) ? (int) $r['n_cert'] : null];
}
function seg_cert($r) {
    return ['id' => (int) $r['id'], 'voluntarioId' => (int) $r['voluntario_id'], 'voluntarioNome' => $r['vol_nome'] ?? null, 'casaNome' => $r['casa_nome'] ?? null,
            'treinamento' => $r['treinamento'], 'cargaHoraria' => $r['carga_horaria'], 'realizadoEm' => $r['realizado_em'], 'validoAte' => $r['valido_ate'],
            'vencido' => $r['valido_ate'] !== null && $r['valido_ate'] < date('Y-m-d'), 'instrutor' => $r['instrutor'], 'conteudo' => $r['conteudo'],
            'arquivoId' => $r['arquivo_anexo_id'] !== null ? (int) $r['arquivo_anexo_id'] : null, 'assinado' => $r['assinado_em'] !== null, 'assinadoNome' => $r['assinado_nome'], 'assinadoEm' => $r['assinado_em']];
}
function seg_cert_do_escopo($id, $u) {
    $tid = (int) $u['tenant_id'];
    $c = linha("SELECT c.*, v.cliente_id, v.nome AS vol_nome FROM certificados c JOIN voluntarios v ON v.tenant_id = c.tenant_id AND v.id = c.voluntario_id
                 WHERE c.id = ? AND c.tenant_id = ? AND c.excluido_em IS NULL" . seg_sql('v.cliente_id', $u), [(int) $id, $tid]);
    if (!$c) erro('Certificado não encontrado.', 404);
    return $c;
}
function seg_voluntario_do_escopo($id, $u) {
    $v = linha("SELECT v.*, c.nome AS casa_nome FROM voluntarios v JOIN clientes c ON c.tenant_id = v.tenant_id AND c.id = v.cliente_id
                 WHERE v.id = ? AND v.tenant_id = ? AND v.excluido_em IS NULL" . seg_sql('v.cliente_id', $u), [(int) $id, (int) $u['tenant_id']]);
    if (!$v) erro('Voluntário não encontrado.', 404);
    return $v;
}
function seg_data($v, $rot, $obrig = false) {
    $v = trim((string) ($v ?? ''));
    if ($v === '') { if ($obrig) erro("Informe $rot."); return null; }
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $v)) erro("Data inválida em $rot.");
    return $v;
}

return [

    /* listas do módulo: casas do escopo, itens de EPI, treinamentos, o que a pessoa pode fazer */
    'opcoes' => function ($d) {
        $u = exigir_perfil(...SEG_TODOS);
        $tid = tenant();
        return [
            'casas' => array_map(function ($r) { return ['id' => (int) $r['id'], 'nome' => $r['nome'], 'grupo' => $r['grupo']]; },
                linhas("SELECT c.id, c.nome, g.nome AS grupo FROM clientes c LEFT JOIN grupos g ON g.tenant_id = c.tenant_id AND g.id = c.grupo_id
                         WHERE c.tenant_id = ? AND c.excluido_em IS NULL" . seg_sql('c.id', $u) . " ORDER BY c.nome", [$tid])),
            'itensEpi' => EPI_ITENS, 'treinamentos' => CERT_TREINAMENTOS,
            'podeEditar' => seg_pode_editar($u), 'ehSeguranca' => seg_eh_tecnico_seg($u), 'todasCasas' => seg_casas($u) === null,
        ];
    },

    /* ---------- voluntários ---------- */
    /* {clienteId?, busca?} */
    'vol.listar' => function ($d) {
        $u = exigir_perfil(...SEG_TODOS);
        $tid = tenant();
        $w = "v.tenant_id = ? AND v.excluido_em IS NULL" . seg_sql('v.cliente_id', $u); $p = [$tid];
        if (!empty($d['clienteId'])) { $w .= " AND v.cliente_id = ?"; $p[] = (int) $d['clienteId']; }
        $b = txt($d['busca'] ?? '', 80);
        if ($b !== '') { $w .= " AND (v.nome LIKE ? OR v.funcao LIKE ?)"; $p[] = "%$b%"; $p[] = "%$b%"; }
        return array_map('seg_voluntario', linhas("SELECT v.*, c.nome AS casa_nome, (SELECT COUNT(*) FROM certificados x WHERE x.tenant_id = v.tenant_id AND x.voluntario_id = v.id AND x.excluido_em IS NULL) AS n_cert
            FROM voluntarios v JOIN clientes c ON c.tenant_id = v.tenant_id AND c.id = v.cliente_id WHERE $w ORDER BY c.nome, v.nome LIMIT 500", $p));
    },
    /* {id?, clienteId, nome, telefone?, funcao?, documento?, dataBatismo?, usuarioId?, ativo?, obs?} */
    'vol.salvar' => function ($d) {
        $u = exigir_perfil(...SEG_TODOS);
        if (!seg_pode_editar($u)) erro('Seu perfil só consulta.', 403, 'SEM_PERMISSAO');
        $tid = tenant();
        $id = (int) ($d['id'] ?? 0);
        $casa = (int) ($d['clienteId'] ?? 0);
        seg_exigir_casa($casa, $u);
        $nome = txt($d['nome'] ?? '', 150);
        if (mb_strlen($nome) < 3) erro('Informe o nome do voluntário.');
        $uid = (int) ($d['usuarioId'] ?? 0) ?: null;
        if ($uid && !valor("SELECT id FROM usuarios WHERE id = ? AND tenant_id = ? AND excluido_em IS NULL", [$uid, $tid])) $uid = null;
        $campos = ['cliente_id' => $casa, 'nome' => $nome, 'telefone' => txt_ou_null($d['telefone'] ?? '', 30), 'funcao' => txt_ou_null($d['funcao'] ?? '', 80),
                   'documento' => txt_ou_null($d['documento'] ?? '', 30), 'data_batismo' => seg_data($d['dataBatismo'] ?? '', 'a data de batismo'), 'usuario_id' => $uid,
                   'ativo' => array_key_exists('ativo', $d) && !$d['ativo'] ? 0 : 1, 'obs' => txt_ou_null($d['obs'] ?? '', 2000)];
        if ($id) {
            seg_voluntario_do_escopo($id, $u);
            $set = implode(', ', array_map(function ($k) { return "$k = ?"; }, array_keys($campos)));
            q("UPDATE voluntarios SET $set WHERE id = ? AND tenant_id = ?", array_merge(array_values($campos), [$id, $tid]));
            auditar('voluntario_editar', 'voluntarios', $id, $nome);
        } else {
            $campos += ['tenant_id' => $tid, 'criado_por' => (int) $u['id']];
            q("INSERT INTO voluntarios (" . implode(', ', array_keys($campos)) . ") VALUES (" . implode(', ', array_fill(0, count($campos), '?')) . ")", array_values($campos));
            $id = (int) db()->lastInsertId();
            auditar('voluntario_criar', 'voluntarios', $id, $nome);
        }
        return seg_voluntario(seg_voluntario_do_escopo($id, $u));
    },
    'vol.excluir' => function ($d) {
        $u = exigir_perfil('admin', 'seguranca', 'coord', 'cliente', 'tecnico');
        $v = seg_voluntario_do_escopo((int) ($d['id'] ?? 0), $u);
        q("UPDATE voluntarios SET excluido_em = NOW() WHERE id = ? AND tenant_id = ?", [(int) $v['id'], tenant()]);
        auditar('voluntario_excluir', 'voluntarios', (int) $v['id'], $v['nome']);
        return true;
    },
    /* usuários da casa (para ligar o voluntário que também tem login) */
    'vol.usuarios_da_casa' => function ($d) {
        $u = exigir_perfil(...SEG_TODOS);
        $casa = (int) ($d['clienteId'] ?? 0);
        seg_exigir_casa($casa, $u);
        return array_map(function ($r) { return ['id' => (int) $r['id'], 'nome' => $r['nome']]; },
            linhas("SELECT id, nome FROM usuarios WHERE tenant_id = ? AND cliente_id = ? AND excluido_em IS NULL AND status = 'ativo' ORDER BY nome", [tenant(), $casa]));
    },

    /* ---------- certificados ---------- */
    /* {voluntarioId?, clienteId?} */
    'cert.listar' => function ($d) {
        $u = exigir_perfil(...SEG_TODOS);
        $tid = tenant();
        $w = "c.tenant_id = ? AND c.excluido_em IS NULL" . seg_sql('v.cliente_id', $u); $p = [$tid];
        if (!empty($d['voluntarioId'])) { $w .= " AND c.voluntario_id = ?"; $p[] = (int) $d['voluntarioId']; }
        if (!empty($d['clienteId'])) { $w .= " AND v.cliente_id = ?"; $p[] = (int) $d['clienteId']; }
        return array_map('seg_cert', linhas("SELECT c.*, v.nome AS vol_nome, cl.nome AS casa_nome FROM certificados c
            JOIN voluntarios v ON v.tenant_id = c.tenant_id AND v.id = c.voluntario_id JOIN clientes cl ON cl.tenant_id = v.tenant_id AND cl.id = v.cliente_id
            WHERE $w ORDER BY c.realizado_em DESC, c.id DESC LIMIT 500", $p));
    },
    /* {id?, voluntarioId, treinamento, cargaHoraria?, realizadoEm, validoAte?, instrutor?, conteudo?} — Segurança do Trabalho */
    'cert.salvar' => function ($d) {
        $u = exigir_perfil('admin', 'seguranca');
        $tid = tenant();
        $id = (int) ($d['id'] ?? 0);
        $v = seg_voluntario_do_escopo((int) ($d['voluntarioId'] ?? 0), $u);
        $tr = txt($d['treinamento'] ?? '', 120);
        if (mb_strlen($tr) < 3) erro('Informe o treinamento (ex.: NR 10).');
        $campos = ['voluntario_id' => (int) $v['id'], 'treinamento' => $tr, 'carga_horaria' => txt_ou_null($d['cargaHoraria'] ?? '', 20),
                   'realizado_em' => seg_data($d['realizadoEm'] ?? '', 'a data do treinamento', true), 'valido_ate' => seg_data($d['validoAte'] ?? '', 'a validade'),
                   'instrutor' => txt_ou_null($d['instrutor'] ?? '', 150), 'conteudo' => txt_ou_null($d['conteudo'] ?? '', 3000)];
        if ($campos['valido_ate'] && $campos['valido_ate'] < $campos['realizado_em']) erro('A validade não pode ser antes do treinamento.');
        if ($id) {
            $c = seg_cert_do_escopo($id, $u);
            if ($c['assinado_em'] && ($c['treinamento'] !== $tr || $c['realizado_em'] !== $campos['realizado_em'])) {
                $campos += ['assinatura_anexo_id' => null, 'assinado_por' => null, 'assinado_nome' => null, 'assinado_em' => null];   /* mudou o principal: precisa assinar de novo */
            }
            $set = implode(', ', array_map(function ($k) { return "$k = ?"; }, array_keys($campos)));
            q("UPDATE certificados SET $set WHERE id = ? AND tenant_id = ?", array_merge(array_values($campos), [$id, $tid]));
            auditar('certificado_editar', 'certificados', $id, $v['nome'] . ' · ' . $tr);
        } else {
            $campos += ['tenant_id' => $tid, 'criado_por' => (int) $u['id']];
            q("INSERT INTO certificados (" . implode(', ', array_keys($campos)) . ") VALUES (" . implode(', ', array_fill(0, count($campos), '?')) . ")", array_values($campos));
            $id = (int) db()->lastInsertId();
            auditar('certificado_criar', 'certificados', $id, $v['nome'] . ' · ' . $tr);
        }
        $r = linha("SELECT c.*, ? AS vol_nome FROM certificados c WHERE c.id = ?", [$v['nome'], $id]);
        return seg_cert($r);
    },
    /* assinatura do técnico de segurança: arquivo = PNG do quadro, {id, nome} */
    'cert.assinar' => function ($d) {
        $u = exigir_perfil('admin', 'seguranca');
        $tid = tenant();
        $c = seg_cert_do_escopo((int) ($d['id'] ?? 0), $u);
        $nome = txt($d['nome'] ?? $u['nome'], 150) ?: $u['nome'];
        $aid = salvar_anexo($_FILES['arquivo'] ?? null, 'certificado', (int) $c['id'], 'assinatura', true);
        q("UPDATE certificados SET assinatura_anexo_id = ?, assinado_por = ?, assinado_nome = ?, assinado_em = NOW() WHERE id = ? AND tenant_id = ?", [$aid, (int) $u['id'], $nome, (int) $c['id'], $tid]);
        auditar('certificado_assinar', 'certificados', (int) $c['id'], $c['vol_nome'] . ' · ' . $c['treinamento']);
        return seg_cert(linha("SELECT c.*, ? AS vol_nome FROM certificados c WHERE c.id = ?", [$c['vol_nome'], (int) $c['id']]));
    },
    /* certificado escaneado (PDF ou foto), opcional: arquivo, {id} */
    'cert.arquivo' => function ($d) {
        $u = exigir_perfil('admin', 'seguranca');
        $c = seg_cert_do_escopo((int) ($d['id'] ?? 0), $u);
        $aid = salvar_anexo($_FILES['arquivo'] ?? null, 'certificado', (int) $c['id'], 'arquivo', false);
        q("UPDATE certificados SET arquivo_anexo_id = ? WHERE id = ? AND tenant_id = ?", [$aid, (int) $c['id'], tenant()]);
        return seg_cert(linha("SELECT c.*, ? AS vol_nome FROM certificados c WHERE c.id = ?", [$c['vol_nome'], (int) $c['id']]));
    },
    'cert.excluir' => function ($d) {
        $u = exigir_perfil('admin', 'seguranca');
        $c = seg_cert_do_escopo((int) ($d['id'] ?? 0), $u);
        q("UPDATE certificados SET excluido_em = NOW(), token = NULL WHERE id = ? AND tenant_id = ?", [(int) $c['id'], tenant()]);
        auditar('certificado_excluir', 'certificados', (int) $c['id'], $c['vol_nome'] . ' · ' . $c['treinamento']);
        return true;
    },
    /* {id} → HTML pronto para imprimir */
    'cert.html' => function ($d) {
        $u = exigir_perfil(...SEG_TODOS);
        $c = seg_cert_do_escopo((int) ($d['id'] ?? 0), $u);
        return ['html' => cert_html(cert_linha(tenant(), (int) $c['id']))];
    },
    /* {id} → link público para mandar pelo WhatsApp (cria o código na primeira vez) */
    'cert.link' => function ($d) {
        $u = exigir_perfil(...SEG_TODOS);
        $c = seg_cert_do_escopo((int) ($d['id'] ?? 0), $u);
        $tok = $c['token'];
        if (!$tok) { $tok = bin2hex(random_bytes(20)); q("UPDATE certificados SET token = ? WHERE id = ? AND tenant_id = ?", [$tok, (int) $c['id'], tenant()]); }
        require_once dirname(__DIR__) . '/nucleo/email.php';
        $tel = valor("SELECT telefone FROM voluntarios WHERE id = ? AND tenant_id = ?", [(int) $c['voluntario_id'], tenant()]);
        auditar('certificado_link', 'certificados', (int) $c['id'], $c['vol_nome']);
        return ['url' => url_sistema() . 'certificado.php?t=' . $tok, 'telefone' => $tel, 'texto' => 'Certificado ' . $c['treinamento'] . ' — ' . $c['vol_nome']];
    },

    /* ---------- pedidos de EPI ---------- */
    /* {status?, clienteId?} */
    'epi.pedidos' => function ($d) {
        $u = exigir_perfil(...SEG_TODOS);
        $tid = tenant();
        $w = "p.tenant_id = ?" . seg_sql('p.cliente_id', $u); $par = [$tid];
        if (!empty($d['status'])) { $w .= " AND p.status = ?"; $par[] = (string) $d['status']; }
        if (!empty($d['clienteId'])) { $w .= " AND p.cliente_id = ?"; $par[] = (int) $d['clienteId']; }
        return array_map(function ($r) { return ['id' => (int) $r['id'], 'clienteId' => (int) $r['cliente_id'], 'casaNome' => $r['casa_nome'], 'solicitante' => $r['solicitante_nome'],
                'item' => $r['item'], 'tamanho' => $r['tamanho'], 'quantidade' => (int) $r['quantidade'], 'motivo' => $r['motivo'], 'status' => $r['status'], 'origem' => $r['origem'], 'criadoEm' => $r['criado_em']]; },
            linhas("SELECT p.*, c.nome AS casa_nome FROM epi_pedidos p JOIN clientes c ON c.tenant_id = p.tenant_id AND c.id = p.cliente_id WHERE $w ORDER BY p.status = 'aberto' DESC, p.id DESC LIMIT 300", $par));
    },
    /* {clienteId, item, tamanho?, quantidade, motivo?, origem?} */
    'epi.pedir' => function ($d) {
        $u = exigir_perfil(...SEG_TODOS);
        if (!seg_pode_editar($u) && !tem_perfil($u, 'escrita')) erro('Seu perfil só consulta.', 403, 'SEM_PERMISSAO');
        $tid = tenant();
        $casa = (int) ($d['clienteId'] ?? 0);
        seg_exigir_casa($casa, $u);
        $item = txt($d['item'] ?? '', 120);
        if ($item === '') erro('Escolha o EPI.');
        $qtd = (int) ($d['quantidade'] ?? 0);
        if ($qtd < 1 || $qtd > 500) erro('Quantidade inválida.');
        $orig = in_array($d['origem'] ?? '', ['chamados', 'limpeza'], true) ? $d['origem'] : 'seguranca';
        q("INSERT INTO epi_pedidos (tenant_id, cliente_id, solicitante_id, solicitante_nome, item, tamanho, quantidade, motivo, origem) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
          [$tid, $casa, (int) $u['id'], $u['nome'], $item, txt_ou_null($d['tamanho'] ?? '', 20), $qtd, txt_ou_null($d['motivo'] ?? '', 500), $orig]);
        $id = (int) db()->lastInsertId();
        auditar('epi_pedido', 'epi_pedidos', $id, $item . ' × ' . $qtd);
        $seg = array_column(linhas("SELECT DISTINCT u.id FROM usuarios u LEFT JOIN usuario_perfis p ON p.tenant_id = u.tenant_id AND p.usuario_id = u.id
                                     WHERE u.tenant_id = ? AND u.excluido_em IS NULL AND u.status = 'ativo' AND (u.perfil = 'seguranca' OR p.perfil = 'seguranca')", [$tid]), 'id');
        require_once dirname(__DIR__) . '/nucleo/notificacoes.php';
        if ($seg && function_exists('notificar')) notificar($tid, $seg, 'Pedido de EPI', valor("SELECT nome FROM clientes WHERE id = ?", [$casa]) . ' · ' . $item . ' × ' . $qtd, 'url:/#/seguranca', 'epi', (int) $u['id']);
        return ['id' => $id];
    },
    /* {id, status: atendido|cancelado|aberto} — Segurança do Trabalho */
    'epi.pedido_status' => function ($d) {
        $u = exigir_perfil('admin', 'seguranca');
        $st = (string) ($d['status'] ?? '');
        if (!in_array($st, ['aberto', 'atendido', 'cancelado'], true)) erro('Situação inválida.');
        $p = linha("SELECT id FROM epi_pedidos WHERE id = ? AND tenant_id = ?" . seg_sql('cliente_id', $u), [(int) ($d['id'] ?? 0), tenant()]);
        if (!$p) erro('Pedido não encontrado.', 404);
        q("UPDATE epi_pedidos SET status = ? WHERE id = ?", [$st, (int) $p['id']]);
        return true;
    },

    /* ---------- entregas de EPI (base única) ---------- */
    /* {clienteId?, voluntarioId?} */
    'epi.entregas' => function ($d) {
        $u = exigir_perfil(...SEG_TODOS);
        $tid = tenant();
        $w = "e.tenant_id = ? AND e.excluido_em IS NULL" . seg_sql('e.cliente_id', $u); $par = [$tid];
        if (!empty($d['clienteId'])) { $w .= " AND e.cliente_id = ?"; $par[] = (int) $d['clienteId']; }
        if (!empty($d['voluntarioId'])) { $w .= " AND e.voluntario_id = ?"; $par[] = (int) $d['voluntarioId']; }
        return array_map(function ($r) { return ['id' => (int) $r['id'], 'clienteId' => (int) $r['cliente_id'], 'casaNome' => $r['casa_nome'], 'voluntarioId' => $r['voluntario_id'] !== null ? (int) $r['voluntario_id'] : null,
                'pessoa' => $r['pessoa_nome'], 'item' => $r['item'], 'tamanho' => $r['tamanho'], 'quantidade' => (int) $r['quantidade'], 'ca' => $r['ca'], 'entregueEm' => $r['entregue_em'],
                'assinaturaId' => $r['assinatura_anexo_id'] !== null ? (int) $r['assinatura_anexo_id'] : null, 'origem' => $r['origem'], 'registradoPor' => $r['por']]; },
            linhas("SELECT e.*, c.nome AS casa_nome, u.nome AS por FROM epi_entregas e JOIN clientes c ON c.tenant_id = e.tenant_id AND c.id = e.cliente_id
                     LEFT JOIN usuarios u ON u.tenant_id = e.tenant_id AND u.id = e.registrado_por WHERE $w ORDER BY e.entregue_em DESC, e.id DESC LIMIT 500", $par));
    },
    /* multipart: arquivo = assinatura de quem recebe (PNG); clienteId, voluntarioId?, pessoa, item, tamanho?, quantidade, ca?, entregueEm, pedidoId?, origem */
    'epi.entregar' => function ($d) {
        $u = exigir_perfil('admin', 'seguranca', 'gestao', 'sec_manut', 'coord', 'coord_cns', 'orientadora', 'tecnico');
        $tid = tenant();
        $casa = (int) ($d['clienteId'] ?? 0);
        seg_exigir_casa($casa, $u);
        $vol = (int) ($d['voluntarioId'] ?? 0) ?: null;
        $pessoa = txt($d['pessoa'] ?? '', 150);
        if ($vol) { $v = seg_voluntario_do_escopo($vol, $u); if ((int) $v['cliente_id'] !== $casa) erro('O voluntário é de outra casa.'); $pessoa = $pessoa ?: $v['nome']; }
        if (mb_strlen($pessoa) < 3) erro('Informe quem recebeu.');
        $item = txt($d['item'] ?? '', 120);
        if ($item === '') erro('Escolha o EPI.');
        $qtd = (int) ($d['quantidade'] ?? 0);
        if ($qtd < 1 || $qtd > 500) erro('Quantidade inválida.');
        if (empty($_FILES['arquivo'])) erro('Falta a assinatura de quem recebeu.');
        $orig = in_array($d['origem'] ?? '', ['chamados', 'limpeza'], true) ? $d['origem'] : 'seguranca';
        $ped = (int) ($d['pedidoId'] ?? 0) ?: null;
        if ($ped && !valor("SELECT id FROM epi_pedidos WHERE id = ? AND tenant_id = ? AND cliente_id = ?", [$ped, $tid, $casa])) $ped = null;
        db()->beginTransaction();
        q("INSERT INTO epi_entregas (tenant_id, cliente_id, voluntario_id, pessoa_nome, item, tamanho, quantidade, ca, entregue_em, pedido_id, origem, registrado_por)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
          [$tid, $casa, $vol, $pessoa, $item, txt_ou_null($d['tamanho'] ?? '', 20), $qtd, txt_ou_null($d['ca'] ?? '', 30), seg_data($d['entregueEm'] ?? '', 'a data da entrega', true), $ped, $orig, (int) $u['id']]);
        $id = (int) db()->lastInsertId();
        $aid = salvar_anexo($_FILES['arquivo'], 'epi_entrega', $id, 'assinatura', true);
        q("UPDATE epi_entregas SET assinatura_anexo_id = ? WHERE id = ?", [$aid, $id]);
        if ($ped) q("UPDATE epi_pedidos SET status = 'atendido' WHERE id = ?", [$ped]);
        db()->commit();
        auditar('epi_entrega', 'epi_entregas', $id, $pessoa . ' · ' . $item . ' × ' . $qtd);
        return ['id' => $id];
    },
    'epi.entrega_excluir' => function ($d) {
        $u = exigir_perfil('admin', 'seguranca');
        $e = linha("SELECT id, pessoa_nome FROM epi_entregas WHERE id = ? AND tenant_id = ? AND excluido_em IS NULL" . seg_sql('cliente_id', $u), [(int) ($d['id'] ?? 0), tenant()]);
        if (!$e) erro('Entrega não encontrada.', 404);
        q("UPDATE epi_entregas SET excluido_em = NOW() WHERE id = ?", [(int) $e['id']]);
        auditar('epi_entrega_excluir', 'epi_entregas', (int) $e['id'], $e['pessoa_nome']);
        return true;
    },

    /* ---------- pareceres: chamados que pedem a Segurança do Trabalho ---------- */
    'pareceres' => function ($d) {
        $u = exigir_perfil('admin', 'seguranca', 'gestao', 'sec_manut', 'coord');
        $tid = tenant();
        $tipos = [];
        $cfg = valor("SELECT valor FROM config WHERE tenant_id = ? AND chave = 'tipos_servico'", [$tid]);
        $lt = $cfg ? json_decode((string) $cfg, true) : null;
        if (!is_array($lt) || !$lt) $lt = [['nome' => 'Elétrica', 'seguranca' => true], ['nome' => 'Telhado, forro e calhas', 'seguranca' => true], ['nome' => 'Incêndio e segurança', 'seguranca' => true], ['nome' => 'Obra', 'seguranca' => true]];
        foreach ($lt as $t) if (!empty($t['seguranca'])) $tipos[] = (string) $t['nome'];
        $inT = $tipos ? implode(',', array_map(function ($t) { return db()->quote($t); }, $tipos)) : "''";
        $rows = linhas("SELECT ch.id, ch.numero, ch.status, ch.tipo_servico, ch.aberto_em, ch.parecer_seg, ch.parecer_em, cl.nome AS casa_nome,
                               (SELECT GROUP_CONCAT(u.nome SEPARATOR ', ') FROM chamado_seg_designados s JOIN usuarios u ON u.tenant_id = s.tenant_id AND u.id = s.usuario_id WHERE s.tenant_id = ch.tenant_id AND s.chamado_id = ch.id) AS designados,
                               EXISTS (SELECT 1 FROM chamado_seg_designados s WHERE s.tenant_id = ch.tenant_id AND s.chamado_id = ch.id AND s.usuario_id = ?) AS meu
                          FROM chamados ch JOIN clientes cl ON cl.tenant_id = ch.tenant_id AND cl.id = ch.cliente_id
                         WHERE ch.tenant_id = ? AND ch.excluido_em IS NULL" . sql_escopo('ch.cliente_id', $u) . "
                           AND (ch.tipo_servico IN ($inT) OR ch.parecer_seg IS NOT NULL OR EXISTS (SELECT 1 FROM chamado_seg_designados s WHERE s.tenant_id = ch.tenant_id AND s.chamado_id = ch.id))
                         ORDER BY (ch.status = 'Aguardando aprovação' AND ch.parecer_seg IS NULL) DESC, ch.numero DESC LIMIT 200", [(int) $u['id'], $tid]);
        return array_map(function ($r) { return ['id' => (int) $r['id'], 'numero' => (int) $r['numero'], 'status' => $r['status'], 'tipoServico' => $r['tipo_servico'], 'casaNome' => $r['casa_nome'],
                'abertoEm' => $r['aberto_em'], 'parecer' => $r['parecer_seg'], 'parecerEm' => $r['parecer_em'], 'designados' => $r['designados'], 'meu' => (bool) $r['meu'],
                'pendente' => $r['status'] === 'Aguardando aprovação' && $r['parecer_seg'] === null]; }, $rows);
    },
];

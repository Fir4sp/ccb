<?php
/* =====================================================================
   Sistema CCB v2.1 — api/secretaria.php  ·  módulo SECRETARIA DO SETOR
   A Secretaria do Setor (e a administração) publica eventos, reuniões e avisos e guarda documentos
   (ex.: listas de batismo). Todos os usuários veem. Os destaques aparecem toda vez que o sistema abre.
   ===================================================================== */
if (!defined('KSAAS')) { http_response_code(403); exit; }

require_once dirname(__DIR__) . '/nucleo/anexos.php';

const SEC_TIPOS = ['evento' => 'Evento', 'reuniao' => 'Reunião', 'aviso' => 'Aviso'];
function sec_publica($r) {
    return ['id' => (int) $r['id'], 'tipo' => $r['tipo'], 'tipoNome' => SEC_TIPOS[$r['tipo']] ?? $r['tipo'], 'titulo' => $r['titulo'], 'texto' => $r['texto'],
            'data' => $r['data_evento'], 'hora' => $r['hora'], 'local' => $r['local_evento'], 'destaqueAte' => $r['destaque_ate'],
            'por' => $r['por'] ?? null, 'criadoEm' => $r['criado_em']];
}
function sec_pode($u) { return tem_perfil($u, 'admin', 'sec_setor'); }
/* em destaque: evento/reunião de hoje em diante, ou com "destacar até" em vigor */
const SEC_DESTAQUE = "(p.data_evento >= CURDATE() OR p.destaque_ate >= CURDATE())";

return [

    /* todos: destaques para a abertura do sistema */
    'destaques' => function ($d) {
        eu();
        try {
            return array_map('sec_publica', linhas("SELECT p.* FROM sec_publicacoes p WHERE p.tenant_id = ? AND p.excluido_em IS NULL AND " . SEC_DESTAQUE . "
                                                      ORDER BY COALESCE(p.data_evento, p.destaque_ate) ASC, p.id DESC LIMIT 8", [tenant()]));
        } catch (Throwable $e) { return []; }   /* SQL 005 ainda não rodado */
    },
    /* todos: próximos e passados */
    'listar' => function ($d) {
        $u = eu();
        $tid = tenant();
        $prox = linhas("SELECT p.*, u.nome AS por FROM sec_publicacoes p LEFT JOIN usuarios u ON u.tenant_id = p.tenant_id AND u.id = p.criado_por
                         WHERE p.tenant_id = ? AND p.excluido_em IS NULL AND " . SEC_DESTAQUE . " ORDER BY COALESCE(p.data_evento, p.destaque_ate) ASC, p.id DESC LIMIT 100", [$tid]);
        $pass = linhas("SELECT p.*, u.nome AS por FROM sec_publicacoes p LEFT JOIN usuarios u ON u.tenant_id = p.tenant_id AND u.id = p.criado_por
                         WHERE p.tenant_id = ? AND p.excluido_em IS NULL AND NOT " . SEC_DESTAQUE . " ORDER BY COALESCE(p.data_evento, DATE(p.criado_em)) DESC LIMIT 60", [$tid]);
        return ['proximos' => array_map('sec_publica', $prox), 'passados' => array_map('sec_publica', $pass), 'podePublicar' => sec_pode($u)];
    },
    /* {id?, tipo, titulo, texto?, data?, hora?, local?, destaqueAte?} */
    'salvar' => function ($d) {
        $u = exigir_perfil('admin', 'sec_setor');
        $tid = tenant();
        $id = (int) ($d['id'] ?? 0);
        $tipo = isset(SEC_TIPOS[$d['tipo'] ?? '']) ? $d['tipo'] : 'evento';
        $tit = txt($d['titulo'] ?? '', 200);
        if (mb_strlen($tit) < 3) erro('Informe o título.');
        $data = trim((string) ($d['data'] ?? '')); $ate = trim((string) ($d['destaqueAte'] ?? ''));
        foreach ([$data, $ate] as $x) if ($x !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $x)) erro('Data inválida.');
        $hora = trim((string) ($d['hora'] ?? ''));
        if ($hora !== '' && !preg_match('/^\d{2}:\d{2}$/', $hora)) erro('Horário inválido.');
        if ($tipo !== 'aviso' && $data === '') erro('Informe a data do ' . strtolower(SEC_TIPOS[$tipo]) . '.');
        if ($tipo === 'aviso' && $data === '' && $ate === '') erro('Informe até quando o aviso fica em destaque.');
        $campos = ['tipo' => $tipo, 'titulo' => $tit, 'texto' => txt_ou_null($d['texto'] ?? '', 5000), 'data_evento' => $data ?: null, 'hora' => $hora ?: null,
                   'local_evento' => txt_ou_null($d['local'] ?? '', 200), 'destaque_ate' => $ate ?: null];
        if ($id) {
            if (!valor("SELECT id FROM sec_publicacoes WHERE id = ? AND tenant_id = ? AND excluido_em IS NULL", [$id, $tid])) erro('Publicação não encontrada.', 404);
            $set = implode(', ', array_map(function ($k) { return "$k = ?"; }, array_keys($campos)));
            q("UPDATE sec_publicacoes SET $set WHERE id = ? AND tenant_id = ?", array_merge(array_values($campos), [$id, $tid]));
        } else {
            $campos += ['tenant_id' => $tid, 'criado_por' => (int) $u['id']];
            q("INSERT INTO sec_publicacoes (" . implode(', ', array_keys($campos)) . ") VALUES (" . implode(', ', array_fill(0, count($campos), '?')) . ")", array_values($campos));
            $id = (int) db()->lastInsertId();
        }
        auditar('secretaria_publicar', 'sec_publicacoes', $id, $tit);
        return sec_publica(linha("SELECT p.* FROM sec_publicacoes p WHERE p.id = ?", [$id]));
    },
    'excluir' => function ($d) {
        exigir_perfil('admin', 'sec_setor');
        $p = linha("SELECT id, titulo FROM sec_publicacoes WHERE id = ? AND tenant_id = ? AND excluido_em IS NULL", [(int) ($d['id'] ?? 0), tenant()]);
        if (!$p) erro('Publicação não encontrada.', 404);
        q("UPDATE sec_publicacoes SET excluido_em = NOW() WHERE id = ?", [(int) $p['id']]);
        auditar('secretaria_excluir', 'sec_publicacoes', (int) $p['id'], $p['titulo']);
        return true;
    },

    /* ---------- documentos (todos veem) ---------- */
    'doc.listar' => function ($d) {
        $u = eu();
        return ['podeEnviar' => sec_pode($u), 'itens' => array_map(function ($r) { return ['id' => (int) $r['id'], 'titulo' => $r['titulo'], 'categoria' => $r['categoria'], 'anexoId' => (int) $r['anexo_id'],
                'nome' => $r['nome_original'], 'mime' => $r['mime'], 'por' => $r['por'], 'em' => $r['criado_em']]; },
            linhas("SELECT d.*, a.nome_original, a.mime, u.nome AS por FROM sec_documentos d JOIN anexos a ON a.tenant_id = d.tenant_id AND a.id = d.anexo_id
                     LEFT JOIN usuarios u ON u.tenant_id = d.tenant_id AND u.id = d.criado_por WHERE d.tenant_id = ? AND d.excluido_em IS NULL ORDER BY d.categoria, d.id DESC LIMIT 500", [tenant()]))];
    },
    /* multipart: arquivo, titulo, categoria */
    'doc.enviar' => function ($d) {
        $u = exigir_perfil('admin', 'sec_setor');
        $tid = tenant();
        $tit = txt($d['titulo'] ?? '', 200);
        if (mb_strlen($tit) < 3) erro('Informe o título do documento.');
        db()->beginTransaction();
        q("INSERT INTO sec_documentos (tenant_id, titulo, categoria, anexo_id, criado_por) VALUES (?, ?, ?, 0, ?)", [$tid, $tit, txt_ou_null($d['categoria'] ?? '', 60), (int) $u['id']]);
        $id = (int) db()->lastInsertId();
        $aid = salvar_anexo($_FILES['arquivo'] ?? null, 'secdoc', $id, 'documento', false, true);
        q("UPDATE sec_documentos SET anexo_id = ? WHERE id = ?", [$aid, $id]);
        db()->commit();
        auditar('secretaria_documento', 'sec_documentos', $id, $tit);
        return ['id' => $id];
    },
    'doc.excluir' => function ($d) {
        exigir_perfil('admin', 'sec_setor');
        $x = linha("SELECT id, titulo FROM sec_documentos WHERE id = ? AND tenant_id = ? AND excluido_em IS NULL", [(int) ($d['id'] ?? 0), tenant()]);
        if (!$x) erro('Documento não encontrado.', 404);
        q("UPDATE sec_documentos SET excluido_em = NOW() WHERE id = ?", [(int) $x['id']]);
        auditar('secretaria_documento_excluir', 'sec_documentos', (int) $x['id'], $x['titulo']);
        return true;
    },
];

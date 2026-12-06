<?php
/* =====================================================================
   Sistema CCB v2.1 — nucleo/certificado.php
   HTML do certificado de treinamento (o mesmo para imprimir no sistema e para o link do WhatsApp).
   A assinatura (desenhada com o dedo) vai embutida na página: o link abre sem login.
   ===================================================================== */
if (!defined('KSAAS') && !defined('KPUB')) { http_response_code(403); exit; }

function cert_linha($tid, $id) {
    return linha("SELECT c.*, v.nome AS vol_nome, v.funcao AS vol_funcao, v.documento AS vol_doc, cl.nome AS casa_nome, cl.codigo AS casa_codigo, t.nome AS org_nome
                    FROM certificados c JOIN voluntarios v ON v.tenant_id = c.tenant_id AND v.id = c.voluntario_id
                    JOIN clientes cl ON cl.tenant_id = v.tenant_id AND cl.id = v.cliente_id JOIN tenants t ON t.id = c.tenant_id
                   WHERE c.tenant_id = ? AND c.id = ? AND c.excluido_em IS NULL", [$tid, $id]);
}

function cert_html($c, $paraImprimir = true) {
    $e = function ($s) { return htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8'); };
    $data = function ($s) { return $s ? date('d/m/Y', strtotime($s)) : '—'; };
    $ass = '';
    if (!empty($c['assinatura_anexo_id'])) {
        $a = linha("SELECT caminho, mime FROM anexos WHERE id = ? AND tenant_id = ?", [(int) $c['assinatura_anexo_id'], (int) $c['tenant_id']]);
        $arq = $a ? ARQUIVOS_DIR . '/' . $a['caminho'] : '';
        if ($arq && is_file($arq)) $ass = '<img class="ass" alt="Assinatura" src="data:' . $e($a['mime']) . ';base64,' . base64_encode((string) file_get_contents($arq)) . '">';
    }
    $validade = $c['valido_ate'] ? ' · válido até <b>' . $data($c['valido_ate']) . '</b>' : '';
    return '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">' .
        '<title>Certificado · ' . $e($c['treinamento']) . ' · ' . $e($c['vol_nome']) . '</title><style>' .
        '@page{size:A4 landscape;margin:12mm}body{margin:0;background:#eef1f6;font-family:Georgia,"Times New Roman",serif;color:#1a1d21}' .
        '.folha{max-width:1000px;margin:20px auto;background:#fff;border:10px double #1d62f5;padding:44px 56px;text-align:center;box-sizing:border-box}' .
        '.org{font-family:Arial,sans-serif;font-size:14px;letter-spacing:.12em;text-transform:uppercase;color:#4a5568}h1{font-size:42px;margin:14px 0 6px;color:#1d62f5;letter-spacing:.04em}' .
        '.sub{font-family:Arial,sans-serif;font-size:13px;color:#4a5568}.nome{font-size:32px;margin:26px 0 6px;font-weight:700}.texto{font-size:18px;line-height:1.6;margin:10px auto;max-width:760px}' .
        '.trein{font-size:24px;font-weight:700}.det{font-family:Arial,sans-serif;font-size:13px;color:#333;margin-top:14px}.cont{font-family:Arial,sans-serif;font-size:12px;color:#555;text-align:left;margin:16px auto 0;max-width:760px;white-space:pre-line}' .
        '.ass-bloco{margin:36px auto 0;width:340px}.ass{max-height:80px;max-width:320px;display:block;margin:0 auto -6px}.linha{border-top:1px solid #333;padding-top:6px;font-family:Arial,sans-serif;font-size:13px}' .
        '.cod{font-family:Arial,sans-serif;font-size:10px;color:#8a92a0;margin-top:22px}.bts{text-align:center;margin:14px}.bts button{font:600 14px Arial;padding:10px 18px;border-radius:8px;border:0;background:#1d62f5;color:#fff;cursor:pointer}' .
        '@media print{body{background:#fff}.folha{margin:0;max-width:none}.bts{display:none}}</style></head><body>' .
        '<div class="bts"><button onclick="window.print()">Imprimir</button></div>' .
        '<div class="folha"><div class="org">' . $e($c['org_nome']) . '</div><h1>CERTIFICADO</h1><div class="sub">de participação em treinamento</div>' .
        '<p class="texto">Certificamos que</p><div class="nome">' . $e($c['vol_nome']) . '</div>' .
        '<p class="texto">voluntário(a) da Casa de Oração <b>' . $e($c['casa_nome']) . '</b>' . ($c['vol_funcao'] ? ' (' . $e($c['vol_funcao']) . ')' : '') . ', participou do treinamento</p>' .
        '<div class="trein">' . $e($c['treinamento']) . '</div>' .
        '<div class="det">Realizado em <b>' . $data($c['realizado_em']) . '</b>' . ($c['carga_horaria'] ? ' · carga horária <b>' . $e($c['carga_horaria']) . '</b>' : '') . $validade . ($c['instrutor'] ? ' · instrutor(a): ' . $e($c['instrutor']) : '') . '</div>' .
        ($c['conteudo'] ? '<div class="cont"><b>Conteúdo:</b> ' . $e($c['conteudo']) . '</div>' : '') .
        '<div class="ass-bloco">' . $ass . '<div class="linha">' . ($c['assinado_nome'] ? $e($c['assinado_nome']) . '<br>Segurança do Trabalho' . ($c['assinado_em'] ? ' · ' . $data($c['assinado_em']) : '') : 'Segurança do Trabalho (aguardando assinatura)') . '</div></div>' .
        '<div class="cod">Certificado nº ' . (int) $c['id'] . ' · assinatura eletrônica simples (desenhada na tela), sem certificação digital ICP-Brasil.</div></div>' .
        ($paraImprimir ? '' : '') . '</body></html>';
}

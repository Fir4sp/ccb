<?php
/* Sistema CCB v2.1 — certificado.php?t=<código>  ·  certificado de treinamento aberto pelo link (WhatsApp), sem login.
   Só mostra o certificado do código (40 caracteres aleatórios); nada mais do sistema. */
define('KSAAS', 1);
define('KPUB', 1);
require __DIR__ . '/nucleo/base.php';
require __DIR__ . '/nucleo/certificado.php';
header('X-Robots-Tag: noindex');
header('Referrer-Policy: no-referrer');
$t = (string) ($_GET['t'] ?? '');
$c = null;
if (preg_match('/^[a-f0-9]{40}$/', $t)) {
    $id = linha("SELECT id, tenant_id FROM certificados WHERE token = ? AND excluido_em IS NULL", [$t]);
    if ($id) $c = cert_linha((int) $id['tenant_id'], (int) $id['id']);
}
if (!$c) { http_response_code(404); header('Content-Type: text/html; charset=utf-8'); echo '<!DOCTYPE html><meta charset="utf-8"><p style="font-family:sans-serif;padding:24px">Certificado não encontrado. Peça um link novo à Casa de Oração.</p>'; exit; }
header('Content-Type: text/html; charset=utf-8');
echo cert_html($c);

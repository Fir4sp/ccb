<?php
/* Sistema CCB v2.1 — cadastro.php  ·  porta PÚBLICA do autocadastro (sem login)
   POST {"acao":"cadastro.dados"|"cadastro.enviar", ...} — usada pela tela #/cadastro/<código> */
define('KSAAS', 1);
define('KPUB', 1);
require __DIR__ . '/nucleo/roteador.php';
rotear(['cadastro' => 'cadastro']);

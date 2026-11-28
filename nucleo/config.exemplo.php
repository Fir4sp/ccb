<?php
/* =====================================================================
   Sistema CCB v2 — nucleo/config.exemplo.php
   MODELO do nucleo/config.php. O arquivo real fica SÓ no servidor
   (Hostinger) e nunca vai para o GitHub (.gitignore).
   Para instalar: copie como config.php e preencha os valores.
   ===================================================================== */
if (!defined('KSAAS') && !defined('KPLAT') && !defined('KPUB')) { http_response_code(403); exit; }

/* ---------- banco de dados (MySQL) ---------- */
define('DB_HOST',    'localhost');
define('DB_NOME',    'nome_do_banco');
define('DB_USUARIO', 'usuario_do_banco');
define('DB_SENHA',   'senha_do_banco');

/* ---------- pasta das fotos e documentos (fora do GitHub; ideal fora do public_html) ---------- */
define('ARQUIVOS_DIR', dirname(__DIR__) . '/arquivos');
// define('ARQUIVO_MAX_MB', 10);        // tamanho máximo de cada foto/arquivo (MB)
// define('MOSTRAR_ERROS', false);      // true só em teste: mostra o erro técnico na tela

/* ---------- endereço ---------- */
define('BASE_PATH', '/');                 // '/' quando o sistema fica na raiz do (sub)domínio

/* ---------- acesso do Claude por chave (v1.37.0, nucleo/base.php › ponte_usuario) ---------- */
// define('PONTE_CHAVE',   'texto aleatório com 32 ou mais caracteres');   // o mesmo cadastrado no ambiente do Claude
// define('PONTE_USUARIO', 'email@do.usuario');                           // e-mail (ou id) do usuário criado para o Claude

/* ---------- e-mail (nucleo/email.php) ---------- */
define('MAIL_DE',    'eneas@xclim.com.br');
define('MAIL_NOME',  'Sistema CCB');
define('MAIL_AVISO', 'eneas@xclim.com.br');  // recebe os pedidos de acesso

/* CCB v2 — importação ÚNICA dos dados da v1 (Configurações › Importar da v1). Ligue só na hora de importar e APAGUE depois.
   Basta dizer onde está a pasta do CCB antigo: o importador lê sozinho o config da v1 (nenhuma senha é copiada). */
// define('V1_PASTA', dirname(__DIR__, 2) . '/ccb');   // pasta do sistema antigo (vizinha desta), confira o nome no Gerenciador de arquivos

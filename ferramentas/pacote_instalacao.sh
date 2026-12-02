#!/bin/bash
# CCB v2 — monta o pacote de INSTALAÇÃO NOVA (endereço novo, banco novo).
# Uso: bash ferramentas/pacote_instalacao.sh <pasta de saída> [endereço, ex.: teste-ccb.xclim.com.br] [nova|troca]
#   nova  = endereço novo (LEIA-ME-instalacao.txt) · troca = no lugar da v1, guardando a pasta antiga (LEIA-ME-troca.txt)
# Gera: zip com 1-banco-de-dados/, 2-arquivos-do-site/, LEIA-ME.txt e SENHA-PROVISORIA.txt.
# A senha provisória é aleatória, sai só no pacote (nunca no GitHub) e precisa ser trocada no primeiro acesso.
set -e
cd "$(dirname "$0")/.."
SAIDA=${1:?informe a pasta de saída}; ENDERECO=${2:-teste-ccb.xclim.com.br}; MODO=${3:-nova}
VERSAO=$(grep -o 'const VERSAO = "[^"]*"' sw.js | cut -d'"' -f2)
P="$SAIDA/ccb-v$VERSAO-instalacao"; rm -rf "$P"; mkdir -p "$P/1-banco-de-dados" "$P/2-arquivos-do-site"
S="$P/2-arquivos-do-site"
# site: só o que roda no servidor (sem código-fonte do CNS, testes, banco, ferramentas, config real, arquivos, sessões)
cp .htaccess api.php index.html favicon.ico manifest.json sw.js "$S/"
cp -r app api nucleo "$S/"
rm -f "$S/nucleo/config.php"
mkdir -p "$S/arquivos" "$S/_ses"; printf 'Require all denied\n' > "$S/arquivos/.htaccess"; printf 'Require all denied\n' > "$S/_ses/.htaccess"
# banco: estrutura do SGClim + migrações do CCB, num arquivo só, na ordem
{ echo "-- CCB v$VERSAO — estrutura completa (sem dados). Importar UMA vez, num banco NOVO e vazio."; cat banco/estrutura.sql; for f in banco/ccb/0*.sql; do echo; echo "-- ===== $f ====="; cat "$f"; done; } > "$P/1-banco-de-dados/1_estrutura_completa.sql"
SENHA=$(php -r 'echo "Ccb-" . bin2hex(random_bytes(5)) . "-" . random_int(10,99);')
HASH=$(php -r 'echo password_hash($argv[1], PASSWORD_DEFAULT);' "$SENHA")
sed -e "s#__HASH_DA_SENHA_PROVISORIA__#$HASH#" -e "s#'admin@exemplo.com.br'#'instalacao@$ENDERECO'#" -e "s#'Administrador', 'instalacao#'Instalação (desativar depois)', 'instalacao#" \
    banco/ccb/criar_organizacao.sql > "$P/1-banco-de-dados/2_criar_organizacao.sql"
grep -q "__HASH" "$P/1-banco-de-dados/2_criar_organizacao.sql" && { echo "hash não aplicado"; exit 1; }
cat > "$P/SENHA-PROVISORIA.txt" <<TXT
Sistema CCB v$VERSAO — acesso provisório da instalação (NÃO enviar ao servidor, NÃO colar em chat)

Endereço: https://$ENDERECO
E-mail:   instalacao@$ENDERECO
Senha:    $SENHA

O sistema pede para trocar a senha no primeiro acesso.
Use este acesso só para importar os dados da v1. Depois entre com o seu usuário de sempre
(o da v1, mesma senha) e desative o usuário "Instalação" em Usuários.
TXT
if [ "$MODO" = troca ]; then cp ferramentas/LEIA-ME-troca.txt "$P/LEIA-ME.txt"; else cp ferramentas/LEIA-ME-instalacao.txt "$P/LEIA-ME.txt"; fi
sed -i "s#__ENDERECO__#$ENDERECO#g; s#__VERSAO__#$VERSAO#g" "$P/LEIA-ME.txt"
(cd "$SAIDA" && rm -f "ccb-v$VERSAO-instalacao.zip" && zip -qr "ccb-v$VERSAO-instalacao.zip" "ccb-v$VERSAO-instalacao")
echo "$SAIDA/ccb-v$VERSAO-instalacao.zip"

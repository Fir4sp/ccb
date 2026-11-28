#!/bin/bash
# Monta o banco de teste da v1 (ccb1_test) com a estrutura real da v1.10.0 (ramo claude/ccb-v1.10.0) e dados FICTÍCIOS.
set -e
cd "$(dirname "$0")/../.."
M="mysql --default-character-set=utf8mb4 -uccb -pccb"
$M -e "DROP DATABASE IF EXISTS ccb1_test; CREATE DATABASE ccb1_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
for f in $(git ls-tree --name-only claude/ccb-v1.10.0 backend/database/migrations/ | sort); do git show claude/ccb-v1.10.0:$f | $M ccb1_test; done
$M ccb1_test < testes/v1/dados_ficticios.sql
# foto fictícia de um produto (pasta de arquivos da v1)
mkdir -p /tmp/ccb1-arquivos/1/2026/11
php -r '$i=imagecreatetruecolor(120,120); imagefill($i,0,0,imagecolorallocate($i,30,120,200)); imagejpeg($i,"/tmp/ccb1-arquivos/1/2026/11/agua.jpg");'

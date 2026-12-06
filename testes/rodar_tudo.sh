#!/bin/bash
# CCB v2 — recria o banco de teste (ccb2_test), sobe o PHP embutido e roda os testes no navegador (Playwright).
# Precisa: MariaDB local com usuário ccb/ccb e nucleo/config.php de teste apontando para ccb2_test.
set -e
cd "$(dirname "$0")/.."
SAIDA=${1:-/tmp/ccb2-testes}; mkdir -p "$SAIDA"
M="mysql --default-character-set=utf8mb4 -uccb -pccb"
$M -e "DROP DATABASE IF EXISTS ccb2_test; CREATE DATABASE ccb2_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
$M ccb2_test < banco/estrutura.sql
for f in banco/ccb/0*.sql; do $M ccb2_test < "$f"; done
H=$(php -r 'echo password_hash("Senha1234", PASSWORD_DEFAULT);')
$M ccb2_test -e "
INSERT INTO tenants (id,nome,slug) VALUES (1,'CCB Setor Teste','teste');
INSERT INTO modulos (chave,nome,estagio) VALUES ('os','Ordens de serviço','geral'),('tarefas','Tarefas','geral');
INSERT INTO cns_produtos (tenant_id, nome, embalagem, unidade, categoria, ordem) VALUES (1,'Água sanitária','galão 5 L','galão','limpeza',1),(1,'Papel higiênico','fardo 64 rolos','fardo','banheiro',2);
INSERT INTO usuarios (id,tenant_id,nome,email,perfil,senha_hash,trocar_senha) VALUES
 (1,1,'Admin Teste','admin@t.test','admin','$H',0),(2,1,'Cora Coordenação','cora@t.test','coord','$H',0),(3,1,'Gil Gestão','gil@t.test','gestao','$H',0),
 (4,1,'Paulo Procurador','paulo@t.test','procurador','$H',0),(5,1,'Sara Segurança','sara@t.test','seguranca','$H',0),(6,1,'Téo Técnico','teo@t.test','tecnico','$H',0);
INSERT INTO usuario_perfis (tenant_id,usuario_id,perfil) VALUES (1,1,'admin'),(1,2,'coord'),(1,3,'gestao'),(1,4,'procurador'),(1,5,'seguranca'),(1,6,'tecnico');"
pkill -f "php -S 127.0.0.1:8300" 2>/dev/null || true
php -S 127.0.0.1:8300 -t . > "$SAIDA/servidor.log" 2>&1 &
PID=$!; trap 'kill $PID 2>/dev/null' EXIT; sleep 1
echo "== Fase 1: casas, chamados e aprovação"; node testes/fluxo_fase1.js "$SAIDA"
# CNS: mais um grupo, duas casas e as pessoas do CNS (a casa 1 e o Grupo 8.1 foram criados pelo teste da fase 1)
$M ccb2_test -e "
INSERT INTO grupos (id,tenant_id,nome) VALUES (2,1,'Grupo 8.2');
INSERT INTO clientes (id,tenant_id,numero,nome,codigo,grupo_id) VALUES (2,1,2,'Jardim das Palmas','CO-02',1),(3,1,3,'Vila Bela Vista','CO-03',2);
INSERT INTO usuarios (id,tenant_id,nome,email,perfil,senha_hash,trocar_senha,cliente_id) VALUES
 (7,1,'Cida Coordenação CNS','cida@t.test','coord_cns','$H',0,NULL),(8,1,'Olga Orientadora','olga@t.test','orientadora','$H',0,NULL),
 (9,1,'Rita da Casa Jardim Ingás','rita@t.test','cliente','$H',0,1),(10,1,'Célio Compras','celio@t.test','compras','$H',0,NULL),
 (11,1,'Lúcia da Vila Bela Vista','lucia@t.test','cliente','$H',0,3);
INSERT INTO usuario_perfis (tenant_id,usuario_id,perfil) VALUES (1,7,'coord_cns'),(1,8,'orientadora'),(1,10,'compras');
INSERT INTO usuario_grupos (tenant_id,usuario_id,perfil,grupo_id) VALUES (1,8,'orientadora',1);"
echo "== Fase 2: CNS Limpeza"; node testes/fluxo_fase2_cns.js "$SAIDA"
echo "== Fase 3: visitas do CNS como OS e Área da Casa de Oração"; node testes/fluxo_fase3.js "$SAIDA"
echo "== Coordenação limitada ao grupo"; node testes/fluxo_fase4_grupo.js "$SAIDA"
echo "== Importação da v1 (banco fictício)"; bash testes/v1/preparar.sh; node testes/fluxo_fase5_importar.js "$SAIDA"
echo "== v2.1: perfis, chamado, anexos, casas, usuários, autocadastro, Segurança do Trabalho e Secretaria"; node testes/fluxo_fase6_v21.js "$SAIDA"

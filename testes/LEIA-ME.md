# Testes do CCB v2 (navegador real, Playwright)

**Jeito rápido:** `bash testes/rodar_tudo.sh [pasta das imagens]` — recria o banco de teste `ccb2_test`, cria os usuários de teste,
sobe o PHP embutido e roda as baterias (fase 1: 28 verificações; fase 2 CNS Limpeza: 26; fase 3 visitas e Área da Casa: 44; fase 4 grupo: 16;
fase 5 importação da v1: 30 — precisa do ramo `claude/ccb-v1.10.0` no git local: `git fetch origin claude/ccb-v1.10.0:claude/ccb-v1.10.0`;
fase 6 v2.1: 85 — perfis novos, chamado, anexos, casas, usuários, autocadastro, Segurança do Trabalho e Secretaria).
Precisa de MariaDB local com usuário `ccb`/`ccb` e `nucleo/config.php` de teste apontando para `ccb2_test` e com `V1_PASTA` = `/tmp/ccb1-site` (esse arquivo nunca vai ao GitHub). A importação usa um banco fictício da v1 (`testes/v1/preparar.sh`).

Usuários de teste (senha fictícia `Senha1234`, só no banco local): admin@t.test (admin), cora@t.test (coord), gil@t.test (gestao),
paulo@t.test (procurador), sara@t.test (seguranca), teo@t.test (tecnico); CNS: cida@t.test (coord_cns), olga@t.test (orientadora do Grupo 8.1),
rita@t.test e lucia@t.test (casas), celio@t.test (compras).

Outros: `node testes/telas.js <pasta> http://127.0.0.1:8300 <email>` — abre todas as telas do menu e lista erros.

O CNS Limpeza vem da v1 sem mudança de regra: as telas ficam em `fontes/cns/` (TypeScript) e são montadas com
`bash fontes/cns/montar.sh` (gera `app/limpeza.js` e `app/limpeza.css`); as regras do servidor ficam em `nucleo/ccb1/`.

v2.1 (dez/2026): a fase 6 cria também mlocal@t.test (Manutenção local da casa 1), escrita@t.test, secman@t.test (Secretário da Manutenção),
secsetor@t.test (Secretaria do Setor) e, pelo autocadastro, zeca@t.test e ana@t.test. Prints em `<pasta>/v21-*.png`.

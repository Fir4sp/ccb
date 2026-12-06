-- Dados FICTÍCIOS da v1 para testar a importação (nenhum dado real). Senha de todos: SenhaV1abc (só teste), em Argon2id como a v1 grava.
SET NAMES utf8mb4;
INSERT INTO tenants (id, nome, slug) VALUES (1, 'CCB Setor Teste V1', 'teste-v1');
INSERT INTO perfis (codigo, nome, escopo) VALUES ('administrador','Administrador','tenant'),('casa_oracao','Casa de Oração','casa'),
 ('coordenacao_manutencao','Coordenação de Manutenção','grupo'),('gestao_manutencao','Gestão de Manutenção','tenant'),('equipe_manutencao','Equipe de Manutenção','tenant'),
 ('orientadora_cns','Orientadora CNS','grupo'),('coordenacao_cns','Coordenação CNS','tenant'),('compras','Compras','tenant'),('seguranca_trabalho','Segurança do Trabalho','tenant'),
 ('procurador','Procurador','tenant'),('engenharia','Engenharia','tenant');
INSERT INTO grupos (id, tenant_id, nome) VALUES (1, 1, 'Grupo 8.1'), (2, 1, 'Grupo 9.4');
INSERT INTO casas_oracao (id, tenant_id, grupo_id, codigo, nome, endereco, bairro, cidade, cep, responsaveis, ativo) VALUES
 (1, 1, 1, 'CO-01', 'Jardim Ingás', 'Rua A, 10', 'Jd. Ingás', 'Cidade Teste', '00000-000', 'Irmão Fulano', 1),
 (2, 1, 1, 'CO-77', 'Vila Nova Teste', 'Rua B, 20', NULL, 'Cidade Teste', NULL, NULL, 1),
 (3, 1, 2, 'CO-90', 'Recanto Teste', 'Rua C, 30', NULL, 'Cidade Teste', NULL, NULL, 0);
INSERT INTO usuarios (id, tenant_id, nome, email, senha_hash, trocar_senha, ativo) VALUES
 (1, 1, 'Admin V1', 'admin@t.test', '$argon2id$v=19$m=65536,t=4,p=1$L3loaEk4aUpFWGdvNzFWbw$WNbqq9OD3spcySreVtWXbMttBJvajgtka9UclVYuI1w', 0, 1),
 (2, 1, 'Mário Coordenação 9.4', 'mario.v1@t.test', '$argon2id$v=19$m=65536,t=4,p=1$L3loaEk4aUpFWGdvNzFWbw$WNbqq9OD3spcySreVtWXbMttBJvajgtka9UclVYuI1w', 0, 1),
 (3, 1, 'Nair Orientadora', 'nair.v1@t.test', '$argon2id$v=19$m=65536,t=4,p=1$L3loaEk4aUpFWGdvNzFWbw$WNbqq9OD3spcySreVtWXbMttBJvajgtka9UclVYuI1w', 0, 1),
 (4, 1, 'Ivo Casa', 'ivo.v1@t.test', '$argon2id$v=19$m=65536,t=4,p=1$L3loaEk4aUpFWGdvNzFWbw$WNbqq9OD3spcySreVtWXbMttBJvajgtka9UclVYuI1w', 0, 1),
 (5, 1, 'Edu Engenharia', 'edu.v1@t.test', '$argon2id$v=19$m=65536,t=4,p=1$L3loaEk4aUpFWGdvNzFWbw$WNbqq9OD3spcySreVtWXbMttBJvajgtka9UclVYuI1w', 1, 1),
 (6, 1, 'Bia Gestão e Casa', 'bia.v1@t.test', '$argon2id$v=19$m=65536,t=4,p=1$L3loaEk4aUpFWGdvNzFWbw$WNbqq9OD3spcySreVtWXbMttBJvajgtka9UclVYuI1w', 0, 1),
 (7, 1, 'Zé Inativo', 'ze.v1@t.test', '$argon2id$v=19$m=65536,t=4,p=1$L3loaEk4aUpFWGdvNzFWbw$WNbqq9OD3spcySreVtWXbMttBJvajgtka9UclVYuI1w', 0, 0);
INSERT INTO usuarios_perfis (tenant_id, usuario_id, perfil_id, grupo_id) VALUES
 (1, 1, (SELECT id FROM perfis WHERE codigo='administrador'), NULL),
 (1, 2, (SELECT id FROM perfis WHERE codigo='coordenacao_manutencao'), 2),
 (1, 3, (SELECT id FROM perfis WHERE codigo='orientadora_cns'), 1),
 (1, 4, (SELECT id FROM perfis WHERE codigo='casa_oracao'), NULL),
 (1, 5, (SELECT id FROM perfis WHERE codigo='engenharia'), NULL),
 (1, 6, (SELECT id FROM perfis WHERE codigo='gestao_manutencao'), NULL),
 (1, 6, (SELECT id FROM perfis WHERE codigo='casa_oracao'), NULL),
 (1, 7, (SELECT id FROM perfis WHERE codigo='equipe_manutencao'), NULL);
INSERT INTO usuarios_casas (tenant_id, usuario_id, casa_id, funcao) VALUES (1, 4, 2, 'limpeza'), (1, 4, 1, 'manutencao'), (1, 6, 1, 'outra');
INSERT INTO anexos (id, tenant_id, dono_tipo, dono_id, categoria, caminho, nome_original, mime, tamanho) VALUES (50, 1, 'cns_produto', 1, 'foto', '1/2026/11/agua.jpg', 'agua.jpg', 'image/jpeg', 1000),
 (51, 1, 'cns_produto', 2, 'foto', '1/2026/11/sumiu.jpg', 'sumiu.jpg', 'image/jpeg', 1000);
INSERT INTO cns_produtos (id, tenant_id, codigo, fornecedor, nome, familia, variacao, embalagem, unidade, categoria, foto_id, preco_ref, max_por_pedido, minimo_central, ativo, ordem) VALUES
 (1, 1, 'CCL-001', 'Lótus', 'Água sanitária', 'Água sanitária', '5 L', 'galão 5 L', 'galão', 'limpeza', 50, 12.90, 4, 10, 1, 1),
 (2, 1, 'CCL-002', 'Lótus', 'Detergente neutro', NULL, NULL, 'frasco 500 ml', 'frasco', 'cozinha', 51, 2.50, 12, NULL, 1, 2),
 (3, 1, 'CCL-003', NULL, 'Luva de borracha M', 'Luva de borracha', 'M', 'par', 'par', 'epi', NULL, 6.00, 2, NULL, 1, 3),
 (4, 1, 'CCL-004', NULL, 'Cera antiga', NULL, NULL, 'lata', 'lata', 'outros', NULL, NULL, NULL, NULL, 0, 4);
-- CCB v2.1: ministério e foto da casa (complemento das casas)
INSERT INTO casas_ministerio (tenant_id, casa_id, cargo, nome, telefone, ordem) VALUES (1, 2, 'Ancião', 'Irmão Fictício', '11 90000-0001', 1), (1, 2, 'Diácono', 'Irmão Teste', NULL, 2);
INSERT INTO anexos (id, tenant_id, dono_tipo, dono_id, categoria, caminho, nome_original, mime, tamanho, capa) VALUES (60, 1, 'casa', 2, 'foto_casa', '1/2026/11/agua.jpg', 'fachada.jpg', 'image/jpeg', 1000, 1);

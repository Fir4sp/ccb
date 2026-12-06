-- =====================================================================
-- Sistema CCB v2.1 — 005_lapidacao_v21.sql
-- Rodar UMA vez no banco do sistema (phpMyAdmin › SQL), depois do 004.
-- Só ACRESCENTA colunas e tabelas: nenhum dado existente é apagado ou alterado.
--   · Casas de Oração: ministério, dias de culto e foto
--   · Usuários: data de batismo
--   · Chamado: técnicos da Segurança do Trabalho designados
--   · Autocadastro (pedidos de acesso pelo link)
--   · Segurança do Trabalho: voluntários, certificados, pedidos e entregas de EPI
--   · Secretaria do Setor: publicações (eventos e reuniões) e documentos
-- =====================================================================

ALTER TABLE clientes
  ADD COLUMN IF NOT EXISTS ministerio TEXT NULL COMMENT 'JSON [{cargo,nome,telefone}]',
  ADD COLUMN IF NOT EXISTS cultos TEXT NULL COMMENT 'JSON [{dia,hora,tipo}]',
  ADD COLUMN IF NOT EXISTS foto_anexo_id BIGINT UNSIGNED NULL;

ALTER TABLE usuarios
  ADD COLUMN IF NOT EXISTS data_batismo DATE NULL;

CREATE TABLE IF NOT EXISTS chamado_seg_designados (
  tenant_id INT UNSIGNED NOT NULL,
  chamado_id BIGINT UNSIGNED NOT NULL,
  usuario_id BIGINT UNSIGNED NOT NULL,
  criado_por BIGINT UNSIGNED NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (tenant_id, chamado_id, usuario_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- autocadastro: o pedido fica aqui; sem conflito vira usuário na hora, com conflito espera o administrador
CREATE TABLE IF NOT EXISTS autocadastros (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id INT UNSIGNED NOT NULL,
  nome VARCHAR(150) NOT NULL,
  email VARCHAR(190) NOT NULL,
  telefone VARCHAR(30) NULL,
  perfil VARCHAR(20) NOT NULL,
  cliente_id BIGINT UNSIGNED NULL,
  grupo_id BIGINT UNSIGNED NULL,
  data_batismo DATE NULL,
  foto_anexo_id BIGINT UNSIGNED NULL,
  senha_hash VARCHAR(255) NOT NULL,
  status VARCHAR(12) NOT NULL DEFAULT 'pendente' COMMENT 'pendente | aprovado | recusado',
  conflitos TEXT NULL,
  usuario_id BIGINT UNSIGNED NULL,
  decidido_por BIGINT UNSIGNED NULL,
  decidido_em DATETIME NULL,
  motivo VARCHAR(500) NULL,
  ip VARCHAR(45) NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_autocad_status (tenant_id, status),
  KEY ix_autocad_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- Segurança do Trabalho ----------
-- voluntário da casa: com ou sem login (usuario_id)
CREATE TABLE IF NOT EXISTS voluntarios (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id INT UNSIGNED NOT NULL,
  cliente_id BIGINT UNSIGNED NOT NULL,
  nome VARCHAR(150) NOT NULL,
  telefone VARCHAR(30) NULL,
  funcao VARCHAR(80) NULL,
  documento VARCHAR(30) NULL,
  data_batismo DATE NULL,
  usuario_id BIGINT UNSIGNED NULL,
  ativo TINYINT(1) NOT NULL DEFAULT 1,
  obs TEXT NULL,
  criado_por BIGINT UNSIGNED NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  excluido_em DATETIME NULL,
  PRIMARY KEY (id),
  KEY ix_vol_casa (tenant_id, cliente_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- certificado de treinamento (NR 10, NR 35…) de um voluntário; token = link para enviar pelo WhatsApp
CREATE TABLE IF NOT EXISTS certificados (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id INT UNSIGNED NOT NULL,
  voluntario_id BIGINT UNSIGNED NOT NULL,
  treinamento VARCHAR(120) NOT NULL,
  carga_horaria VARCHAR(20) NULL,
  realizado_em DATE NULL,
  valido_ate DATE NULL,
  instrutor VARCHAR(150) NULL,
  conteudo TEXT NULL,
  arquivo_anexo_id BIGINT UNSIGNED NULL COMMENT 'certificado escaneado (PDF/foto), se houver',
  assinatura_anexo_id BIGINT UNSIGNED NULL,
  assinado_por BIGINT UNSIGNED NULL,
  assinado_nome VARCHAR(150) NULL,
  assinado_em DATETIME NULL,
  token CHAR(40) NULL,
  criado_por BIGINT UNSIGNED NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  excluido_em DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_cert_token (token),
  KEY ix_cert_vol (tenant_id, voluntario_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS epi_pedidos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id INT UNSIGNED NOT NULL,
  cliente_id BIGINT UNSIGNED NOT NULL,
  solicitante_id BIGINT UNSIGNED NULL,
  solicitante_nome VARCHAR(150) NULL,
  item VARCHAR(120) NOT NULL,
  tamanho VARCHAR(20) NULL,
  quantidade INT UNSIGNED NOT NULL DEFAULT 1,
  motivo VARCHAR(500) NULL,
  status VARCHAR(12) NOT NULL DEFAULT 'aberto' COMMENT 'aberto | atendido | cancelado',
  origem VARCHAR(20) NOT NULL DEFAULT 'seguranca',
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_epip_casa (tenant_id, cliente_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- entrega de EPI: base ÚNICA usada pela Segurança do Trabalho, Chamados e CNS Limpeza
CREATE TABLE IF NOT EXISTS epi_entregas (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id INT UNSIGNED NOT NULL,
  cliente_id BIGINT UNSIGNED NOT NULL,
  voluntario_id BIGINT UNSIGNED NULL,
  pessoa_nome VARCHAR(150) NOT NULL,
  item VARCHAR(120) NOT NULL,
  tamanho VARCHAR(20) NULL,
  quantidade INT UNSIGNED NOT NULL DEFAULT 1,
  ca VARCHAR(30) NULL,
  entregue_em DATE NOT NULL,
  assinatura_anexo_id BIGINT UNSIGNED NULL,
  pedido_id BIGINT UNSIGNED NULL,
  chamado_id BIGINT UNSIGNED NULL,
  origem VARCHAR(20) NOT NULL DEFAULT 'seguranca' COMMENT 'seguranca | chamados | limpeza',
  registrado_por BIGINT UNSIGNED NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  excluido_em DATETIME NULL,
  PRIMARY KEY (id),
  KEY ix_epie_casa (tenant_id, cliente_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- Secretaria do Setor ----------
CREATE TABLE IF NOT EXISTS sec_publicacoes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id INT UNSIGNED NOT NULL,
  tipo VARCHAR(12) NOT NULL DEFAULT 'evento' COMMENT 'evento | reuniao | aviso',
  titulo VARCHAR(200) NOT NULL,
  texto TEXT NULL,
  data_evento DATE NULL,
  hora VARCHAR(5) NULL,
  local_evento VARCHAR(200) NULL,
  destaque_ate DATE NULL,
  criado_por BIGINT UNSIGNED NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  excluido_em DATETIME NULL,
  PRIMARY KEY (id),
  KEY ix_secpub (tenant_id, data_evento)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sec_documentos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id INT UNSIGNED NOT NULL,
  titulo VARCHAR(200) NOT NULL,
  categoria VARCHAR(60) NULL,
  anexo_id BIGINT UNSIGNED NOT NULL,
  criado_por BIGINT UNSIGNED NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  excluido_em DATETIME NULL,
  PRIMARY KEY (id),
  KEY ix_secdoc (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

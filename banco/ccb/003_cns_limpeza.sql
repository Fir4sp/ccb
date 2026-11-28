SET NAMES utf8mb4;
-- CCB v2 — 003: CNS Limpeza (pedidos de material de limpeza, ciclos, consolidação, compras, entrega e estoques dos DMLs).
-- Tabelas IGUAIS às do Sistema CCB v1.10.0 (as regras vêm de lá sem mudança), sem as ligações com tabelas que no sistema
-- novo têm outro nome. Rodar UMA vez, depois do 002.

-- As Casas de Oração do sistema novo ficam na tabela "clientes"; as regras da v1 leem "casas_oracao".
CREATE OR REPLACE VIEW `casas_oracao` AS
  SELECT `id`, `tenant_id`, `grupo_id`, `nome`, IFNULL(`codigo`, '') AS `codigo`, IF(`excluido_em` IS NULL, 1, 0) AS `ativo`
    FROM `clientes`;

-- Grupos em que a pessoa é Orientadora CNS (a orientadora vê e analisa os pedidos das casas do grupo dela).
CREATE TABLE `usuario_grupos` (
  `tenant_id`  int(10) UNSIGNED NOT NULL,
  `usuario_id` bigint(20) UNSIGNED NOT NULL,
  `perfil`     varchar(20) NOT NULL,
  `grupo_id`   bigint(20) UNSIGNED NOT NULL,
  PRIMARY KEY (`usuario_id`, `perfil`, `grupo_id`),
  KEY `idx_ug_grupo` (`tenant_id`, `grupo_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE`locais_estoque` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL,
  `tipo` enum('central','local') NOT NULL,
  `casa_id` int(10) unsigned DEFAULT NULL,
  `nome` varchar(150) NOT NULL,
  `central_unico` int(10) unsigned GENERATED ALWAYS AS (if(`tipo` = 'central',`tenant_id`,NULL)) STORED,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_locais_tenant_id` (`tenant_id`,`id`),
  UNIQUE KEY `uq_locais_casa` (`casa_id`),
  UNIQUE KEY `uq_locais_um_central` (`central_unico`),
  KEY `fk_locais_casa` (`tenant_id`,`casa_id`),
  CONSTRAINT `ck_locais_tipo` CHECK (`tipo` = 'central' and `casa_id` is null or `tipo` = 'local' and `casa_id` is not null)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE`cns_produtos` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL,
  `codigo` varchar(30) DEFAULT NULL,
  `fornecedor` varchar(80) DEFAULT NULL,
  `nome` varchar(120) NOT NULL,
  `familia` varchar(120) DEFAULT NULL,
  `variacao` varchar(30) DEFAULT NULL,
  `embalagem` varchar(80) DEFAULT NULL,
  `unidade` varchar(20) NOT NULL DEFAULT 'unidade',
  `categoria` enum('limpeza','banheiro','cozinha','descartaveis','utensilios','epi','equipamentos','outros') NOT NULL DEFAULT 'limpeza',
  `foto_id` bigint(20) unsigned DEFAULT NULL,
  `preco_ref` decimal(10,2) DEFAULT NULL,
  `max_por_pedido` smallint(5) unsigned DEFAULT NULL,
  `minimo_central` smallint(5) unsigned DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `ordem` smallint(5) unsigned NOT NULL DEFAULT 0,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  `atualizado_em` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cnsprod_tenant_id` (`tenant_id`,`id`),
  UNIQUE KEY `uq_cnsprod_nome` (`tenant_id`,`nome`,`embalagem`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE`cns_ciclos` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL,
  `nome` varchar(80) NOT NULL,
  `referencia` char(7) DEFAULT NULL,
  `automatico` tinyint(1) NOT NULL DEFAULT 0,
  `prazo` date NOT NULL,
  `status` enum('aberto','fechado','comprado','distribuido') NOT NULL DEFAULT 'aberto',
  `observacao` text DEFAULT NULL,
  `criado_por` int(10) unsigned DEFAULT NULL,
  `fechado_em` datetime DEFAULT NULL,
  `liberado_compras_em` datetime DEFAULT NULL,
  `comprado_em` datetime DEFAULT NULL,
  `valor_compra` decimal(12,2) DEFAULT NULL,
  `estoque_recebido_em` datetime DEFAULT NULL,
  `distribuido_em` datetime DEFAULT NULL,
  `aberto_unico` int(10) unsigned GENERATED ALWAYS AS (if(`status` = 'aberto',`tenant_id`,NULL)) STORED,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cnsciclo_tenant_id` (`tenant_id`,`id`),
  UNIQUE KEY `uq_cnsciclo_um_aberto` (`aberto_unico`),
  UNIQUE KEY `uq_cnsciclo_referencia` (`tenant_id`,`referencia`),
  KEY `ix_cnsciclo` (`tenant_id`,`criado_em`),
  KEY `fk_cnsciclo_criou` (`tenant_id`,`criado_por`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE`cns_pedidos` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL,
  `ciclo_id` int(10) unsigned NOT NULL,
  `casa_id` int(10) unsigned NOT NULL,
  `status` enum('rascunho','enviado','devolvido','conferido','aprovado','entregue','cancelado') NOT NULL DEFAULT 'rascunho',
  `observacao` varchar(1000) DEFAULT NULL,
  `criado_por` int(10) unsigned NOT NULL,
  `enviado_por` int(10) unsigned DEFAULT NULL,
  `enviado_em` datetime DEFAULT NULL,
  `conferido_por` int(10) unsigned DEFAULT NULL,
  `conferido_em` datetime DEFAULT NULL,
  `analisado_por` int(10) unsigned DEFAULT NULL,
  `analisado_em` datetime DEFAULT NULL,
  `motivo` varchar(1000) DEFAULT NULL,
  `recebido_por` int(10) unsigned DEFAULT NULL,
  `recebido_em` datetime DEFAULT NULL,
  `recebimento_obs` varchar(1000) DEFAULT NULL,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  `atualizado_em` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cnsped_tenant_id` (`tenant_id`,`id`),
  UNIQUE KEY `uq_cnsped_ciclo_casa` (`ciclo_id`,`casa_id`),
  KEY `ix_cnsped_status` (`tenant_id`,`ciclo_id`,`status`),
  KEY `fk_cnsped_casa` (`tenant_id`,`casa_id`),
  KEY `fk_cnsped_criou` (`tenant_id`,`criado_por`),
  KEY `fk_cnsped_enviou` (`tenant_id`,`enviado_por`),
  KEY `fk_cnsped_conferiu` (`tenant_id`,`conferido_por`),
  KEY `fk_cnsped_recebeu` (`tenant_id`,`recebido_por`),
  KEY `fk_cnsped_analisou` (`tenant_id`,`analisado_por`),
  CONSTRAINT `fk_cnsped_ciclo` FOREIGN KEY (`tenant_id`, `ciclo_id`) REFERENCES `cns_ciclos` (`tenant_id`, `id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE`cns_pedidos_itens` (
  `tenant_id` int(10) unsigned NOT NULL,
  `pedido_id` int(10) unsigned NOT NULL,
  `produto_id` int(10) unsigned NOT NULL,
  `quantidade` smallint(5) unsigned NOT NULL,
  `quantidade_aprovada` smallint(5) unsigned DEFAULT NULL,
  `preco_unit` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`pedido_id`,`produto_id`),
  KEY `ix_cnsitem_produto` (`tenant_id`,`produto_id`),
  KEY `fk_cnsitem_pedido` (`tenant_id`,`pedido_id`),
  CONSTRAINT `fk_cnsitem_pedido` FOREIGN KEY (`tenant_id`, `pedido_id`) REFERENCES `cns_pedidos` (`tenant_id`, `id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cnsitem_produto` FOREIGN KEY (`tenant_id`, `produto_id`) REFERENCES `cns_produtos` (`tenant_id`, `id`),
  CONSTRAINT `ck_cnsitem_qtd` CHECK (`quantidade` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE`cns_eventos` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL,
  `ciclo_id` int(10) unsigned NOT NULL,
  `pedido_id` int(10) unsigned DEFAULT NULL,
  `usuario_id` int(10) unsigned DEFAULT NULL,
  `tipo` varchar(30) NOT NULL,
  `texto` text DEFAULT NULL,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `ix_cnsev_pedido` (`tenant_id`,`pedido_id`,`id`),
  KEY `ix_cnsev_ciclo` (`tenant_id`,`ciclo_id`,`id`),
  KEY `fk_cnsev_usuario` (`tenant_id`,`usuario_id`),
  CONSTRAINT `fk_cnsev_ciclo` FOREIGN KEY (`tenant_id`, `ciclo_id`) REFERENCES `cns_ciclos` (`tenant_id`, `id`),
  CONSTRAINT `fk_cnsev_pedido` FOREIGN KEY (`tenant_id`, `pedido_id`) REFERENCES `cns_pedidos` (`tenant_id`, `id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE`cns_ciclos_compra` (
  `tenant_id` int(10) unsigned NOT NULL,
  `ciclo_id` int(10) unsigned NOT NULL,
  `produto_id` int(10) unsigned NOT NULL,
  `quantidade` int(10) unsigned NOT NULL,
  `preco_unit` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`ciclo_id`,`produto_id`),
  KEY `ix_cnscompra_produto` (`tenant_id`,`produto_id`),
  KEY `fk_cnscompra_ciclo` (`tenant_id`,`ciclo_id`),
  CONSTRAINT `fk_cnscompra_ciclo` FOREIGN KEY (`tenant_id`, `ciclo_id`) REFERENCES `cns_ciclos` (`tenant_id`, `id`),
  CONSTRAINT `fk_cnscompra_produto` FOREIGN KEY (`tenant_id`, `produto_id`) REFERENCES `cns_produtos` (`tenant_id`, `id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE`estoque_saldos` (
  `tenant_id` int(10) unsigned NOT NULL,
  `local_id` int(10) unsigned NOT NULL,
  `produto_id` int(10) unsigned NOT NULL,
  `quantidade` int(11) NOT NULL DEFAULT 0,
  `contado_em` datetime DEFAULT NULL,
  `atualizado_em` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`local_id`,`produto_id`),
  KEY `ix_saldo_produto` (`tenant_id`,`produto_id`),
  KEY `fk_saldo_local` (`tenant_id`,`local_id`),
  CONSTRAINT `fk_saldo_local` FOREIGN KEY (`tenant_id`, `local_id`) REFERENCES `locais_estoque` (`tenant_id`, `id`),
  CONSTRAINT `fk_saldo_produto` FOREIGN KEY (`tenant_id`, `produto_id`) REFERENCES `cns_produtos` (`tenant_id`, `id`),
  CONSTRAINT `ck_saldo_positivo` CHECK (`quantidade` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE`estoque_inventarios` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL,
  `local_id` int(10) unsigned NOT NULL,
  `usuario_id` int(10) unsigned NOT NULL,
  `observacao` varchar(1000) DEFAULT NULL,
  `diferencas` smallint(5) unsigned NOT NULL DEFAULT 0,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_inv_tenant_id` (`tenant_id`,`id`),
  KEY `ix_inv_local` (`tenant_id`,`local_id`,`criado_em`),
  KEY `fk_inv_usuario` (`tenant_id`,`usuario_id`),
  CONSTRAINT `fk_inv_local` FOREIGN KEY (`tenant_id`, `local_id`) REFERENCES `locais_estoque` (`tenant_id`, `id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE`estoque_movimentos` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL,
  `local_id` int(10) unsigned NOT NULL,
  `produto_id` int(10) unsigned NOT NULL,
  `tipo` enum('entrada','saida','inventario') NOT NULL,
  `origem` enum('compra','distribuicao','inventario','manual','envio') NOT NULL,
  `quantidade` int(11) NOT NULL,
  `saldo_apos` int(11) NOT NULL,
  `ciclo_id` int(10) unsigned DEFAULT NULL,
  `inventario_id` int(10) unsigned DEFAULT NULL,
  `outro_local_id` int(10) unsigned DEFAULT NULL,
  `motivo` varchar(300) DEFAULT NULL,
  `usuario_id` int(10) unsigned NOT NULL,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `ix_mov_local` (`tenant_id`,`local_id`,`id`),
  KEY `ix_mov_produto` (`tenant_id`,`produto_id`,`criado_em`),
  KEY `fk_mov_ciclo` (`tenant_id`,`ciclo_id`),
  KEY `fk_mov_inv` (`tenant_id`,`inventario_id`),
  KEY `fk_mov_usuario` (`tenant_id`,`usuario_id`),
  CONSTRAINT `fk_mov_ciclo` FOREIGN KEY (`tenant_id`, `ciclo_id`) REFERENCES `cns_ciclos` (`tenant_id`, `id`),
  CONSTRAINT `fk_mov_inv` FOREIGN KEY (`tenant_id`, `inventario_id`) REFERENCES `estoque_inventarios` (`tenant_id`, `id`),
  CONSTRAINT `fk_mov_local` FOREIGN KEY (`tenant_id`, `local_id`) REFERENCES `locais_estoque` (`tenant_id`, `id`),
  CONSTRAINT `fk_mov_produto` FOREIGN KEY (`tenant_id`, `produto_id`) REFERENCES `cns_produtos` (`tenant_id`, `id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE`configuracoes_tenant` (
  `tenant_id` int(10) unsigned NOT NULL,
  `chave` varchar(80) NOT NULL,
  `valor` varchar(500) NOT NULL,
  `atualizado_em` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`tenant_id`,`chave`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Catálogo inicial (a Coordenação CNS ajusta em Limpeza › Catálogo; o catálogo da v1 é importado na instalação)
INSERT INTO cns_produtos (tenant_id, nome, embalagem, unidade, categoria, ordem)
SELECT t.id, p.nome, p.emb, p.un, p.cat, p.ordem FROM tenants t JOIN (
  SELECT 'Água sanitária' nome, 'galão 5 L' emb, 'galão' un, 'limpeza' cat, 1 ordem UNION ALL SELECT 'Desinfetante', 'galão 5 L', 'galão', 'limpeza', 2
  UNION ALL SELECT 'Detergente', 'frasco 500 ml', 'frasco', 'cozinha', 3 UNION ALL SELECT 'Papel higiênico', 'fardo 64 rolos', 'fardo', 'banheiro', 4
  UNION ALL SELECT 'Saco de lixo 100 L', 'pacote 100 un.', 'pacote', 'descartaveis', 5) p
WHERE NOT EXISTS (SELECT 1 FROM cns_produtos x WHERE x.tenant_id = t.id);

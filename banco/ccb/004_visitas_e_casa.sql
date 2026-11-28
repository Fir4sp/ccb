SET NAMES utf8mb4;
-- CCB v2 fase 3: a visita do CNS Limpeza é uma OS do tipo "visita" (sem chamado), feita pela orientadora ou pela Coordenação CNS.
ALTER TABLE ordens_servico MODIFY tipo ENUM('avulsa','contrato','visita') NOT NULL DEFAULT 'avulsa';

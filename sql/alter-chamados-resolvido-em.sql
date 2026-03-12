-- Adiciona coluna resolvido_em para calcular tempo até o fechamento
ALTER TABLE gov_ai.chamados ADD COLUMN IF NOT EXISTS resolvido_em timestamptz;

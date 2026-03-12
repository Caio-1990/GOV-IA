-- RLS para consentimentos_lgpd (schema gov_ai)
-- Permite ao usuário inserir consentimento para si mesmo e ler seus próprios registros.
-- Execute no Supabase SQL Editor após verificar se a tabela existe em gov_ai.

-- Se a tabela estiver no schema gov_ai:
ALTER TABLE IF EXISTS gov_ai.consentimentos_lgpd ENABLE ROW LEVEL SECURITY;

-- SELECT: usuário só vê os próprios consentimentos
DROP POLICY IF EXISTS "consentimentos_select_owner" ON gov_ai.consentimentos_lgpd;
CREATE POLICY "consentimentos_select_owner" ON gov_ai.consentimentos_lgpd
  FOR SELECT
  USING (user_id = auth.uid());

-- INSERT: usuário só pode inserir consentimento para si mesmo
DROP POLICY IF EXISTS "consentimentos_insert_owner" ON gov_ai.consentimentos_lgpd;
CREATE POLICY "consentimentos_insert_owner" ON gov_ai.consentimentos_lgpd
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Tabela chamados (Suporte) - Gov IA
-- Execute no Supabase SQL Editor após garantir que o schema gov_ai existe.

CREATE TABLE IF NOT EXISTS gov_ai.chamados (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  assunto text NOT NULL,
  descricao text NOT NULL,
  prioridade text DEFAULT 'media' CHECK (prioridade IN ('baixa', 'media', 'alta')),
  status text DEFAULT 'Aberto' CHECK (status IN ('Aberto', 'Em atendimento', 'Resolvido')),
  created_at timestamptz DEFAULT now(),
  resolvido_em timestamptz
);

CREATE INDEX IF NOT EXISTS idx_chamados_user_id ON gov_ai.chamados(user_id);
CREATE INDEX IF NOT EXISTS idx_chamados_created_at ON gov_ai.chamados(created_at DESC);

-- RLS
ALTER TABLE gov_ai.chamados ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "chamados_select_owner_or_admin" ON gov_ai.chamados;
CREATE POLICY "chamados_select_owner_or_admin" ON gov_ai.chamados
  FOR SELECT
  USING (
    user_id = auth.uid()
    OR gov_ai.is_admin()
  );

DROP POLICY IF EXISTS "chamados_insert_owner" ON gov_ai.chamados;
CREATE POLICY "chamados_insert_owner" ON gov_ai.chamados
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "chamados_update_admin" ON gov_ai.chamados;
CREATE POLICY "chamados_update_admin" ON gov_ai.chamados
  FOR UPDATE
  USING (gov_ai.is_admin())
  WITH CHECK (gov_ai.is_admin());

DROP POLICY IF EXISTS "chamados_delete_admin" ON gov_ai.chamados;
CREATE POLICY "chamados_delete_admin" ON gov_ai.chamados
  FOR DELETE
  USING (gov_ai.is_admin());

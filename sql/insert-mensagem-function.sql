-- Insert helper: inserts a row into gov_ai.mensagens only if the calling user owns the conversa.
-- Use in Supabase SQL editor. Review before applying in production.

BEGIN;

CREATE OR REPLACE FUNCTION gov_ai.insert_mensagem(
  p_conversa_id uuid,
  p_role text,
  p_conteudo text
)
RETURNS TABLE (
  id uuid,
  conversa_id uuid,
  role text,
  conteudo text,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = gov_ai, public
AS $$
DECLARE
  owner_id uuid;
  inserted_row gov_ai.mensagens%ROWTYPE;
BEGIN
  -- Ensure conversa exists and belongs to the authenticated user
  SELECT user_id INTO owner_id FROM gov_ai.conversas WHERE id = p_conversa_id;
  IF owner_id IS NULL THEN
    RAISE EXCEPTION 'Conversa não encontrada' USING ERRCODE = 'P0002';
  END IF;

  IF owner_id <> auth.uid()::uuid THEN
    RAISE EXCEPTION 'Não autorizado' USING ERRCODE = 'P0001';
  END IF;

  -- Insert the message
  INSERT INTO gov_ai.mensagens (conversa_id, role, conteudo)
  VALUES (p_conversa_id, p_role, p_conteudo)
  RETURNING * INTO inserted_row;

  RETURN QUERY SELECT inserted_row.id, inserted_row.conversa_id, inserted_row.role, inserted_row.conteudo, inserted_row.created_at;
END;
$$;

-- Allow authenticated users to execute the RPC (they'll only be able to insert messages for their own conversations)
GRANT EXECUTE ON FUNCTION gov_ai.insert_mensagem(uuid, text, text) TO authenticated;

COMMIT;

-- Usage (client):
-- const { data, error } = await supabase.rpc('insert_mensagem', { p_conversa_id: '<uuid>', p_role: 'user', p_conteudo: 'mensagem' });
-- The function will return the inserted row (id, conversa_id, role, conteudo, created_at).
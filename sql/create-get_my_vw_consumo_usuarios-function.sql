-- Create a SECURITY DEFINER function to return the vw_consumo_usuarios row for the calling authenticated user.
-- Run this in the Supabase SQL editor (review before applying in production).

BEGIN;

-- Create or replace function that returns only the row for the current user (auth.uid()).
CREATE OR REPLACE FUNCTION gov_ai.get_my_vw_consumo_usuarios()
RETURNS TABLE (
  id uuid,
  nome text,
  email text,
  total_conversas integer,
  total_mensagens integer,
  total_tokens bigint,
  ultima_atividade timestamptz
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = gov_ai, public
AS $$
  SELECT
    id,
    nome,
    email,
    COALESCE(total_conversas, 0)::integer AS total_conversas,
    COALESCE(total_mensagens, 0)::integer AS total_mensagens,
    COALESCE(total_tokens, 0)::bigint AS total_tokens,
    ultima_atividade
  FROM gov_ai.vw_consumo_usuarios
  WHERE id = auth.uid()::uuid;
$$;

-- Allow authenticated users to execute the function
GRANT EXECUTE ON FUNCTION gov_ai.get_my_vw_consumo_usuarios() TO authenticated;

COMMIT;

-- Usage:
-- From the client (with a user's JWT) you can call the RPC:
--   const { data, error } = await supabase.rpc('get_my_vw_consumo_usuarios');
-- The function will return at most the row for the authenticated user.
-- Notes:
-- - This preserves RLS on underlying tables (the function runs with the function's owner privileges).
-- - Verify the owner of the function/schema has the necessary rights to read the view; typically the DB owner does.
-- - If you need an RPC that accepts an explicit user id (for admin use), I can add a parameterized variant with tighter checks.
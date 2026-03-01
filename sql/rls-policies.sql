-- RLS policies for Gov IA project
-- Apply in Supabase SQL editor. Review before running in production.
BEGIN;

-- 1) perfis: owner-only access (each user can manage their own profile)
ALTER TABLE IF EXISTS public.perfis ENABLE ROW LEVEL SECURITY;

-- Allow owners to SELECT/INSERT/UPDATE/DELETE their own profile
CREATE POLICY IF NOT EXISTS "perfis_owner_all" ON public.perfis
  FOR ALL
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 2) conversas: only owner (user_id) or admins can read/update/delete; inserts only by owner
ALTER TABLE IF EXISTS public.conversas ENABLE ROW LEVEL SECURITY;

-- SELECT: owner OR admin (admin = perfil = 'admin' in perfis for the current auth.uid())
CREATE POLICY IF NOT EXISTS "conversas_select_owner_or_admin" ON public.conversas
  FOR SELECT
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.perfis p WHERE p.id = auth.uid() AND p.perfil = 'admin'
    )
  );

-- INSERT: allow user to create conversations where they are the owner
CREATE POLICY IF NOT EXISTS "conversas_insert_owner" ON public.conversas
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- UPDATE: allow owner or admin
CREATE POLICY IF NOT EXISTS "conversas_update_owner_or_admin" ON public.conversas
  FOR UPDATE
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.perfis p WHERE p.id = auth.uid() AND p.perfil = 'admin'
    )
  )
  WITH CHECK (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.perfis p WHERE p.id = auth.uid() AND p.perfil = 'admin'
    )
  );

-- DELETE: allow owner or admin
CREATE POLICY IF NOT EXISTS "conversas_delete_owner_or_admin" ON public.conversas
  FOR DELETE
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.perfis p WHERE p.id = auth.uid() AND p.perfil = 'admin'
    )
  );

-- 3) mensagens: read/write only for conversation owner or admin
ALTER TABLE IF EXISTS public.mensagens ENABLE ROW LEVEL SECURITY;

-- SELECT: allow if the message belongs to a conversation owned by the current user OR admin
CREATE POLICY IF NOT EXISTS "mensagens_select_owner_or_admin" ON public.mensagens
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversas c WHERE c.id = public.mensagens.conversa_id AND c.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.perfis p WHERE p.id = auth.uid() AND p.perfil = 'admin'
    )
  );

-- INSERT: allow user to insert messages in conversations they own (role = 'user') OR admin
-- Note: service-side inserts (by n8n using service_role) bypass RLS, which is desired for trusted services.
CREATE POLICY IF NOT EXISTS "mensagens_insert_owner" ON public.mensagens
  FOR INSERT
  WITH CHECK (
    ( "role" = 'user' AND EXISTS (
        SELECT 1 FROM public.conversas c WHERE c.id = conversa_id AND c.user_id = auth.uid()
      )
    )
    OR EXISTS (
      SELECT 1 FROM public.perfis p WHERE p.id = auth.uid() AND p.perfil = 'admin'
    )
  );

-- UPDATE: allow owner of the conversation or admin (prevents arbitrary edits by other users)
CREATE POLICY IF NOT_EXISTS "mensagens_update_owner_or_admin" ON public.mensagens
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.conversas c WHERE c.id = public.mensagens.conversa_id AND c.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.perfis p WHERE p.id = auth.uid() AND p.perfil = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.conversas c WHERE c.id = public.mensagens.conversa_id AND c.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.perfis p WHERE p.id = auth.uid() AND p.perfil = 'admin'
    )
  );

-- DELETE: allow owner of the conversation or admin
CREATE POLICY IF NOT EXISTS "mensagens_delete_owner_or_admin" ON public.mensagens
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.conversas c WHERE c.id = public.mensagens.conversa_id AND c.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.perfis p WHERE p.id = auth.uid() AND p.perfil = 'admin'
    )
  );

-- 4) logs_auditoria: inserts allowed only when new.user_id == auth.uid()
-- Selects should be limited to admins (so regular users cannot read global audit logs)
ALTER TABLE IF EXISTS public.logs_auditoria ENABLE ROW LEVEL SECURITY;

-- INSERT: only allow a user to insert audit rows for themselves (service_role will bypass this for trusted services)
CREATE POLICY IF NOT EXISTS "logs_insert_owner" ON public.logs_auditoria
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- SELECT: only admin (admins should review audit logs)
CREATE POLICY IF NOT EXISTS "logs_select_admin_only" ON public.logs_auditoria
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.perfis p WHERE p.id = auth.uid() AND p.perfil = 'admin'
    )
  );

-- UPDATE/DELETE: generally disallowed for non-admins; allow only admin
CREATE POLICY IF NOT EXISTS "logs_update_admin_only" ON public.logs_auditoria
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.perfis p WHERE p.id = auth.uid() AND p.perfil = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.perfis p WHERE p.id = auth.uid() AND p.perfil = 'admin'
    )
  );

CREATE POLICY IF NOT_EXISTS "logs_delete_admin_only" ON public.logs_auditoria
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.perfis p WHERE p.id = auth.uid() AND p.perfil = 'admin'
    )
  );

COMMIT;

-- Notes:
-- 1) Service-side integrations (n8n) should use the Supabase service_role key to perform trusted operations (e.g., writes with richer details),
--    because service_role bypasses RLS. Keep that key only in n8n environment variables and never in client code.
-- 2) Adjust policy expressions above if your actual table/column names differ slightly. These policies assume:
--    - perfis.id = uuid of the user
--    - conversas.user_id = uuid owner of conversation
--    - mensagens.conversa_id = foreign key to conversas.id
--    - logs_auditoria.user_id = uuid of user who initiated the action
-- 3) Before applying in production, test these policies on a staging project and with representative JWT tokens for regular users and admins.
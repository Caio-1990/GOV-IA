-- RLS policies for Gov IA (schema gov_ai)
-- Aplicar no Supabase SQL Editor. Revisar antes de executar em produção.
-- Todas as tabelas estão no schema gov_ai.
--
-- IMPORTANTE: Função is_admin() evita recursão nas políticas (perfis não pode
-- consultar perfis dentro da própria política).

BEGIN;

-- Função auxiliar: retorna true se o usuário atual é admin (bypassa RLS para evitar recursão)
CREATE OR REPLACE FUNCTION gov_ai.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = gov_ai
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM gov_ai.perfis
    WHERE id = auth.uid()::uuid AND perfil = 'admin'
  );
$$;

GRANT EXECUTE ON FUNCTION gov_ai.is_admin() TO authenticated;

-- 1) perfis: dono acessa o próprio; admin gerencia todos (cadastro, listagem, edição)
ALTER TABLE gov_ai.perfis ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "perfis_select_owner_or_admin" ON gov_ai.perfis;
CREATE POLICY "perfis_select_owner_or_admin" ON gov_ai.perfis
  FOR SELECT
  USING (
    auth.uid() = id
    OR gov_ai.is_admin()
  );

DROP POLICY IF EXISTS "perfis_insert_owner_or_admin" ON gov_ai.perfis;
CREATE POLICY "perfis_insert_owner_or_admin" ON gov_ai.perfis
  FOR INSERT
  WITH CHECK (
    auth.uid() = id
    OR gov_ai.is_admin()
  );

DROP POLICY IF EXISTS "perfis_update_owner_or_admin" ON gov_ai.perfis;
CREATE POLICY "perfis_update_owner_or_admin" ON gov_ai.perfis
  FOR UPDATE
  USING (
    auth.uid() = id
    OR gov_ai.is_admin()
  )
  WITH CHECK (
    auth.uid() = id
    OR gov_ai.is_admin()
  );

DROP POLICY IF EXISTS "perfis_delete_admin" ON gov_ai.perfis;
CREATE POLICY "perfis_delete_admin" ON gov_ai.perfis
  FOR DELETE
  USING (gov_ai.is_admin());

-- 2) conversas: dono ou admin
ALTER TABLE gov_ai.conversas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "conversas_select_owner_or_admin" ON gov_ai.conversas;
CREATE POLICY "conversas_select_owner_or_admin" ON gov_ai.conversas
  FOR SELECT
  USING (
    user_id = auth.uid()
    OR gov_ai.is_admin()
  );

DROP POLICY IF EXISTS "conversas_insert_owner" ON gov_ai.conversas;
CREATE POLICY "conversas_insert_owner" ON gov_ai.conversas
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "conversas_update_owner_or_admin" ON gov_ai.conversas;
CREATE POLICY "conversas_update_owner_or_admin" ON gov_ai.conversas
  FOR UPDATE
  USING (
    user_id = auth.uid()
    OR gov_ai.is_admin()
  )
  WITH CHECK (
    user_id = auth.uid()
    OR gov_ai.is_admin()
  );

DROP POLICY IF EXISTS "conversas_delete_owner_or_admin" ON gov_ai.conversas;
CREATE POLICY "conversas_delete_owner_or_admin" ON gov_ai.conversas
  FOR DELETE
  USING (
    user_id = auth.uid()
    OR gov_ai.is_admin()
  );

-- 3) mensagens: dono da conversa ou admin
ALTER TABLE gov_ai.mensagens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "mensagens_select_owner_or_admin" ON gov_ai.mensagens;
CREATE POLICY "mensagens_select_owner_or_admin" ON gov_ai.mensagens
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM gov_ai.conversas c
      WHERE c.id = gov_ai.mensagens.conversa_id AND c.user_id = auth.uid()
    )
    OR gov_ai.is_admin()
  );

DROP POLICY IF EXISTS "mensagens_insert_owner" ON gov_ai.mensagens;
CREATE POLICY "mensagens_insert_owner" ON gov_ai.mensagens
  FOR INSERT
  WITH CHECK (
    (
      "role" = 'user'
      AND EXISTS (
        SELECT 1 FROM gov_ai.conversas c
        WHERE c.id = conversa_id AND c.user_id = auth.uid()
      )
    )
    OR gov_ai.is_admin()
  );

DROP POLICY IF EXISTS "mensagens_update_owner_or_admin" ON gov_ai.mensagens;
CREATE POLICY "mensagens_update_owner_or_admin" ON gov_ai.mensagens
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM gov_ai.conversas c
      WHERE c.id = gov_ai.mensagens.conversa_id AND c.user_id = auth.uid()
    )
    OR gov_ai.is_admin()
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM gov_ai.conversas c
      WHERE c.id = gov_ai.mensagens.conversa_id AND c.user_id = auth.uid()
    )
    OR gov_ai.is_admin()
  );

DROP POLICY IF EXISTS "mensagens_delete_owner_or_admin" ON gov_ai.mensagens;
CREATE POLICY "mensagens_delete_owner_or_admin" ON gov_ai.mensagens
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM gov_ai.conversas c
      WHERE c.id = gov_ai.mensagens.conversa_id AND c.user_id = auth.uid()
    )
    OR gov_ai.is_admin()
  );

-- 4) logs_auditoria: INSERT só para si; SELECT: usuário vê seus próprios logs, admin vê todos (LGPD Art. 18)
ALTER TABLE gov_ai.logs_auditoria ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "logs_insert_owner" ON gov_ai.logs_auditoria;
CREATE POLICY "logs_insert_owner" ON gov_ai.logs_auditoria
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "logs_select_owner_or_admin" ON gov_ai.logs_auditoria;
CREATE POLICY "logs_select_owner_or_admin" ON gov_ai.logs_auditoria
  FOR SELECT
  USING (
    user_id = auth.uid()
    OR gov_ai.is_admin()
  );

DROP POLICY IF EXISTS "logs_update_admin_only" ON gov_ai.logs_auditoria;
CREATE POLICY "logs_update_admin_only" ON gov_ai.logs_auditoria
  FOR UPDATE
  USING (gov_ai.is_admin())
  WITH CHECK (gov_ai.is_admin());

DROP POLICY IF EXISTS "logs_delete_admin_only" ON gov_ai.logs_auditoria;
CREATE POLICY "logs_delete_admin_only" ON gov_ai.logs_auditoria
  FOR DELETE
  USING (gov_ai.is_admin());

-- 5) assistentes: leitura para autenticados; escrita apenas admin
ALTER TABLE gov_ai.assistentes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "assistentes_select_authenticated" ON gov_ai.assistentes;
CREATE POLICY "assistentes_select_authenticated" ON gov_ai.assistentes
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "assistentes_insert_admin" ON gov_ai.assistentes;
CREATE POLICY "assistentes_insert_admin" ON gov_ai.assistentes
  FOR INSERT
  WITH CHECK (gov_ai.is_admin());

DROP POLICY IF EXISTS "assistentes_update_admin" ON gov_ai.assistentes;
CREATE POLICY "assistentes_update_admin" ON gov_ai.assistentes
  FOR UPDATE
  USING (gov_ai.is_admin())
  WITH CHECK (gov_ai.is_admin());

DROP POLICY IF EXISTS "assistentes_delete_admin" ON gov_ai.assistentes;
CREATE POLICY "assistentes_delete_admin" ON gov_ai.assistentes
  FOR DELETE
  USING (gov_ai.is_admin());

-- 6) permissoes_assistentes: usuário vê as próprias; admin gerencia
ALTER TABLE gov_ai.permissoes_assistentes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "permissoes_select_owner_or_admin" ON gov_ai.permissoes_assistentes;
CREATE POLICY "permissoes_select_owner_or_admin" ON gov_ai.permissoes_assistentes
  FOR SELECT
  USING (
    user_id = auth.uid()
    OR gov_ai.is_admin()
  );

DROP POLICY IF EXISTS "permissoes_insert_admin" ON gov_ai.permissoes_assistentes;
CREATE POLICY "permissoes_insert_admin" ON gov_ai.permissoes_assistentes
  FOR INSERT
  WITH CHECK (gov_ai.is_admin());

DROP POLICY IF EXISTS "permissoes_update_admin" ON gov_ai.permissoes_assistentes;
CREATE POLICY "permissoes_update_admin" ON gov_ai.permissoes_assistentes
  FOR UPDATE
  USING (gov_ai.is_admin())
  WITH CHECK (gov_ai.is_admin());

DROP POLICY IF EXISTS "permissoes_delete_admin" ON gov_ai.permissoes_assistentes;
CREATE POLICY "permissoes_delete_admin" ON gov_ai.permissoes_assistentes
  FOR DELETE
  USING (gov_ai.is_admin());

-- 7) config_retencao: leitura para autenticados; escrita apenas admin
ALTER TABLE gov_ai.config_retencao ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "config_retencao_select_authenticated" ON gov_ai.config_retencao;
CREATE POLICY "config_retencao_select_authenticated" ON gov_ai.config_retencao
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "config_retencao_insert_admin" ON gov_ai.config_retencao;
CREATE POLICY "config_retencao_insert_admin" ON gov_ai.config_retencao
  FOR INSERT
  WITH CHECK (gov_ai.is_admin());

DROP POLICY IF EXISTS "config_retencao_update_admin" ON gov_ai.config_retencao;
CREATE POLICY "config_retencao_update_admin" ON gov_ai.config_retencao
  FOR UPDATE
  USING (gov_ai.is_admin())
  WITH CHECK (gov_ai.is_admin());

DROP POLICY IF EXISTS "config_retencao_delete_admin" ON gov_ai.config_retencao;
CREATE POLICY "config_retencao_delete_admin" ON gov_ai.config_retencao
  FOR DELETE
  USING (gov_ai.is_admin());

-- 8) solicitacoes_lgpd: usuário insere e vê as próprias; admin vê e atualiza todas
ALTER TABLE gov_ai.solicitacoes_lgpd ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "solicitacoes_select_owner_or_admin" ON gov_ai.solicitacoes_lgpd;
CREATE POLICY "solicitacoes_select_owner_or_admin" ON gov_ai.solicitacoes_lgpd
  FOR SELECT
  USING (
    user_id = auth.uid()
    OR gov_ai.is_admin()
  );

DROP POLICY IF EXISTS "solicitacoes_insert_owner" ON gov_ai.solicitacoes_lgpd;
CREATE POLICY "solicitacoes_insert_owner" ON gov_ai.solicitacoes_lgpd
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "solicitacoes_update_admin" ON gov_ai.solicitacoes_lgpd;
CREATE POLICY "solicitacoes_update_admin" ON gov_ai.solicitacoes_lgpd
  FOR UPDATE
  USING (gov_ai.is_admin())
  WITH CHECK (gov_ai.is_admin());

DROP POLICY IF EXISTS "solicitacoes_delete_admin" ON gov_ai.solicitacoes_lgpd;
CREATE POLICY "solicitacoes_delete_admin" ON gov_ai.solicitacoes_lgpd
  FOR DELETE
  USING (gov_ai.is_admin());

-- 9) consentimentos_lgpd (reforça políticas caso ainda não existam)
ALTER TABLE gov_ai.consentimentos_lgpd ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "consentimentos_select_owner" ON gov_ai.consentimentos_lgpd;
CREATE POLICY "consentimentos_select_owner" ON gov_ai.consentimentos_lgpd
  FOR SELECT
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "consentimentos_insert_owner" ON gov_ai.consentimentos_lgpd;
CREATE POLICY "consentimentos_insert_owner" ON gov_ai.consentimentos_lgpd
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

COMMIT;

-- Notas:
-- 1) O n8n e demais serviços confiáveis devem usar service_role key do Supabase (bypassa RLS).
-- 2) Manter service_role apenas em ambiente seguro, nunca no frontend.
-- 3) vw_consumo_usuarios: use a função get_my_vw_consumo_usuarios() para usuário comum; admin pode consultar via service_role.
-- 4) perfis: inserts são feitos pelo admin (Supabase Auth + insert em perfis). O admin usa service_role ou uma função SECURITY DEFINER.

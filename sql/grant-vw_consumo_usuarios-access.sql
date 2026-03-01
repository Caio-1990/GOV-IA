-- Grant select access on vw_consumo_usuarios to authenticated role
-- Run this in the Supabase SQL editor (review before applying in production)

BEGIN;

-- Ensure the gov_ai schema can be referenced by authenticated users
GRANT USAGE ON SCHEMA gov_ai TO authenticated;

-- Grant SELECT on the view to authenticated users
GRANT SELECT ON TABLE gov_ai.vw_consumo_usuarios TO authenticated;

COMMIT;

-- Note:
-- 1) If the view still returns empty results for authenticated users, it's likely because the view selects from tables protected by RLS;
--    in that case we can either:
--      a) create a SECURITY DEFINER function that returns the view data safely, or
--      b) adjust specific RLS policies on the underlying tables to allow the intended behavior.
-- 2) I can generate the SECURITY DEFINER function and required GRANTS next if you prefer that approach.
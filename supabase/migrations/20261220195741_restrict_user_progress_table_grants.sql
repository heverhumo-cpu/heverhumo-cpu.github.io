-- Restrict user_progress to authenticated owners through the existing RLS policies.
-- Anonymous users do not use remote progress; authenticated clients need only SELECT, INSERT and UPDATE for upsert.
REVOKE ALL PRIVILEGES ON TABLE public.user_progress FROM anon;
REVOKE ALL PRIVILEGES ON TABLE public.user_progress FROM authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.user_progress TO authenticated;

BEGIN;

GRANT SELECT ON public.users, public.ctokens, public.utokens, public.payseizepairs TO authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.users, public.ctokens, public.utokens, public.payseizepairs FROM anon, authenticated;

CREATE POLICY "approved_users_read_monitored_accounts" ON public.users
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('admin', 'user')
  ));

CREATE POLICY "approved_users_read_compound_tokens" ON public.ctokens
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('admin', 'user')
  ));

CREATE POLICY "approved_users_read_underlying_tokens" ON public.utokens
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('admin', 'user')
  ));

CREATE POLICY "approved_users_read_pay_seize_pairs" ON public.payseizepairs
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('admin', 'user')
  ));

COMMIT;

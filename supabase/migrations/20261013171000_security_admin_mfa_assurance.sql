-- SEC-003: enforce fresh role and verified MFA even for direct Data API calls.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(
    auth.uid() is not null
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
    and exists (select 1 from auth.users u where u.id = auth.uid() and u.raw_app_meta_data->>'role' = 'admin')
    and (
      auth.jwt()->>'aal' = 'aal2'
      or (auth.jwt()->>'aal' = 'aal1' and not exists (
        select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified'
      ))
    ), false
  );
$$;
-- This legacy read policy bypassed the helper and must share its assurance.
alter policy admin_read_audit on public.admin_audit_log using (public.is_admin());

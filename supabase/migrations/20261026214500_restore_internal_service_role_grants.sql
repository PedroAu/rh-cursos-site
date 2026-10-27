begin;

-- The rate-limit RPC was intentionally revoked from public roles, but the
-- internal Edge Function role was never granted back. Without this grant the
-- functions silently fall back to a per-isolate Map and lose the global
-- counter promised by the migration contract.
grant execute on function public.rate_limit_increment(text, bigint, integer)
  to service_role;

-- admin_audit_log was created after the broad service_role grants from
-- 20260604164120_content_access_alignment.sql. Edge Functions therefore
-- completed business mutations while audit inserts failed with permission
-- denied. Keep the role least-privileged: it can append, not update/delete.
grant insert on table public.admin_audit_log to service_role;

commit;

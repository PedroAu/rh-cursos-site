-- Restrict privileged editorial RPCs to the trusted server-side client.
--
-- PostgreSQL grants EXECUTE on newly created functions to PUBLIC by default.
-- The original migrations granted service_role explicitly, but did not remove
-- that implicit privilege. These revokes are intentionally narrow so helpers
-- used by RLS policies keep their existing contracts.

-- Remove PostgreSQL's implicit EXECUTE grant for functions created later by
-- the migration owner. Trusted functions must opt in to their intended roles.
alter default privileges
  revoke execute on functions from public, anon, authenticated;
alter default privileges in schema public
  revoke execute on functions from public, anon, authenticated;

revoke execute on function public.admin_save_blog_post_content(varchar, uuid, jsonb)
  from public, anon, authenticated;

revoke execute on function public.admin_transition_blog_post(varchar, varchar, uuid, timestamptz)
  from public, anon, authenticated;

revoke execute on function public.can_blog_capability(uuid, text)
  from public, anon, authenticated;

grant execute on function public.admin_save_blog_post_content(varchar, uuid, jsonb)
  to service_role;

grant execute on function public.admin_transition_blog_post(varchar, varchar, uuid, timestamptz)
  to service_role;

grant execute on function public.can_blog_capability(uuid, text)
  to service_role;

-- SEC-001: editorial mutations trust a server-resolved actor, never a visitor.
-- The existing admin-resources Edge consumer executes these with service_role.
revoke execute on function public.admin_save_blog_post_content(varchar, uuid, jsonb) from public, anon, authenticated;
revoke execute on function public.admin_transition_blog_post(varchar, varchar, uuid, timestamptz) from public, anon, authenticated;
revoke execute on function public.can_blog_capability(uuid, text) from public, anon, authenticated;
grant execute on function public.admin_save_blog_post_content(varchar, uuid, jsonb) to service_role;
grant execute on function public.admin_transition_blog_post(varchar, varchar, uuid, timestamptz) to service_role;

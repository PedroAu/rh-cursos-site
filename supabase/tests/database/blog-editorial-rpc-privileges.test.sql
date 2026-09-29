-- ECC F01 — privileged editorial RPCs are callable only by service_role.

begin;

select plan(16);

create function public.__ecc_default_privilege_probe()
returns boolean
language sql
as $$ select true $$;

select is(
  has_function_privilege('public', 'public.__ecc_default_privilege_probe()', 'execute'),
  false,
  'future public functions do not grant EXECUTE to PUBLIC implicitly'
);
select is(
  has_function_privilege('anon', 'public.__ecc_default_privilege_probe()', 'execute'),
  false,
  'future public functions do not grant EXECUTE to anon implicitly'
);
select is(
  has_function_privilege('authenticated', 'public.__ecc_default_privilege_probe()', 'execute'),
  false,
  'future public functions do not grant EXECUTE to authenticated implicitly'
);

select is(
  has_function_privilege('public', 'public.admin_save_blog_post_content(varchar,uuid,jsonb)', 'execute'),
  false,
  'PUBLIC cannot execute the atomic editorial save RPC'
);
select is(
  has_function_privilege('anon', 'public.admin_save_blog_post_content(varchar,uuid,jsonb)', 'execute'),
  false,
  'anon cannot execute the atomic editorial save RPC'
);
select is(
  has_function_privilege('authenticated', 'public.admin_save_blog_post_content(varchar,uuid,jsonb)', 'execute'),
  false,
  'authenticated cannot execute the atomic editorial save RPC'
);
select is(
  has_function_privilege('service_role', 'public.admin_save_blog_post_content(varchar,uuid,jsonb)', 'execute'),
  true,
  'service_role can execute the atomic editorial save RPC'
);

select is(
  has_function_privilege('public', 'public.admin_transition_blog_post(varchar,varchar,uuid,timestamptz)', 'execute'),
  false,
  'PUBLIC cannot execute the editorial transition RPC'
);
select is(
  has_function_privilege('anon', 'public.admin_transition_blog_post(varchar,varchar,uuid,timestamptz)', 'execute'),
  false,
  'anon cannot execute the editorial transition RPC'
);
select is(
  has_function_privilege('authenticated', 'public.admin_transition_blog_post(varchar,varchar,uuid,timestamptz)', 'execute'),
  false,
  'authenticated cannot execute the editorial transition RPC'
);
select is(
  has_function_privilege('service_role', 'public.admin_transition_blog_post(varchar,varchar,uuid,timestamptz)', 'execute'),
  true,
  'service_role can execute the editorial transition RPC'
);

select is(
  has_function_privilege('public', 'public.can_blog_capability(uuid,text)', 'execute'),
  false,
  'PUBLIC cannot call the editorial capability helper'
);
select is(
  has_function_privilege('anon', 'public.can_blog_capability(uuid,text)', 'execute'),
  false,
  'anon cannot call the editorial capability helper'
);
select is(
  has_function_privilege('authenticated', 'public.can_blog_capability(uuid,text)', 'execute'),
  false,
  'authenticated cannot call the editorial capability helper'
);
select is(
  has_function_privilege('service_role', 'public.can_blog_capability(uuid,text)', 'execute'),
  true,
  'service_role can call the editorial capability helper'
);

select is(
  has_function_privilege('authenticated', 'public.is_admin()', 'execute'),
  true,
  'unrelated RLS helpers retain their established privilege contract'
);

select * from finish();

rollback;

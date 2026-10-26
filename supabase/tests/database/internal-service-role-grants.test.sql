begin;

select plan(2);

select ok(
  has_function_privilege(
    'service_role',
    'public.rate_limit_increment(text,bigint,integer)',
    'execute'
  ),
  'service_role can execute the global rate-limit RPC'
);

select ok(
  has_table_privilege('service_role', 'public.admin_audit_log', 'insert'),
  'service_role can append admin audit events'
);

select * from finish();

rollback;

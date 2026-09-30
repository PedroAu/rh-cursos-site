-- ECC F12 — Telegram retry_after and claim release are one atomic transition.
begin;

select plan(12);

insert into public.sales_notification_outbox (
  id, event_key, kind, status, attempts, available_at, claim_token, claim_expires_at
) values (
  '70000000-0000-4000-8000-000000000001',
  'pgtap:telegram:retry-after',
  'GUARDRAIL',
  'SENDING',
  2,
  now(),
  '70000000-0000-4000-8000-000000000002',
  now() + interval '2 minutes'
);

select ok(
  public.sales_mark_notification_failure(
    '70000000-0000-4000-8000-000000000001',
    '70000000-0000-4000-8000-000000000002',
    'TELEGRAM_RATE_LIMITED',
    true,
    '2099-01-01T12:00:00Z'
  ),
  'rate-limit failure accepts the active claim'
);
select is(
  (select status from public.sales_notification_outbox where id = '70000000-0000-4000-8000-000000000001'),
  'FAILED',
  'failure moves the notification to FAILED'
);
select is(
  (select available_at from public.sales_notification_outbox where id = '70000000-0000-4000-8000-000000000001'),
  '2099-01-01T12:00:00Z'::timestamptz,
  'retry_after longer than local backoff is persisted atomically'
);
select is(
  (select claim_token from public.sales_notification_outbox where id = '70000000-0000-4000-8000-000000000001'),
  null::uuid,
  'claim token is released in the same update'
);
select is(
  (select claim_expires_at from public.sales_notification_outbox where id = '70000000-0000-4000-8000-000000000001'),
  null::timestamptz,
  'claim lease is released in the same update'
);
select is(
  has_function_privilege('public', 'public.sales_mark_notification_failure(uuid,uuid,varchar,boolean,timestamptz)', 'execute'),
  false,
  'PUBLIC cannot execute the retry RPC'
);
select is(
  has_function_privilege('authenticated', 'public.sales_mark_notification_failure(uuid,uuid,varchar,boolean,timestamptz)', 'execute'),
  false,
  'authenticated cannot execute the retry RPC'
);
select is(
  has_function_privilege('service_role', 'public.sales_mark_notification_failure(uuid,uuid,varchar,boolean,timestamptz)', 'execute'),
  true,
  'service_role can execute the retry RPC'
);

insert into public.sales_notification_outbox (
  id, event_key, kind, status, attempts, available_at, claim_token, claim_expires_at
) values (
  '70000000-0000-4000-8000-000000000010',
  'pgtap:telegram:terminal-tenth-claim',
  'GUARDRAIL',
  'SENDING',
  10,
  now(),
  '70000000-0000-4000-8000-000000000011',
  now() + interval '2 minutes'
);

select ok(
  public.sales_mark_notification_failure(
    '70000000-0000-4000-8000-000000000010',
    '70000000-0000-4000-8000-000000000011',
    'TELEGRAM_TEMPORARY_FAILURE',
    true,
    now() + interval '5 minutes'
  ),
  'the tenth claimed attempt is finalized'
);
select is(
  (select status from public.sales_notification_outbox where id = '70000000-0000-4000-8000-000000000010'),
  'FAILED',
  'the terminal attempt remains auditable as FAILED'
);
select is(
  (select available_at from public.sales_notification_outbox where id = '70000000-0000-4000-8000-000000000010'),
  'infinity'::timestamptz,
  'the tenth attempt cannot be scheduled again'
);
select is(
  (
    select count(*)::integer
    from public.sales_claim_notifications(
      '70000000-0000-4000-8000-000000000012',
      '2100-01-01T00:00:00Z',
      120,
      50
    )
    where notification_id = '70000000-0000-4000-8000-000000000010'
  ),
  0,
  'an eleventh claim is impossible'
);

select * from finish();
rollback;

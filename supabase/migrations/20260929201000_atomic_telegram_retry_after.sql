-- ECC F12: persist Telegram retry_after in the same transaction that releases
-- the notification claim. The original four-argument RPC remains available to
-- older workers; the orchestrator uses this overload when classifying delivery.
begin;
set local lock_timeout = '5s';

create function public.sales_mark_notification_failure(
  p_notification_id uuid,
  p_claim_token uuid,
  p_error_code varchar,
  p_retryable boolean,
  p_retry_at timestamptz
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_updated integer;
begin
  update public.sales_notification_outbox
  set status = 'FAILED',
      error_code = left(p_error_code, 80),
      claim_token = null,
      claim_expires_at = null,
      available_at = case
        when p_retryable and attempts < 10 then greatest(
          now() + make_interval(secs => least(3600, 30 * (2 ^ attempts)::integer)),
          coalesce(p_retry_at, '-infinity'::timestamptz)
        )
        else 'infinity'::timestamptz
      end
  where id = p_notification_id
    and claim_token = p_claim_token
    and status = 'SENDING';

  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$$;

comment on function public.sales_mark_notification_failure(uuid, uuid, varchar, boolean, timestamptz) is
  'F12: libera o claim e persiste max(backoff, retry_after) atomicamente; mantém limite de dez claims.';

revoke all on function public.sales_mark_notification_failure(uuid, uuid, varchar, boolean, timestamptz)
  from public, anon, authenticated;
grant execute on function public.sales_mark_notification_failure(uuid, uuid, varchar, boolean, timestamptz)
  to service_role;

commit;

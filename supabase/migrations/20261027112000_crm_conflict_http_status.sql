-- Hosted PostgREST retries SQLSTATE 40001 because it represents a real
-- serialization failure. A stale optimistic-lock version is an application
-- conflict instead, so return the explicit PostgREST HTTP status code.
create or replace function public.crm_update_deal(p_id uuid,p_version integer,p_patch jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d public.crm_deals; previous public.crm_deals; current_stage text;
begin
  if not public.crm_has_admin_access() then raise exception using errcode = '42501', message = 'CRM admin required'; end if;
  perform public.crm_validate_payload(p_patch,array['title','pipeline','stage','amount_cents','probability','owner_id','expected_close','lost_reason']);
  if p_patch = '{}'::jsonb then raise exception using errcode = '22023', message = 'CRM patch is empty'; end if;
  select * into previous from public.crm_deals where id = p_id for update;
  if not found then raise exception using errcode = 'P0002', message = 'CRM deal not found'; end if;
  if p_version is null or previous.version <> p_version then raise exception using errcode = 'PT409', message = 'CRM deal version conflict'; end if;
  if p_patch->>'owner_id' is not null and not exists (select 1 from public.profiles where id = (p_patch->>'owner_id')::uuid and role = 'admin') then raise exception using errcode = '23503', message = 'CRM owner must be an admin'; end if;
  if p_patch ? 'probability' and (p_patch->>'probability')::numeric not between 0 and 100 then raise exception using errcode = '22023', message = 'Invalid CRM probability'; end if;
  current_stage := coalesce(p_patch->>'stage',previous.stage);
  if current_stage <> 'lost' and p_patch->>'lost_reason' is not null then raise exception using errcode = '22023', message = 'CRM lost reason is only valid for lost deals'; end if;
  update public.crm_deals set
    title = case when p_patch ? 'title' then btrim(p_patch->>'title') else previous.title end,
    pipeline = case when p_patch ? 'pipeline' then p_patch->>'pipeline' else previous.pipeline end,
    stage = current_stage,
    amount_cents = case when p_patch ? 'amount_cents' then (p_patch->>'amount_cents')::bigint else previous.amount_cents end,
    probability = case when current_stage = 'won' then 100 when current_stage = 'lost' then 0 when p_patch ? 'probability' then (p_patch->>'probability')::smallint else previous.probability end,
    owner_id = case when p_patch ? 'owner_id' then (p_patch->>'owner_id')::uuid else previous.owner_id end,
    expected_close = case when p_patch ? 'expected_close' then (p_patch->>'expected_close')::date else previous.expected_close end,
    lost_reason = case when current_stage <> 'lost' then null when p_patch ? 'lost_reason' then p_patch->>'lost_reason' else previous.lost_reason end,
    version = previous.version + 1,updated_at = clock_timestamp()
  where id = p_id returning * into d;
  insert into public.crm_deal_events(deal_id,event_type,actor_id,changes)
  values(d.id,case when previous.stage <> d.stage then 'stage_changed' else 'deal_updated' end,auth.uid(),jsonb_build_object('before',to_jsonb(previous)-'request_payload'-'created_by','after',to_jsonb(d)-'request_payload'-'created_by'));
  return to_jsonb(d)-'request_payload'-'created_by';
end;
$$;

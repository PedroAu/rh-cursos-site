-- CRM-01. Additive domain; lead/status_lead and the existing timeline remain unchanged.
-- All writes use the caller JWT through admin-checked, atomic RPCs.
create table public.crm_deals (
  id uuid primary key default gen_random_uuid(),
  lead_id varchar(80) not null references public.lead(id) on delete restrict,
  title varchar(240) not null check (length(btrim(title)) > 0),
  pipeline varchar(20) not null check (pipeline in ('course','in_company','consulting')),
  stage varchar(20) not null default 'qualification' check (stage in ('qualification','proposal','negotiation','won','lost')),
  amount_cents bigint not null check (amount_cents between 0 and 1000000000000),
  probability smallint not null check (probability between 0 and 100),
  owner_id uuid references public.profiles(id) on delete restrict,
  expected_close date,
  lost_reason varchar(1000),
  version integer not null default 1 check (version > 0),
  created_by uuid not null references public.profiles(id) on delete restrict,
  request_payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint crm_deals_outcome_probability check ((stage <> 'won' or probability = 100) and (stage <> 'lost' or probability = 0)),
  constraint crm_deals_lost_reason check ((stage = 'lost' and lost_reason is not null and length(btrim(lost_reason)) > 0) or (stage <> 'lost' and lost_reason is null))
);
create table public.crm_activities (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.crm_deals(id) on delete restrict,
  kind varchar(20) not null check (kind in ('call','email','meeting','task','note')),
  title varchar(240) not null check (length(btrim(title)) > 0),
  notes varchar(4000),
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid not null references public.profiles(id) on delete restrict,
  request_payload jsonb not null
);
create table public.crm_deal_events (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.crm_deals(id) on delete restrict,
  event_type varchar(30) not null check (event_type in ('deal_created','deal_updated','stage_changed','activity_created','activity_completed','activity_reopened')),
  actor_id uuid not null references public.profiles(id) on delete restrict,
  occurred_at timestamptz not null default now(),
  changes jsonb not null check (jsonb_typeof(changes) = 'object')
);
create index crm_deals_updated_idx on public.crm_deals(updated_at desc,id desc);
create index crm_deals_lead_idx on public.crm_deals(lead_id);
create index crm_deals_pipeline_stage_idx on public.crm_deals(pipeline,stage,updated_at desc);
create index crm_deals_owner_idx on public.crm_deals(owner_id) where owner_id is not null;
create index crm_activities_deal_idx on public.crm_activities(deal_id,created_at desc,id desc);
create index crm_activities_pending_due_idx on public.crm_activities(due_at,deal_id) where completed_at is null;
create index crm_deal_events_timeline_idx on public.crm_deal_events(deal_id,occurred_at desc,id desc);

-- Match the canonical admin assurance guard even when the caller bypasses the BFF.
-- Verified MFA requires AAL2. A valid AAL2 token remains accepted after factor removal.
-- Use fresh Auth metadata and the real profile, never user-editable metadata.
create function public.crm_has_admin_access() returns boolean
language sql security definer stable set search_path = '' as $$
  select coalesce(
    auth.uid() is not null
    and public.is_admin()
    and exists (select 1 from auth.users u where u.id = auth.uid() and u.raw_app_meta_data->>'role' = 'admin')
    and (
      auth.jwt()->>'aal' = 'aal2'
      or (auth.jwt()->>'aal' = 'aal1' and not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified'))
    ),false
  );
$$;
revoke all on function public.crm_has_admin_access() from public,anon,authenticated,service_role;
grant execute on function public.crm_has_admin_access() to authenticated;

alter table public.crm_deals enable row level security;
alter table public.crm_activities enable row level security;
alter table public.crm_deal_events enable row level security;
create policy crm_deals_admin_select on public.crm_deals for select to authenticated using (public.crm_has_admin_access());
create policy crm_activities_admin_select on public.crm_activities for select to authenticated using (public.crm_has_admin_access());
create policy crm_deal_events_admin_select on public.crm_deal_events for select to authenticated using (public.crm_has_admin_access());
revoke all on public.crm_deals,public.crm_activities,public.crm_deal_events from public,anon,authenticated,service_role;
grant select on public.crm_deals,public.crm_activities,public.crm_deal_events to authenticated;

create function public.crm_block_event_mutation() returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception using errcode = '55000', message = 'CRM events are append-only';
end;
$$;
create trigger crm_event_append_only before update or delete on public.crm_deal_events for each row execute function public.crm_block_event_mutation();
revoke all on function public.crm_block_event_mutation() from public,anon,authenticated,service_role;

-- Validation also runs for direct PostgREST RPC callers; API validation is not a trust boundary.
create function public.crm_validate_payload(p_payload jsonb,p_allowed text[]) returns void
language plpgsql set search_path = '' as $$
declare k text; v jsonb;
begin
  if p_payload is null or jsonb_typeof(p_payload) <> 'object' then
    raise exception using errcode = '22023', message = 'CRM payload must be an object';
  end if;
  for k,v in select * from jsonb_each(p_payload) loop
    if not (k = any(p_allowed)) then raise exception using errcode = '22023', message = 'Unknown CRM field'; end if;
    if k in ('title','pipeline','stage','lead_id','deal_id','kind') then
      if jsonb_typeof(v) <> 'string' or length(btrim(p_payload->>k)) = 0 then raise exception using errcode = '22023', message = 'Invalid CRM text'; end if;
    elsif k in ('owner_id','expected_close','lost_reason','notes','due_at') then
      if jsonb_typeof(v) not in ('string','null') then raise exception using errcode = '22023', message = 'Invalid nullable CRM text'; end if;
    elsif k in ('amount_cents','probability') then
      if jsonb_typeof(v) <> 'number' or (p_payload->>k) !~ '^[0-9]+$' then raise exception using errcode = '22023', message = 'CRM numeric fields must be nonnegative integers'; end if;
    end if;
  end loop;
  if p_payload->>'expected_close' is not null and (p_payload->>'expected_close') !~ '^\d{4}-\d{2}-\d{2}$' then raise exception using errcode = '22023', message = 'Invalid CRM date'; end if;
  if p_payload->>'due_at' is not null and (p_payload->>'due_at') !~ '^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d{2}:\d{2})$' then raise exception using errcode = '22023', message = 'CRM due_at requires an ISO timezone'; end if;
end;
$$;
revoke all on function public.crm_validate_payload(jsonb,text[]) from public,anon,authenticated,service_role;

create function public.crm_create_deal(p_id uuid,p_payload jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d public.crm_deals; current_stage text; current_probability integer;
begin
  if not public.crm_has_admin_access() then raise exception using errcode = '42501', message = 'CRM admin required'; end if;
  if p_id is null then raise exception using errcode = '22023', message = 'CRM id required'; end if;
  perform public.crm_validate_payload(p_payload,array['lead_id','title','pipeline','stage','amount_cents','probability','owner_id','expected_close','lost_reason']);
  perform pg_advisory_xact_lock(hashtextextended(p_id::text,0));
  select * into d from public.crm_deals where id = p_id;
  if found then
    if d.created_by <> auth.uid() or d.request_payload <> p_payload then raise exception using errcode = '23505', message = 'CRM identifier reused with different payload'; end if;
    return to_jsonb(d) - 'request_payload' - 'created_by';
  end if;
  if not exists (select 1 from public.lead where id = p_payload->>'lead_id' and deleted_at is null) then raise exception using errcode = '23503', message = 'CRM contact is missing or archived'; end if;
  if p_payload->>'owner_id' is not null and not exists (select 1 from public.profiles where id = (p_payload->>'owner_id')::uuid and role = 'admin') then raise exception using errcode = '23503', message = 'CRM owner must be an admin'; end if;
  current_stage := coalesce(p_payload->>'stage','qualification');
  current_probability := (p_payload->>'probability')::integer;
  if current_probability is null or current_probability not between 0 and 100 then raise exception using errcode = '22023', message = 'Invalid CRM probability'; end if;
  if current_stage = 'won' then current_probability := 100; elsif current_stage = 'lost' then current_probability := 0; end if;
  insert into public.crm_deals(id,lead_id,title,pipeline,stage,amount_cents,probability,owner_id,expected_close,lost_reason,created_by,request_payload)
  values (p_id,p_payload->>'lead_id',btrim(p_payload->>'title'),p_payload->>'pipeline',current_stage,(p_payload->>'amount_cents')::bigint,current_probability,(p_payload->>'owner_id')::uuid,(p_payload->>'expected_close')::date,p_payload->>'lost_reason',auth.uid(),p_payload)
  returning * into d;
  insert into public.crm_deal_events(deal_id,event_type,actor_id,changes) values(d.id,'deal_created',auth.uid(),jsonb_build_object('after',to_jsonb(d)-'request_payload'-'created_by'));
  return to_jsonb(d)-'request_payload'-'created_by';
end;
$$;

create function public.crm_update_deal(p_id uuid,p_version integer,p_patch jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d public.crm_deals; previous public.crm_deals; current_stage text;
begin
  if not public.crm_has_admin_access() then raise exception using errcode = '42501', message = 'CRM admin required'; end if;
  perform public.crm_validate_payload(p_patch,array['title','pipeline','stage','amount_cents','probability','owner_id','expected_close','lost_reason']);
  if p_patch = '{}'::jsonb then raise exception using errcode = '22023', message = 'CRM patch is empty'; end if;
  select * into previous from public.crm_deals where id = p_id for update;
  if not found then raise exception using errcode = 'P0002', message = 'CRM deal not found'; end if;
  if p_version is null or previous.version <> p_version then raise exception using errcode = '40001', message = 'CRM deal version conflict'; end if;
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

create function public.crm_create_activity(p_id uuid,p_payload jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a public.crm_activities;
begin
  if not public.crm_has_admin_access() then raise exception using errcode = '42501', message = 'CRM admin required'; end if;
  if p_id is null then raise exception using errcode = '22023', message = 'CRM id required'; end if;
  perform public.crm_validate_payload(p_payload,array['deal_id','kind','title','notes','due_at']);
  perform pg_advisory_xact_lock(hashtextextended(p_id::text,1));
  select * into a from public.crm_activities where id = p_id;
  if found then
    if a.created_by <> auth.uid() or a.request_payload <> p_payload then raise exception using errcode = '23505', message = 'CRM identifier reused with different payload'; end if;
    return to_jsonb(a)-'request_payload';
  end if;
  if not exists (select 1 from public.crm_deals where id = (p_payload->>'deal_id')::uuid) then raise exception using errcode = 'P0002', message = 'CRM deal not found'; end if;
  insert into public.crm_activities(id,deal_id,kind,title,notes,due_at,created_by,request_payload)
  values(p_id,(p_payload->>'deal_id')::uuid,p_payload->>'kind',btrim(p_payload->>'title'),p_payload->>'notes',(p_payload->>'due_at')::timestamptz,auth.uid(),p_payload) returning * into a;
  insert into public.crm_deal_events(deal_id,event_type,actor_id,changes) values(a.deal_id,'activity_created',auth.uid(),jsonb_build_object('activity',to_jsonb(a)-'request_payload'));
  return to_jsonb(a)-'request_payload';
end;
$$;

create function public.crm_complete_activity(p_id uuid,p_completed boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a public.crm_activities; previous_completed timestamptz;
begin
  if not public.crm_has_admin_access() then raise exception using errcode = '42501', message = 'CRM admin required'; end if;
  if p_completed is null then raise exception using errcode = '22023', message = 'CRM completed must be boolean'; end if;
  select * into a from public.crm_activities where id = p_id for update;
  if not found then raise exception using errcode = 'P0002', message = 'CRM activity not found'; end if;
  if (a.completed_at is not null) = p_completed then return to_jsonb(a)-'request_payload'; end if;
  previous_completed := a.completed_at;
  update public.crm_activities set completed_at = case when p_completed then clock_timestamp() else null end where id = p_id returning * into a;
  insert into public.crm_deal_events(deal_id,event_type,actor_id,changes) values(a.deal_id,case when p_completed then 'activity_completed' else 'activity_reopened' end,auth.uid(),jsonb_build_object('activity_id',a.id,'before_completed_at',previous_completed,'after_completed_at',a.completed_at));
  return to_jsonb(a)-'request_payload';
end;
$$;

create function public.crm_list_owners() returns table(id uuid,name text,email text)
language plpgsql security definer stable set search_path = '' as $$
begin
  if not public.crm_has_admin_access() then raise exception using errcode = '42501', message = 'CRM admin required'; end if;
  return query select p.id,coalesce(nullif(btrim(u.raw_user_meta_data->>'name'),''),nullif(split_part(u.email,'@',1),''),'Administrador')::text,coalesce(u.email,'')::text
    from public.profiles p join auth.users u on u.id = p.id where p.role = 'admin';
end;
$$;
revoke all on function public.crm_create_deal(uuid,jsonb), public.crm_update_deal(uuid,integer,jsonb), public.crm_create_activity(uuid,jsonb), public.crm_complete_activity(uuid,boolean), public.crm_list_owners() from public,anon,authenticated,service_role;
grant execute on function public.crm_create_deal(uuid,jsonb), public.crm_update_deal(uuid,integer,jsonb), public.crm_create_activity(uuid,jsonb), public.crm_complete_activity(uuid,boolean), public.crm_list_owners() to authenticated;
comment on table public.crm_deal_events is 'CRM-01 immutable audit events. Author derives from caller JWT; manual activities do not send messages.';

-- Deduplicate logical sends without modifying the append-only delivery audit.
-- The daily limit is changed separately through sales_set_daily_limit.
begin;
create index if not exists lead_interaction_sent_time_message_idx
  on public.lead_interaction (occurred_at, message_id)
  where event_type = 'SENT';
create or replace function public.sales_count_sent_messages(p_now timestamptz, p_timezone text)
returns integer
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with bounds as (
    select ((p_now at time zone p_timezone)::date::timestamp at time zone p_timezone) as day_start,
      (((p_now at time zone p_timezone)::date + 1)::timestamp at time zone p_timezone) as day_end
  )
  select (count(distinct sent.message_id) + count(*) filter (where sent.message_id is null))::integer
  from public.lead_interaction sent cross join bounds
  where sent.event_type = 'SENT'
    and sent.occurred_at >= bounds.day_start and sent.occurred_at < bounds.day_end
    -- A callback received on a later day cannot consume a second daily slot.
    and (sent.message_id is null or not exists (
      select 1 from public.lead_interaction earlier
      where earlier.message_id = sent.message_id and earlier.event_type = 'SENT'
        and earlier.occurred_at < bounds.day_start
    ));
$$;
comment on function public.sales_count_sent_messages(timestamptz, text) is
  'Global daily send count: first SENT per message_id in the local day, plus each legacy SENT without message_id.';
create or replace function public.sales_count_reserved_sends(p_now timestamptz, p_timezone text)
returns integer
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select count(*)::integer
  from public.sales_send_attempt attempt
  where attempt.status in ('SENDING', 'AMBIGUOUS')
    and attempt.started_at >= ((p_now at time zone p_timezone)::date::timestamp at time zone p_timezone)
    and attempt.started_at < (((p_now at time zone p_timezone)::date + 1)::timestamp at time zone p_timezone)
    and not exists (
      select 1
      from public.lead_email_message message
      join public.lead_interaction sent on sent.message_id = message.id and sent.event_type = 'SENT'
      where message.sequence_step_id = attempt.sequence_step_id
    );
$$;
comment on function public.sales_count_reserved_sends(timestamptz, text) is
  'Daily capacity reserved by in-flight or ambiguous sends, excluding sends already counted through SENT.';
create or replace function public.sales_claim_reactivation_steps(
  p_campaign_key varchar,
  p_claim_token uuid,
  p_now timestamptz,
  p_lease_seconds integer,
  p_limit integer
)
returns table (
  attempt_id uuid,
  sequence_step_id uuid,
  sequence_id uuid,
  lead_id varchar,
  lead_name text,
  lead_email text,
  course_title text,
  campaign_id uuid,
  campaign_key varchar,
  campaign_version integer,
  step_index smallint,
  subject_template varchar,
  body_text_template text,
  sender_email varchar,
  reply_to_email varchar,
  idempotency_key varchar
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_control public.sales_orchestrator_control%rowtype;
  v_sent_today integer;
begin
  if nullif(trim(p_campaign_key), '') is null
    or p_claim_token is null
    or p_lease_seconds not between 30 and 900
    or p_limit not between 1 and 50 then
    raise exception 'Parâmetros de claim inválidos.' using errcode = 'P0001';
  end if;
  select * into v_control from public.sales_orchestrator_control where id = 'global' for update;
  if v_control.id is null or not v_control.enabled or v_control.dry_run or v_control.kill_switch then
    return;
  end if;
  if extract(hour from p_now at time zone v_control.timezone)::integer < v_control.send_window_start
    or extract(hour from p_now at time zone v_control.timezone)::integer >= v_control.send_window_end then
    return;
  end if;
  v_sent_today := public.sales_count_sent_messages(p_now, v_control.timezone)
    + public.sales_count_reserved_sends(p_now, v_control.timezone);
  if v_sent_today >= v_control.daily_limit then return; end if;

  return query
  with eligible as (
    select step.id
    from public.lead_email_sequence_step step
    join public.lead_email_sequence sequence on sequence.id = step.sequence_id and sequence.status = 'ACTIVE'
    join public.lead current_lead
      on current_lead.id = sequence.lead_id
      and current_lead.deleted_at is null
      and current_lead.email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
    left join public.curso current_course
      on current_course.id = current_lead.curso_id and current_course.deleted_at is null
    join public.sales_reactivation_campaign campaign
      on sequence.campaign_key = campaign.campaign_key || '@' || campaign.version::text
      and campaign.campaign_key = trim(p_campaign_key)
      and campaign.version = (
        select max(latest_campaign.version)
        from public.sales_reactivation_campaign latest_campaign
        where latest_campaign.campaign_key = trim(p_campaign_key)
      )
      and campaign.status = 'ACTIVE' and campaign.content_status = 'APPROVED'
    where step.status = 'PENDING'
      and sequence.campaign_course_title is not null
      and (
        campaign.permission_purpose = 'COMMERCIAL_PROSPECTING'
        or coalesce(
          nullif(trim(current_course.titulo), ''),
          nullif(trim(current_lead.tema_interesse), '')
        ) = sequence.campaign_course_title
      )
      and exists (
        select 1 from public.sales_reactivation_campaign_course campaign_course
        where campaign_course.campaign_id = campaign.id
          and campaign_course.course_title = sequence.campaign_course_title
      )
      and step.attempt_count < 10
      and step.due_at <= p_now
      and (step.claim_expires_at is null or step.claim_expires_at <= p_now)
      and not exists (
        select 1 from public.sales_send_attempt sending
        where sending.sequence_step_id = step.id and sending.status = 'SENDING'
      )
      and not exists (
        select 1 from public.lead_email_suppression suppression
        where suppression.lead_id = sequence.lead_id
      )
      and not exists (
        select 1 from public.lead_interaction interaction
        where interaction.lead_id = sequence.lead_id
          and interaction.event_type in ('REPLIED', 'BOUNCED', 'COMPLAINED', 'UNSUBSCRIBED')
          and interaction.occurred_at >= sequence.started_at
      )
    order by step.due_at, step.id
    for update of step skip locked
    limit least(p_limit, v_control.batch_limit, v_control.daily_limit - v_sent_today)
  ), claimed as (
    update public.lead_email_sequence_step step
    set claim_token = p_claim_token,
        claim_expires_at = p_now + make_interval(secs => p_lease_seconds),
        attempt_count = step.attempt_count + 1,
        last_error_code = null
    from eligible
    where step.id = eligible.id
    returning step.id, step.sequence_id, step.step_index, step.attempt_count
  ), attempts as (
    insert into public.sales_send_attempt (
      sequence_step_id, attempt_number, status, idempotency_key, claim_token
    )
    select claimed.id, claimed.attempt_count, 'CLAIMED',
      'send:' || claimed.id::text || ':' || claimed.attempt_count::text, p_claim_token
    from claimed
    returning
      sales_send_attempt.id as attempt_id,
      sales_send_attempt.sequence_step_id as attempted_step_id,
      sales_send_attempt.idempotency_key as attempt_idempotency_key
  )
  select
    attempts.attempt_id,
    claimed.id,
    sequence.id,
    sequence.lead_id,
    lead.nome::text,
    lead.email::text,
    sequence.campaign_course_title::text,
    campaign.id,
    campaign.campaign_key,
    campaign.version,
    claimed.step_index,
    campaign_step.subject_template,
    campaign_step.body_text_template,
    campaign.sender_email,
    campaign.reply_to_email,
    attempts.attempt_idempotency_key
  from attempts
  join claimed on claimed.id = attempts.attempted_step_id
  join public.lead_email_sequence sequence on sequence.id = claimed.sequence_id
  join public.lead on lead.id = sequence.lead_id and lead.deleted_at is null
  join public.sales_reactivation_campaign campaign
    on sequence.campaign_key = campaign.campaign_key || '@' || campaign.version::text
    and campaign.campaign_key = trim(p_campaign_key)
  join public.sales_reactivation_campaign_step campaign_step
    on campaign_step.campaign_id = campaign.id and campaign_step.step_index = claimed.step_index;
end;
$$;
create or replace function public.sales_begin_send(
  p_attempt_id uuid,
  p_claim_token uuid,
  p_payload_hash varchar,
  p_rfc_message_id varchar,
  p_recipient_email varchar,
  p_course_title text
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_updated integer;
begin
  if p_payload_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Hash de payload inválido.' using errcode = 'P0001';
  end if;
  -- Serialize capacity reservations across concurrent workers/campaigns.
  perform 1 from public.sales_orchestrator_control where id = 'global' for update;
  update public.sales_send_attempt attempt
  set status = 'SENDING', payload_hash = p_payload_hash, rfc_message_id = p_rfc_message_id
  from public.lead_email_sequence_step step
  join public.lead_email_sequence sequence on sequence.id = step.sequence_id
  where attempt.id = p_attempt_id
    and attempt.sequence_step_id = step.id
    and attempt.claim_token = p_claim_token
    and attempt.status = 'CLAIMED'
    and step.claim_token = p_claim_token
    and step.claim_expires_at > now()
    and step.status = 'PENDING'
    and sequence.status = 'ACTIVE'
    and not exists (select 1 from public.lead_email_suppression where lead_id = sequence.lead_id)
    and not exists (
      select 1 from public.lead_interaction terminal
      where terminal.lead_id = sequence.lead_id
        and terminal.event_type in ('REPLIED', 'BOUNCED', 'COMPLAINED', 'UNSUBSCRIBED')
        and terminal.occurred_at >= sequence.started_at
    )
    and exists (
      select 1
      from public.lead current_lead
      left join public.curso current_course
        on current_course.id = current_lead.curso_id and current_course.deleted_at is null
      where current_lead.id = sequence.lead_id
        and current_lead.deleted_at is null
        and current_lead.email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
        and lower(trim(current_lead.email)) = lower(trim(p_recipient_email))
        and sequence.campaign_course_title = p_course_title
        and (
          coalesce(
            nullif(trim(current_course.titulo), ''),
            nullif(trim(current_lead.tema_interesse), '')
          ) = p_course_title
          or exists (
            select 1
            from public.sales_reactivation_campaign subject_campaign
            where sequence.campaign_key = subject_campaign.campaign_key || '@' || subject_campaign.version::text
              and subject_campaign.permission_purpose = 'COMMERCIAL_PROSPECTING'
          )
        )
    )
    and exists (
      select 1
      from public.sales_reactivation_campaign campaign
      join public.sales_orchestrator_control control on control.id = 'global'
      where sequence.campaign_key = campaign.campaign_key || '@' || campaign.version::text
        and campaign.status = 'ACTIVE'
        and campaign.content_status = 'APPROVED'
        and exists (
          select 1
          from public.sales_reactivation_campaign_course campaign_course
          where campaign_course.campaign_id = campaign.id
            and campaign_course.course_title = p_course_title
        )
        and control.enabled
        and not control.dry_run
        and not control.kill_switch
        and extract(hour from now() at time zone control.timezone)::integer >= control.send_window_start
        and extract(hour from now() at time zone control.timezone)::integer < control.send_window_end
        and public.sales_count_sent_messages(now(), control.timezone)
          + public.sales_count_reserved_sends(now(), control.timezone) < control.daily_limit
        and exists (
          select 1
          from public.lead_contact_permission_event permission
          where permission.id = (
            select latest.id
            from public.lead_contact_permission_event latest
            where latest.lead_id = sequence.lead_id
            order by latest.occurred_at desc, latest.id desc
            limit 1
          )
            and permission.status = 'APPROVED'
            and permission.purpose = campaign.permission_purpose
            and (permission.expires_at is null or permission.expires_at > now())
        )
    );
  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$$;
create or replace function public.sales_reactivation_metrics(
  p_campaign_key varchar,
  p_from timestamptz,
  p_to timestamptz
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_campaign public.sales_reactivation_campaign%rowtype;
  v_sequence_key text;
  v_decisions jsonb;
  v_rejected_by_reason jsonb;
  v_events jsonb;
  v_sent_by_step jsonb;
  v_interrupted bigint;
  v_tool_failures bigint;
begin
  if nullif(trim(p_campaign_key), '') is null
    or p_from is null
    or p_to is null
    or p_from >= p_to
    or p_to - p_from > interval '366 days' then
    raise exception 'Período de métricas inválido.' using errcode = 'P0001';
  end if;

  select * into v_campaign
  from public.sales_reactivation_campaign
  where campaign_key = p_campaign_key
  order by version desc
  limit 1;
  if v_campaign.id is null then
    raise exception 'Campanha não encontrada.' using errcode = 'P0002';
  end if;
  v_sequence_key := v_campaign.campaign_key || '@' || v_campaign.version::text;

  select jsonb_build_object(
    'eligible', count(*) filter (where decision = 'ELIGIBLE'),
    'rejected', count(*) filter (where decision = 'REJECTED')
  ) into v_decisions
  from public.sales_reactivation_decision
  where campaign_id = v_campaign.id
    and decided_at >= p_from
    and decided_at < p_to;

  select coalesce(jsonb_object_agg(reason_code, reason_count), '{}'::jsonb)
  into v_rejected_by_reason
  from (
    select reason_code, count(*) as reason_count
    from public.sales_reactivation_decision decision_event,
      unnest(decision_event.reason_codes) reason_code
    where decision_event.campaign_id = v_campaign.id
      and decision_event.decision = 'REJECTED'
      and decision_event.decided_at >= p_from
      and decision_event.decided_at < p_to
    group by reason_code
    order by reason_code
  ) reason_counts;

  select coalesce(jsonb_object_agg(event_type, event_count), '{}'::jsonb)
  into v_events
  from (
    select interaction.event_type, count(*) as event_count
    from (
      select event_type, sequence_id, occurred_at
      from public.lead_interaction where event_type <> 'SENT' or message_id is null
      union all
      select 'SENT', message.sequence_id, min(sent.occurred_at)
      from public.lead_interaction sent
      join public.lead_email_message message on message.id = sent.message_id
      where sent.event_type = 'SENT'
      group by message.id, message.sequence_id
    ) interaction
    join public.lead_email_sequence sequence on sequence.id = interaction.sequence_id
    where sequence.campaign_key = v_sequence_key
      and interaction.occurred_at >= p_from
      and interaction.occurred_at < p_to
    group by interaction.event_type
    order by interaction.event_type
  ) event_counts;

  select coalesce(jsonb_object_agg(step_index::text, sent_count), '{}'::jsonb)
  into v_sent_by_step
  from (
    select step.step_index, count(*) as sent_count
    from (
      select message_id, min(occurred_at) as occurred_at
      from public.lead_interaction
      where event_type = 'SENT' and message_id is not null
      group by message_id
    ) interaction
    join public.lead_email_message message on message.id = interaction.message_id
    join public.lead_email_sequence_step step on step.id = message.sequence_step_id
    join public.lead_email_sequence sequence on sequence.id = step.sequence_id
    where sequence.campaign_key = v_sequence_key
      and interaction.occurred_at >= p_from
      and interaction.occurred_at < p_to
    group by step.step_index
    order by step.step_index
  ) step_counts;

  select count(*) into v_interrupted
  from public.lead_email_sequence
  where campaign_key = v_sequence_key
    and status = 'INTERRUPTED'
    and interrupted_at >= p_from
    and interrupted_at < p_to;

  select count(*) into v_tool_failures
  from public.sales_send_attempt attempt
  join public.lead_email_sequence_step step on step.id = attempt.sequence_step_id
  join public.lead_email_sequence sequence on sequence.id = step.sequence_id
  where sequence.campaign_key = v_sequence_key
    and attempt.status in ('RETRYABLE_FAILED', 'PERMANENT_FAILED', 'AMBIGUOUS')
    and attempt.started_at >= p_from
    and attempt.started_at < p_to;

  return jsonb_build_object(
    'campaign', jsonb_build_object(
      'key', v_campaign.campaign_key,
      'version', v_campaign.version,
      'policyVersion', v_campaign.policy_version,
      'templateVersion', v_campaign.template_version
    ),
    'period', jsonb_build_object('from', p_from, 'to', p_to, 'timezone', v_campaign.timezone),
    'decisions', v_decisions,
    'rejectedByReason', v_rejected_by_reason,
    'events', v_events,
    'sentByStep', v_sent_by_step,
    'positiveReplies', null,
    'positiveReplyClassificationCoverage', 0,
    'interruptedSequences', v_interrupted,
    'toolFailures', v_tool_failures
  );
end;
$$;
alter table public.sales_orchestrator_control_event
  drop constraint sales_orchestrator_control_action_chk;
alter table public.sales_orchestrator_control_event
  add constraint sales_orchestrator_control_action_chk
  check (action in ('DRY_RUN', 'PAUSE', 'RESUME', 'SET_LIMIT'));
create or replace function public.sales_set_daily_limit(
  p_daily_limit integer,
  p_actor_id varchar,
  p_approval_reference varchar,
  p_idempotency_key varchar
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_control public.sales_orchestrator_control%rowtype;
  v_existing public.sales_orchestrator_control_event%rowtype;
  v_previous jsonb;
  v_new jsonb;
begin
  if p_daily_limit is null or p_daily_limit not between 1 and 500
    or nullif(trim(p_actor_id), '') is null
    or length(trim(coalesce(p_approval_reference, ''))) < 12
    or nullif(trim(p_idempotency_key), '') is null then
    raise exception 'Alteração de limite inválida ou sem aprovação.' using errcode = 'P0001';
  end if;
  select * into v_control from public.sales_orchestrator_control where id = 'global' for update;
  if v_control.id is null then
    raise exception 'Controle global não encontrado.' using errcode = 'P0002';
  end if;
  select * into v_existing from public.sales_orchestrator_control_event
  where idempotency_key = p_idempotency_key;
  if v_existing.id is not null then
    if v_existing.action <> 'SET_LIMIT'
      or (v_existing.new_state ->> 'daily_limit')::integer is distinct from p_daily_limit then
      raise exception 'Chave de idempotência reutilizada com outro comando.' using errcode = 'P0001';
    end if;
    return true;
  end if;

  v_previous := jsonb_build_object(
    'enabled', v_control.enabled, 'dry_run', v_control.dry_run,
    'kill_switch', v_control.kill_switch, 'daily_limit', v_control.daily_limit,
    'batch_limit', v_control.batch_limit
  );
  update public.sales_orchestrator_control
  set daily_limit = p_daily_limit, updated_at = now(), updated_by = left(trim(p_actor_id), 120)
  where id = 'global';
  v_new := v_previous || jsonb_build_object('daily_limit', p_daily_limit);
  insert into public.sales_orchestrator_control_event (
    action, previous_state, new_state, actor_id, approval_reference, idempotency_key
  ) values (
    'SET_LIMIT', v_previous, v_new, left(trim(p_actor_id), 120),
    trim(p_approval_reference), p_idempotency_key
  );
  return true;
end;
$$;
revoke all on function public.sales_count_sent_messages(timestamptz, text) from public, anon, authenticated;
revoke all on function public.sales_count_reserved_sends(timestamptz, text) from public, anon, authenticated;
revoke all on function public.sales_set_daily_limit(integer, varchar, varchar, varchar) from public, anon, authenticated;
grant execute on function public.sales_count_sent_messages(timestamptz, text) to service_role;
grant execute on function public.sales_count_reserved_sends(timestamptz, text) to service_role;
grant execute on function public.sales_set_daily_limit(integer, varchar, varchar, varchar) to service_role;
commit

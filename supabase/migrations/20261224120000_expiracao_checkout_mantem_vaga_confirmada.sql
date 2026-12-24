-- Inscrição confirmada pelo admin com checkout em aberto não perde a vaga quando
-- o checkout vence, nem ocupa duas se o pagamento chegar depois.
-- Redefine as duas funções a partir das versões vigentes; o resto não muda.
begin;
set local lock_timeout = '5s';

create or replace function public.limpar_checkouts_asaas_expirados()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_count integer := 0;
  v_payment record;
begin
  for v_payment in
    select p.id, p.inscricao_id, i.turma_id
    from public.pagamento p
    join public.inscricao i on i.id = p.inscricao_id
    where p.gateway = 'ASAAS'
      and p.status = 'Pendente'
      and p.gateway_status in ('CREATING', 'CREATION_UNKNOWN', 'ACTIVE')
      and p.checkout_expires_at < now()
    for update of p, i
  loop
    update public.pagamento
       set gateway_status = 'EXPIRED', status = 'Cancelado'
     where id = v_payment.id
       and gateway_status in ('CREATING', 'CREATION_UNKNOWN', 'ACTIVE');
    update public.inscricao
       set status_inscricao = 'Cancelada', status_pagamento = 'Cancelado'
     where id = v_payment.inscricao_id
       and status_inscricao = 'AguardandoPagamento';
    -- Só libera a vaga de quem foi de fato cancelado agora.
    if found then
      update public.turma
         set vagas_preenchidas = greatest(0, vagas_preenchidas - 1)
       where id = v_payment.turma_id
         and vagas_preenchidas > 0;
    end if;
    v_count := v_count + 1;
  end loop;

  perform public.anonimizar_checkouts_asaas_abandonados();
  return v_count;
end;
$$;

create or replace function public.processar_evento_checkout_asaas(
  p_event_id varchar,
  p_event_type varchar,
  p_gateway_ref varchar,
  p_external_reference uuid,
  p_normalized_hash varchar,
  p_event_created_at timestamptz default null,
  p_valor numeric default null,
  p_forma_pagamento public.forma_pagamento default null,
  p_parcelas integer default null
)
returns table (
  event_status varchar(24),
  payment_gateway_status varchar(32),
  processed boolean,
  duplicate boolean
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_event public.pagamento_gateway_evento%rowtype;
  v_payment_count integer;
  v_pagamento_id uuid;
  v_pagamento public.pagamento%rowtype;
  v_inscricao public.inscricao%rowtype;
  v_reserved_id varchar(80);
  v_cancelled_id varchar(80);
  v_is_duplicate boolean := false;
  v_error text;
begin
  if trim(coalesce(p_event_id, '')) = '' or char_length(p_event_id) > 255 then
    raise exception 'ID de evento inválido.' using errcode = 'P0001';
  end if;
  if p_event_type not in (
    'CHECKOUT_CREATED', 'CHECKOUT_PAID', 'CHECKOUT_CANCELED', 'CHECKOUT_EXPIRED'
  ) then
    raise exception 'Tipo de evento de checkout inválido.' using errcode = 'P0001';
  end if;
  if p_normalized_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Hash normalizado inválido.' using errcode = 'P0001';
  end if;
  if p_forma_pagamento is not null and p_forma_pagamento not in ('Pix', 'Cartao') then
    raise exception 'Forma de pagamento não conciliável para o Asaas.' using errcode = 'P0001';
  end if;
  if p_parcelas is not null and p_parcelas not between 1 and 12 then
    raise exception 'Parcelas devem estar entre 1 e 12.' using errcode = 'P0001';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('ASAAS:' || p_event_id, 0));

  insert into public.pagamento_gateway_evento (
    gateway,
    gateway_event_id,
    event_type,
    gateway_ref,
    normalized_hash,
    event_created_at
  ) values (
    'ASAAS',
    p_event_id,
    p_event_type,
    nullif(trim(coalesce(p_gateway_ref, '')), ''),
    p_normalized_hash,
    p_event_created_at
  )
  on conflict (gateway, gateway_event_id) do nothing;

  get diagnostics v_payment_count = row_count;
  v_is_duplicate := v_payment_count = 0;

  select e.* into v_event
  from public.pagamento_gateway_evento e
  where e.gateway = 'ASAAS' and e.gateway_event_id = p_event_id
  for update;

  if v_event.normalized_hash <> p_normalized_hash
    or v_event.event_type <> p_event_type
    or v_event.gateway_ref is distinct from nullif(trim(coalesce(p_gateway_ref, '')), '') then
    raise exception 'Evento duplicado recebido com conteúdo divergente.' using errcode = 'P0004';
  end if;

  if v_event.processing_status = 'PROCESSED' then
    return query select
      'PROCESSED'::varchar(24),
      (select p.gateway_status from public.pagamento p where p.id = v_event.pagamento_id),
      true,
      true;
    return;
  end if;

  select count(distinct p.id)::integer, min(p.id::text)::uuid
    into v_payment_count, v_pagamento_id
  from public.pagamento p
  where p.gateway = 'ASAAS'
    and (
      (p_external_reference is not null and p.id = p_external_reference)
      or (
        nullif(trim(coalesce(p_gateway_ref, '')), '') is not null
        and p.gateway_ref = nullif(trim(coalesce(p_gateway_ref, '')), '')
      )
    );

  if v_payment_count <> 1 then
    v_error := case
      when v_payment_count = 0 then 'Pagamento não encontrado para o evento.'
      else 'Referências do evento apontam para pagamentos distintos.'
    end;
    update public.pagamento_gateway_evento e
       set processing_status = 'RETRYABLE_ERROR', processing_error = v_error
     where e.id = v_event.id;
    return query select
      'RETRYABLE_ERROR'::varchar(24), null::varchar(32), false, v_is_duplicate;
    return;
  end if;

  select p.* into v_pagamento
  from public.pagamento p
  where p.id = v_pagamento_id
  for update;

  if v_pagamento.gateway_ref is not null
    and nullif(trim(coalesce(p_gateway_ref, '')), '') is not null
    and v_pagamento.gateway_ref <> p_gateway_ref then
    update public.pagamento_gateway_evento e
       set processing_status = 'RETRYABLE_ERROR',
           processing_error = 'Checkout diverge do pagamento localizado.'
     where e.id = v_event.id;
    return query select
      'RETRYABLE_ERROR'::varchar(24), v_pagamento.gateway_status, false, v_is_duplicate;
    return;
  end if;

  if v_pagamento.gateway_ref is null and nullif(trim(coalesce(p_gateway_ref, '')), '') is not null then
    update public.pagamento p
       set gateway_ref = p_gateway_ref
     where p.id = v_pagamento.id;
    v_pagamento.gateway_ref := p_gateway_ref;
  end if;

  update public.pagamento_gateway_evento e
     set pagamento_id = v_pagamento.id,
         processing_status = 'RECEIVED',
         processing_error = null
   where e.id = v_event.id;

  select i.* into v_inscricao
  from public.inscricao i
  where i.id = v_pagamento.inscricao_id
  for update;

  -- Serializa a leitura de datas com alterações concorrentes da turma.
  if p_event_type = 'CHECKOUT_PAID' then
    perform 1 from public.turma t where t.id = v_inscricao.turma_id for update;
  end if;

  if p_event_type = 'CHECKOUT_CREATED' then
    if v_pagamento.gateway_status in ('CREATING', 'CREATION_UNKNOWN') then
      update public.pagamento p set gateway_status = 'ACTIVE' where p.id = v_pagamento.id;
      v_pagamento.gateway_status := 'ACTIVE';
    elsif v_pagamento.gateway_status in ('ACTIVE', 'PAID', 'MANUAL_REVIEW') then
      null; -- Evento atrasado ou repetido: monotônico, sem regressão.
    else
      v_error := 'CHECKOUT_CREATED não permitido a partir de ' || v_pagamento.gateway_status || '.';
    end if;

  elsif p_event_type in ('CHECKOUT_CANCELED', 'CHECKOUT_EXPIRED') then
    if v_pagamento.gateway_status in ('CREATION_UNKNOWN', 'ACTIVE') then
      update public.pagamento p
         set gateway_status = case
           when p_event_type = 'CHECKOUT_CANCELED' then 'CANCELED'
           else 'EXPIRED'
         end
       where p.id = v_pagamento.id;
      v_pagamento.gateway_status := case
        when p_event_type = 'CHECKOUT_CANCELED' then 'CANCELED'
        else 'EXPIRED'
      end;

      update public.inscricao i
         set status_inscricao = 'Cancelada',
             cancelled_at = coalesce(i.cancelled_at, now())
       where i.id = v_inscricao.id
         and i.status_inscricao = 'AguardandoPagamento'
      returning i.id into v_cancelled_id;

      if v_cancelled_id is not null then
        update public.turma t
           set vagas_preenchidas = greatest(0, t.vagas_preenchidas - 1)
         where t.id = v_inscricao.turma_id;
      end if;
    elsif v_pagamento.gateway_status in ('PAID', 'MANUAL_REVIEW') then
      null; -- Cancelamento/expiração tardio nunca reverte pagamento.
    elsif (
      p_event_type = 'CHECKOUT_CANCELED' and v_pagamento.gateway_status = 'CANCELED'
    ) or (
      p_event_type = 'CHECKOUT_EXPIRED' and v_pagamento.gateway_status = 'EXPIRED'
    ) then
      null;
    else
      v_error := p_event_type || ' não permitido a partir de ' || v_pagamento.gateway_status || '.';
    end if;

  elsif p_event_type = 'CHECKOUT_PAID' then
    if p_valor is null or p_valor <> v_pagamento.valor then
      v_error := 'Valor pago não confere com o valor autoritativo.';
    elsif v_pagamento.gateway_status in ('ACTIVE', 'CREATION_UNKNOWN', 'CANCELED', 'EXPIRED')
      and not exists (
        select 1 from public.turma t
        where t.id = v_inscricao.turma_id
          and public.turma_periodo_inscricao_vigente(t.modalidade, t.data_inicio, t.data_fim)
      ) then
      -- Pagamento recebido após o fim: preservar o financeiro para conciliação.
      -- Não confirmar a inscrição nem readquirir vaga. Reservas anteriores ficam
      -- intactas para a revisão operacional, sem compensação automática duplicada.
      update public.pagamento p
         set gateway_status = 'MANUAL_REVIEW',
             status = 'Pago',
             data_pagamento = coalesce(p_event_created_at, now()),
             forma_pagamento = p_forma_pagamento,
             parcelas = p_parcelas
       where p.id = v_pagamento.id;
      update public.inscricao i
         set status_pagamento = 'Pago',
             valor_pago = v_pagamento.valor,
             forma_pagamento = p_forma_pagamento
       where i.id = v_inscricao.id;
      v_pagamento.gateway_status := 'MANUAL_REVIEW';
    elsif v_pagamento.gateway_status in ('ACTIVE', 'CREATION_UNKNOWN') then
      if v_inscricao.status_inscricao <> 'AguardandoPagamento' then
        v_error := 'Inscrição não está aguardando pagamento.';
      else
        update public.pagamento p
           set gateway_status = 'PAID',
               status = 'Pago',
               data_pagamento = coalesce(p_event_created_at, now()),
               forma_pagamento = p_forma_pagamento,
               parcelas = p_parcelas
         where p.id = v_pagamento.id;
        update public.inscricao i
           set status_inscricao = 'Confirmada',
               status_pagamento = 'Pago',
               valor_pago = v_pagamento.valor,
               forma_pagamento = p_forma_pagamento,
               cancelled_at = null
         where i.id = v_inscricao.id;
        v_pagamento.gateway_status := 'PAID';
      end if;
    elsif v_pagamento.gateway_status in ('CANCELED', 'EXPIRED') then
      -- Pagamento tardio: a vaga anterior já foi liberada. Tenta reservá-la
      -- novamente antes de confirmar; jamais ultrapassa vagas_total.
      -- Se a inscrição ainda ocupa vaga (confirmada pelo admin), não reserva
      -- outra: o pagamento segue para conciliação manual.
      update public.turma t
         set vagas_preenchidas = t.vagas_preenchidas + 1
       where t.id = v_inscricao.turma_id
         and not public.inscricao_ocupa_vaga(v_inscricao.status_inscricao)
         and t.deleted_at is null
         and t.status in ('Aberta', 'PoucasVagas')
         and public.turma_periodo_inscricao_vigente(t.modalidade, t.data_inicio, t.data_fim)
         and t.vagas_preenchidas < t.vagas_total
      returning t.id into v_reserved_id;

      if v_reserved_id is not null then
        update public.pagamento p
           set gateway_status = 'PAID',
               status = 'Pago',
               data_pagamento = coalesce(p_event_created_at, now()),
               forma_pagamento = p_forma_pagamento,
               parcelas = p_parcelas
         where p.id = v_pagamento.id;
        update public.inscricao i
           set status_inscricao = 'Confirmada',
               status_pagamento = 'Pago',
               valor_pago = v_pagamento.valor,
               forma_pagamento = p_forma_pagamento,
               cancelled_at = null
         where i.id = v_inscricao.id;
        v_pagamento.gateway_status := 'PAID';
      else
        update public.pagamento p
           set gateway_status = 'MANUAL_REVIEW',
               status = 'Pago',
               data_pagamento = coalesce(p_event_created_at, now()),
               forma_pagamento = p_forma_pagamento,
               parcelas = p_parcelas
         where p.id = v_pagamento.id;
        update public.inscricao i
           set status_pagamento = 'Pago',
               valor_pago = v_pagamento.valor,
               forma_pagamento = p_forma_pagamento
         where i.id = v_inscricao.id;
        v_pagamento.gateway_status := 'MANUAL_REVIEW';
      end if;
    elsif v_pagamento.gateway_status in ('PAID', 'MANUAL_REVIEW') then
      null;
    else
      v_error := 'CHECKOUT_PAID não permitido a partir de ' || v_pagamento.gateway_status || '.';
    end if;
  end if;

  if v_error is not null then
    update public.pagamento_gateway_evento e
       set processing_status = 'RETRYABLE_ERROR',
           processing_error = v_error,
           processed_at = null
     where e.id = v_event.id;
    return query select
      'RETRYABLE_ERROR'::varchar(24), v_pagamento.gateway_status, false, v_is_duplicate;
    return;
  end if;

  update public.pagamento_gateway_evento e
     set processing_status = 'PROCESSED',
         processing_error = null,
         processed_at = now()
   where e.id = v_event.id;

  return query select
    'PROCESSED'::varchar(24), v_pagamento.gateway_status, true, v_is_duplicate;
end;
$$;

-- CREATE OR REPLACE preserva ACLs; reassert explícito de defesa em profundidade.
revoke all on function public.limpar_checkouts_asaas_expirados() from public, anon, authenticated;
grant execute on function public.limpar_checkouts_asaas_expirados() to service_role;
revoke execute on function public.processar_evento_checkout_asaas(varchar, varchar, varchar, uuid, varchar, timestamptz, numeric, public.forma_pagamento, integer) from public, anon, authenticated;
grant execute on function public.processar_evento_checkout_asaas(varchar, varchar, varchar, uuid, varchar, timestamptz, numeric, public.forma_pagamento, integer) to service_role;

commit;

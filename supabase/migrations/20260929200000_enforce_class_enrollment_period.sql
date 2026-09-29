-- ECC F07 / story 2026-09-29-auditoria-ecc-remediacao-p1-integridade-comercial.
-- Mudança aditiva de contrato, sem alteração de linhas, datas ou vagas existentes.
-- Preserva assinaturas, locks, idempotência e segurança das RPCs vigentes.
-- Roll-forward em caso de regressão: não reabrir grants públicos nem apagar dados.
begin;
set local lock_timeout = '5s';

-- O instante explícito permite testar a virada de dia; RPCs de escrita sempre
-- omitem esse argumento e usam o relógio do banco, nunca uma data do cliente.
create or replace function public.turma_periodo_inscricao_vigente(
  p_modalidade public.modalidade_curso,
  p_data_inicio date,
  p_data_fim date,
  p_referencia timestamptz default statement_timestamp()
)
returns boolean
language sql
stable
set search_path = pg_catalog, public
as $$
  select coalesce(
    p_modalidade is not null and p_data_inicio is not null and p_referencia is not null
    and (
      (p_modalidade = 'Gravado' and p_data_fim is null)
      or coalesce(p_data_fim, p_data_inicio) >= (p_referencia at time zone 'America/Sao_Paulo')::date
    ),
    false
  );
$$;

comment on function public.turma_periodo_inscricao_vigente(public.modalidade_curso, date, date, timestamptz) is
  'F07: fim civil inclusivo em America/Sao_Paulo; Gravado sem fim é contínuo. Não valida status/capacidade. Instante opcional somente para testes do predicado; RPCs usam o relógio do banco.';
revoke execute on function public.turma_periodo_inscricao_vigente(public.modalidade_curso, date, date, timestamptz) from public, anon, authenticated;
grant execute on function public.turma_periodo_inscricao_vigente(public.modalidade_curso, date, date, timestamptz) to service_role;
create or replace function public.registrar_inscricao_publica(
  p_nome_completo   varchar,
  p_email           varchar,
  p_cpf             varchar,
  p_telefone        varchar,
  p_cargo           varchar,
  p_orgao           varchar,
  p_tipo_aluno      public.tipo_aluno,
  p_turma_id        varchar(80),
  p_tipo_inscricao  varchar,
  p_forma_pagamento public.forma_pagamento,
  p_observacoes     text default null
)
returns varchar(80)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_aluno_id varchar(80);
  v_inscricao_id varchar(80);
  v_reserved_id varchar(80);
  v_turma_status public.status_turma;
  v_turma_deleted timestamptz;
  v_turma_temporalmente_elegivel boolean;
begin
  -- Reserva atômica: capacidade, status e prazo são revalidados no mesmo UPDATE.
  update public.turma
     set vagas_preenchidas = vagas_preenchidas + 1
   where id = p_turma_id
     and deleted_at is null
     and status in ('Aberta', 'PoucasVagas')
     and public.turma_periodo_inscricao_vigente(modalidade, data_inicio, data_fim)
     and vagas_preenchidas < vagas_total
  returning id into v_reserved_id;

  if v_reserved_id is null then
    select status, deleted_at,
           public.turma_periodo_inscricao_vigente(modalidade, data_inicio, data_fim)
      into v_turma_status, v_turma_deleted, v_turma_temporalmente_elegivel
      from public.turma
     where id = p_turma_id
     limit 1;

    if not found or v_turma_deleted is not null then
      raise exception 'Turma não encontrada.' using errcode = 'P0001';
    end if;

    if not v_turma_temporalmente_elegivel then
      raise exception 'Turma encerrada para inscrição.' using errcode = 'P0002';
    end if;

    if v_turma_status not in ('Aberta', 'PoucasVagas') then
      raise exception 'Turma não está disponível para inscrição (status: %).', v_turma_status
        using errcode = 'P0002';
    end if;

    raise exception 'Turma sem vagas disponíveis.' using errcode = 'P0003';
  end if;

  -- Upsert aluno por email (case-insensitive).
  --
  -- REC-106/FND-02/FR-04: quando o e-mail já corresponde a um aluno
  -- existente, a função REUSA v_aluno_id para a nova inscrição, mas NÃO
  -- sobrescreve nenhum campo de PII do aluno já cadastrado. O e-mail sozinho
  -- não é prova de identidade — sem um mecanismo de verificação (fora do
  -- escopo desta story), qualquer diferença entre o payload recebido e os
  -- dados já cadastrados é silenciosamente ignorada para esse aluno.
  select id
    into v_aluno_id
    from public.aluno
   where lower(email) = lower(p_email)
     and deleted_at is null
   limit 1;

  if v_aluno_id is null then
    insert into public.aluno (
      nome_completo,
      email,
      cpf,
      telefone,
      cargo,
      orgao,
      tipo_aluno
    )
    values (
      p_nome_completo,
      p_email,
      nullif(p_cpf, ''),
      nullif(p_telefone, ''),
      nullif(p_cargo, ''),
      nullif(p_orgao, ''),
      p_tipo_aluno
    )
    returning id into v_aluno_id;
  end if;

  -- Verificar inscrição duplicada. Se disparar, a exceção não tratada
  -- aborta toda a transação da chamada e desfaz também a reserva de vaga
  -- feita acima (nenhuma vaga é consumida por uma tentativa duplicada).
  if exists (
    select 1
      from public.inscricao
     where aluno_id = v_aluno_id
       and turma_id = p_turma_id
       and status_inscricao not in ('Cancelada')
  ) then
    raise exception 'Aluno já possui inscrição ativa nesta turma.' using errcode = 'P0004';
  end if;

  insert into public.inscricao (
    aluno_id,
    turma_id,
    status_inscricao,
    status_pagamento,
    forma_pagamento,
    tipo_inscricao,
    observacoes
  )
  values (
    v_aluno_id,
    p_turma_id,
    'Pendente',
    'Pendente',
    null,
    p_tipo_inscricao,
    p_observacoes
  )
  returning codigo_confirmacao into v_inscricao_id;

  return v_inscricao_id;
end;
$$;

create or replace function public.admin_criar_inscricao(
  p_nome_completo varchar,
  p_email varchar,
  p_cpf varchar,
  p_telefone varchar,
  p_cargo varchar,
  p_orgao varchar,
  p_tipo_aluno public.tipo_aluno,
  p_turma_id varchar(80),
  p_tipo_inscricao varchar,
  p_forma_pagamento public.forma_pagamento,
  p_observacoes text default null,
  p_status public.status_inscricao default 'AguardandoPagamento'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_aluno_id varchar(80);
  v_inscricao_id varchar(80);
  v_codigo varchar(80);
begin
  if p_status not in ('Pendente', 'AguardandoPagamento', 'Confirmada', 'Cancelada', 'Concluida') then
    raise exception 'Status de inscrição inválido.' using errcode = '22023';
  end if;

  update public.turma
     set vagas_preenchidas = vagas_preenchidas + 1
   where id = p_turma_id
     and deleted_at is null
     and status in ('Aberta', 'PoucasVagas')
     and public.turma_periodo_inscricao_vigente(modalidade, data_inicio, data_fim)
     and vagas_preenchidas < vagas_total;
  if not found then
    raise exception 'Turma sem vagas disponíveis ou indisponível.' using errcode = 'P0003';
  end if;

  select id into v_aluno_id
    from public.aluno
   where lower(email) = lower(p_email)
     and deleted_at is null
   limit 1;

  if v_aluno_id is null then
    insert into public.aluno (nome_completo, email, cpf, telefone, cargo, orgao, tipo_aluno)
    values (p_nome_completo, p_email, nullif(p_cpf, ''), nullif(p_telefone, ''), nullif(p_cargo, ''), nullif(p_orgao, ''), p_tipo_aluno)
    returning id into v_aluno_id;
  end if;

  if exists (
    select 1 from public.inscricao
     where aluno_id = v_aluno_id and turma_id = p_turma_id and status_inscricao <> 'Cancelada'
  ) then
    raise exception 'Aluno já possui inscrição ativa nesta turma.' using errcode = 'P0004';
  end if;

  insert into public.inscricao (aluno_id, turma_id, status_inscricao, status_pagamento, forma_pagamento, tipo_inscricao, observacoes)
  values (v_aluno_id, p_turma_id, p_status, 'Pendente', p_forma_pagamento, p_tipo_inscricao, p_observacoes)
  returning id, codigo_confirmacao into v_inscricao_id, v_codigo;

  return jsonb_build_object(
    'id', v_inscricao_id,
    'codigo_confirmacao', v_codigo,
    'status', p_status,
    'forma_pagamento', p_forma_pagamento,
    'aluno_id', v_aluno_id,
    'turma_id', p_turma_id
  );
end;
$$;

create or replace function public.iniciar_checkout_asaas_dp_zero(
  p_idempotency_key uuid,
  p_nome_completo varchar,
  p_email varchar,
  p_cpf varchar,
  p_telefone varchar,
  p_minutes_to_expire integer default 30
)
returns table (
  aluno_id varchar(80),
  inscricao_id varchar(80),
  pagamento_id uuid,
  gateway_status varchar(32),
  idempotency_key uuid,
  created boolean
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_nome varchar(180) := trim(coalesce(p_nome_completo, ''));
  v_email varchar(180) := lower(trim(coalesce(p_email, '')));
  v_cpf varchar(20) := regexp_replace(coalesce(p_cpf, ''), '[^0-9]', '', 'g');
  v_telefone varchar(30) := regexp_replace(coalesce(p_telefone, ''), '[^0-9]', '', 'g');
  v_request_hash varchar(64);
  v_existing record;
  v_email_count integer;
  v_cpf_count integer;
  v_email_aluno_id varchar(80);
  v_cpf_aluno_id varchar(80);
  v_aluno_id varchar(80);
  v_turma_id varchar(80);
  v_inscricao_id varchar(80);
  v_pagamento_id uuid;
  v_reserved_id varchar(80);
begin
  if p_idempotency_key is null then
    raise exception 'Chave de idempotência é obrigatória.' using errcode = 'P0001';
  end if;
  if v_nome = '' or char_length(v_nome) > 180 then
    raise exception 'Nome inválido.' using errcode = 'P0001';
  end if;
  if v_email = '' or char_length(v_email) > 180 or position('@' in v_email) <= 1 then
    raise exception 'E-mail inválido.' using errcode = 'P0001';
  end if;
  if char_length(v_cpf) <> 11 then
    raise exception 'CPF inválido.' using errcode = 'P0001';
  end if;
  if char_length(v_telefone) < 10 or char_length(v_telefone) > 13 then
    raise exception 'Telefone inválido.' using errcode = 'P0001';
  end if;
  if p_minutes_to_expire is null or p_minutes_to_expire not between 10 and 1440 then
    raise exception 'Expiração do checkout deve estar entre 10 e 1440 minutos.' using errcode = 'P0001';
  end if;

  v_request_hash := encode(
    extensions.digest(
      concat_ws(
        chr(31),
        p_idempotency_key::text,
        'departamento-pessoal-do-zero',
        v_nome,
        v_email,
        v_cpf,
        v_telefone
      ),
      'sha256'
    ),
    'hex'
  );

  -- Serializa chamadas concorrentes com a mesma chave antes de qualquer vaga.
  perform pg_advisory_xact_lock(hashtextextended(p_idempotency_key::text, 0));

  select
    p.inscricao_id,
    p.id,
    p.gateway_status,
    p.request_hash,
    i.aluno_id
  into v_existing
  from public.pagamento p
  join public.inscricao i on i.id = p.inscricao_id
  where p.gateway = 'ASAAS'
    and p.idempotency_key = p_idempotency_key
  for update of p, i;

  if found then
    if v_existing.request_hash <> v_request_hash then
      raise exception 'Chave de idempotência já utilizada com payload diferente.'
        using errcode = 'P0004';
    end if;

    return query select
      v_existing.aluno_id::varchar(80),
      v_existing.inscricao_id::varchar(80),
      v_existing.id::uuid,
      v_existing.gateway_status::varchar(32),
      p_idempotency_key,
      false;
    return;
  end if;

  select count(*)::integer, min(a.id)
    into v_email_count, v_email_aluno_id
  from public.aluno a
  where a.deleted_at is null and lower(a.email) = v_email;

  select count(*)::integer, min(a.id)
    into v_cpf_count, v_cpf_aluno_id
  from public.aluno a
  where a.deleted_at is null and a.cpf = v_cpf;

  if v_email_count = 0 and v_cpf_count = 0 then
    insert into public.aluno (
      nome_completo, email, cpf, telefone, tipo_aluno
    ) values (
      v_nome, v_email, v_cpf, v_telefone, 'PF'
    ) returning id into v_aluno_id;
  elsif v_email_count = 1
    and v_cpf_count = 1
    and v_email_aluno_id = v_cpf_aluno_id then
    -- Identidade consistente: reutiliza sem sobrescrever qualquer PII.
    v_aluno_id := v_email_aluno_id;
  elsif v_email_count > 1 or v_cpf_count > 1 then
    raise exception 'Identidade ambígua para e-mail ou CPF.' using errcode = 'P0004';
  else
    raise exception 'Conflito entre e-mail e CPF informados.' using errcode = 'P0004';
  end if;

  select t.id
    into v_turma_id
  from public.turma t
  join public.curso c on c.id = t.curso_id
  where c.slug = 'departamento-pessoal-do-zero'
    and c.deleted_at is null
    and t.deleted_at is null
    and t.modalidade = 'Gravado'
    and t.status in ('Aberta', 'PoucasVagas')
    and t.preco_turma = 297.00
    and public.turma_periodo_inscricao_vigente(t.modalidade, t.data_inicio, t.data_fim)
    and t.vagas_preenchidas < t.vagas_total
  order by t.data_inicio asc nulls last, t.id asc
  limit 1;

  if v_turma_id is null then
    raise exception 'Nenhuma turma gravada de R$ 297 disponível para o produto.'
      using errcode = 'P0003';
  end if;

  update public.turma t
     set vagas_preenchidas = t.vagas_preenchidas + 1
   where t.id = v_turma_id
     and t.deleted_at is null
     and t.modalidade = 'Gravado'
     and t.status in ('Aberta', 'PoucasVagas')
     and t.preco_turma = 297.00
     and public.turma_periodo_inscricao_vigente(t.modalidade, t.data_inicio, t.data_fim)
     and t.vagas_preenchidas < t.vagas_total
  returning t.id into v_reserved_id;

  if v_reserved_id is null then
    raise exception 'Turma sem vagas disponíveis.' using errcode = 'P0003';
  end if;

  insert into public.inscricao (
    aluno_id,
    turma_id,
    status_inscricao,
    status_pagamento,
    valor_pago,
    forma_pagamento,
    tipo_inscricao,
    observacoes
  ) values (
    v_aluno_id,
    v_turma_id,
    'AguardandoPagamento',
    'Pendente',
    0,
    null,
    'Pessoa física',
    'Checkout Asaas — Departamento Pessoal do Zero'
  ) returning id into v_inscricao_id;

  insert into public.pagamento (
    inscricao_id,
    valor,
    forma_pagamento,
    status,
    parcelas,
    gateway,
    gateway_status,
    checkout_expires_at,
    idempotency_key,
    request_hash
  ) values (
    v_inscricao_id,
    297.00,
    null,
    'Pendente',
    null,
    'ASAAS',
    'CREATING',
    now() + make_interval(mins => p_minutes_to_expire),
    p_idempotency_key,
    v_request_hash
  ) returning id into v_pagamento_id;

  return query select
    v_aluno_id,
    v_inscricao_id,
    v_pagamento_id,
    'CREATING'::varchar(32),
    p_idempotency_key,
    true;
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
      update public.turma t
         set vagas_preenchidas = t.vagas_preenchidas + 1
       where t.id = v_inscricao.turma_id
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
revoke execute on function public.registrar_inscricao_publica(varchar, varchar, varchar, varchar, varchar, varchar, public.tipo_aluno, varchar, varchar, public.forma_pagamento, text) from public, anon, authenticated;
grant execute on function public.registrar_inscricao_publica(varchar, varchar, varchar, varchar, varchar, varchar, public.tipo_aluno, varchar, varchar, public.forma_pagamento, text) to service_role;
revoke execute on function public.admin_criar_inscricao(varchar, varchar, varchar, varchar, varchar, varchar, public.tipo_aluno, varchar, varchar, public.forma_pagamento, text, public.status_inscricao) from public, anon, authenticated;
grant execute on function public.admin_criar_inscricao(varchar, varchar, varchar, varchar, varchar, varchar, public.tipo_aluno, varchar, varchar, public.forma_pagamento, text, public.status_inscricao) to service_role;
revoke execute on function public.iniciar_checkout_asaas_dp_zero(uuid, varchar, varchar, varchar, varchar, integer) from public, anon, authenticated;
grant execute on function public.iniciar_checkout_asaas_dp_zero(uuid, varchar, varchar, varchar, varchar, integer) to service_role;
revoke execute on function public.processar_evento_checkout_asaas(varchar, varchar, varchar, uuid, varchar, timestamptz, numeric, public.forma_pagamento, integer) from public, anon, authenticated;
grant execute on function public.processar_evento_checkout_asaas(varchar, varchar, varchar, uuid, varchar, timestamptz, numeric, public.forma_pagamento, integer) to service_role;

commit;

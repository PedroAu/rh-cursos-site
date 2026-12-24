-- Pré-inscrição não reserva vaga. A turma só conta inscrições em
-- AguardandoPagamento, Confirmada ou Concluida.
--
-- Ordem de implantação: aplicar esta migration ANTES de publicar a Edge
-- Function admin-resources, que passa a chamar admin_alterar_status_inscricao.
-- Entre as duas, mudanças de status feitas no admin não ajustam o contador.
begin;
set local lock_timeout = '5s';

-- Impede escrita concorrente entre a troca das funções e o ajuste dos contadores.
lock table public.turma, public.inscricao in share row exclusive mode;

create or replace function public.inscricao_ocupa_vaga(p_status public.status_inscricao)
returns boolean
language sql
immutable
set search_path = pg_catalog, public
as $$
  select p_status in ('AguardandoPagamento', 'Confirmada', 'Concluida');
$$;

revoke all on function public.inscricao_ocupa_vaga(public.status_inscricao) from public, anon, authenticated;
grant execute on function public.inscricao_ocupa_vaga(public.status_inscricao) to service_role;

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
  v_turma_disponivel varchar(80);
  v_turma_status public.status_turma;
  v_turma_deleted timestamptz;
  v_turma_temporalmente_elegivel boolean;
begin
  -- Capacidade, status e prazo são revalidados com a turma travada. A trava
  -- também serializa a checagem de duplicidade abaixo. Nenhuma vaga é reservada.
  select id
    into v_turma_disponivel
    from public.turma
   where id = p_turma_id
     and deleted_at is null
     and status in ('Aberta', 'PoucasVagas')
     and public.turma_periodo_inscricao_vigente(modalidade, data_inicio, data_fim)
     and vagas_preenchidas < vagas_total
     for no key update;

  if v_turma_disponivel is null then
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

  -- Verificar inscrição duplicada. A exceção não tratada aborta toda a
  -- transação da chamada, inclusive o aluno eventualmente criado acima.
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

  perform 1
     from public.turma
    where id = p_turma_id
      and deleted_at is null
      and status in ('Aberta', 'PoucasVagas')
      and public.turma_periodo_inscricao_vigente(modalidade, data_inicio, data_fim)
      and vagas_preenchidas < vagas_total
      for no key update;
  if not found then
    raise exception 'Turma sem vagas disponíveis ou indisponível.' using errcode = 'P0003';
  end if;

  if public.inscricao_ocupa_vaga(p_status) then
    update public.turma
       set vagas_preenchidas = vagas_preenchidas + 1
     where id = p_turma_id;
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

-- Troca de status feita pelo admin, com o contador da turma na mesma transação.
-- As funções do checkout continuam donas das próprias transições.
create or replace function public.admin_alterar_status_inscricao(
  p_inscricao_id varchar,
  p_status public.status_inscricao
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status public.status_inscricao;
  v_turma_id varchar(80);
  v_delta integer;
begin
  select status_inscricao, turma_id
    into v_status, v_turma_id
    from public.inscricao
   where id = p_inscricao_id
     for update;

  if not found then
    raise exception 'Inscrição não encontrada.' using errcode = 'RH404';
  end if;

  v_delta := public.inscricao_ocupa_vaga(p_status)::integer
           - public.inscricao_ocupa_vaga(v_status)::integer;

  -- A expiração do checkout libera a vaga por conta própria.
  if v_delta <> 0 and exists (
    select 1
      from public.pagamento
     where inscricao_id = p_inscricao_id
       and gateway = 'ASAAS'
       and gateway_status in ('CREATING', 'CREATION_UNKNOWN', 'ACTIVE')
  ) then
    raise exception 'Há um checkout de pagamento em aberto para esta inscrição. Aguarde o pagamento ou a expiração.'
      using errcode = 'RH409';
  end if;

  if v_delta = 1 then
    update public.turma
       set vagas_preenchidas = vagas_preenchidas + 1
     where id = v_turma_id
       and vagas_preenchidas < vagas_total;
    if not found then
      raise exception 'Turma sem vagas disponíveis.' using errcode = 'RH409';
    end if;
  elsif v_delta = -1 then
    update public.turma
       set vagas_preenchidas = greatest(0, vagas_preenchidas - 1)
     where id = v_turma_id;
  end if;

  update public.inscricao
     set status_inscricao = p_status
   where id = p_inscricao_id;
end;
$$;

revoke all on function public.admin_alterar_status_inscricao(varchar, public.status_inscricao)
  from public, anon, authenticated;
grant execute on function public.admin_alterar_status_inscricao(varchar, public.status_inscricao)
  to service_role;

-- CREATE OR REPLACE preserva ACLs; reassert explícito de defesa em profundidade.
revoke execute on function public.registrar_inscricao_publica(varchar, varchar, varchar, varchar, varchar, varchar, public.tipo_aluno, varchar, varchar, public.forma_pagamento, text) from public, anon, authenticated;
grant execute on function public.registrar_inscricao_publica(varchar, varchar, varchar, varchar, varchar, varchar, public.tipo_aluno, varchar, varchar, public.forma_pagamento, text) to service_role;
revoke execute on function public.admin_criar_inscricao(varchar, varchar, varchar, varchar, varchar, varchar, public.tipo_aluno, varchar, varchar, public.forma_pagamento, text, public.status_inscricao) from public, anon, authenticated;
grant execute on function public.admin_criar_inscricao(varchar, varchar, varchar, varchar, varchar, varchar, public.tipo_aluno, varchar, varchar, public.forma_pagamento, text, public.status_inscricao) to service_role;

-- Devolve as vagas que as pré-inscrições pendentes ocupavam até aqui.
update public.turma t
   set vagas_preenchidas = greatest(0, t.vagas_preenchidas - pendentes.total)
  from (
    select turma_id, count(*)::integer as total
      from public.inscricao
     where status_inscricao = 'Pendente'
     group by turma_id
  ) as pendentes
 where t.id = pendentes.turma_id;

commit;

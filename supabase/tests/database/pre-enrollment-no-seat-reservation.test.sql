-- Pré-inscrição não reserva vaga: a vaga só conta a partir de
-- AguardandoPagamento, Confirmada ou Concluida.
begin;

select plan(19);

insert into public.curso (id, titulo, slug, status)
values ('seat-course', 'Curso de vagas', 'seat-course', 'Ativo');
insert into public.turma (id, curso_id, data_inicio, data_fim, modalidade, status, vagas_total, vagas_preenchidas)
values ('seat-class', 'seat-course',
  (statement_timestamp() at time zone 'America/Sao_Paulo')::date + 7,
  (statement_timestamp() at time zone 'America/Sao_Paulo')::date + 7,
  'Online', 'Aberta', 1, 0);

create or replace function pg_temp.pre_inscrever(p_email varchar)
returns varchar
language sql
as $$
  select public.registrar_inscricao_publica('Pessoa Vaga', p_email, '', '', '', '', 'PF', 'seat-class', 'PF', null, null);
$$;

create or replace function pg_temp.inscricao_de(p_email varchar)
returns varchar
language sql
as $$
  select i.id from public.inscricao i join public.aluno a on a.id = i.aluno_id
   where a.email = p_email and i.turma_id = 'seat-class';
$$;

create or replace function pg_temp.vagas()
returns integer
language sql
as $$
  select vagas_preenchidas from public.turma where id = 'seat-class';
$$;

select lives_ok($$select pg_temp.pre_inscrever('seat-a@example.test')$$, 'primeira pré-inscrição é aceita');
select lives_ok($$select pg_temp.pre_inscrever('seat-b@example.test')$$, 'pré-inscrições podem passar da capacidade');
select is(pg_temp.vagas(), 0, 'pré-inscrição não ocupa vaga');
select throws_ok($$select pg_temp.pre_inscrever('seat-a@example.test')$$, 'P0004',
  'Aluno já possui inscrição ativa nesta turma.', 'duplicidade continua rejeitada');

select lives_ok(
  $$select public.admin_criar_inscricao('Pessoa Admin', 'seat-admin@example.test', '', '', '', '', 'PF', 'seat-class', 'PF', null, null, 'Pendente')$$,
  'admin registra pendência');
select is(pg_temp.vagas(), 0, 'pendência criada pelo admin não ocupa vaga');

select lives_ok(
  $$select public.admin_alterar_status_inscricao(pg_temp.inscricao_de('seat-a@example.test'), 'Confirmada')$$,
  'admin confirma a pré-inscrição');
select is(pg_temp.vagas(), 1, 'confirmação ocupa a vaga');
select throws_ok(
  $$select public.admin_alterar_status_inscricao(pg_temp.inscricao_de('seat-b@example.test'), 'Confirmada')$$,
  'RH409', 'Turma sem vagas disponíveis.', 'confirmação não passa da capacidade');
select throws_ok($$select pg_temp.pre_inscrever('seat-c@example.test')$$, 'P0002',
  'Turma não está disponível para inscrição (status: Encerrada).', 'turma cheia recusa pré-inscrição');

select lives_ok(
  $$select public.admin_alterar_status_inscricao(pg_temp.inscricao_de('seat-a@example.test'), 'Concluida')$$,
  'troca entre status que ocupam vaga');
select is(pg_temp.vagas(), 1, 'a mesma vaga não é contada duas vezes');

select lives_ok(
  $$select public.admin_alterar_status_inscricao(pg_temp.inscricao_de('seat-a@example.test'), 'Cancelada')$$,
  'admin cancela a inscrição');
select is(pg_temp.vagas(), 0, 'cancelamento devolve a vaga');

-- Checkout em aberto: a vaga pertence ao ciclo do pagamento até ele terminar.
update public.inscricao set status_inscricao = 'AguardandoPagamento'
 where id = pg_temp.inscricao_de('seat-b@example.test');
insert into public.pagamento (inscricao_id, valor, status, gateway, gateway_status, checkout_expires_at, idempotency_key, request_hash)
values (pg_temp.inscricao_de('seat-b@example.test'), 297, 'Pendente', 'ASAAS', 'ACTIVE',
  now() + interval '30 minutes', gen_random_uuid(), repeat('a', 64));
select throws_ok(
  $$select public.admin_alterar_status_inscricao(pg_temp.inscricao_de('seat-b@example.test'), 'Cancelada')$$,
  'RH409', 'Há um checkout de pagamento em aberto para esta inscrição. Aguarde o pagamento ou a expiração.',
  'não libera vaga de checkout em aberto');

select throws_ok($$select public.admin_alterar_status_inscricao('seat-missing', 'Confirmada')$$, 'RH404',
  'Inscrição não encontrada.', 'referência inexistente');

select ok(has_function_privilege('service_role', 'public.admin_alterar_status_inscricao(varchar,public.status_inscricao)', 'EXECUTE'),
  'service_role executa a troca de status');
select ok(not has_function_privilege('anon', 'public.admin_alterar_status_inscricao(varchar,public.status_inscricao)', 'EXECUTE'),
  'anon não executa a troca de status');
select ok(not has_function_privilege('authenticated', 'public.admin_alterar_status_inscricao(varchar,public.status_inscricao)', 'EXECUTE'),
  'authenticated não executa a troca de status');

select * from finish();
rollback;

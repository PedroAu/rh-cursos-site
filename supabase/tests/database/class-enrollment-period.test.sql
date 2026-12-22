-- F07: prazos civis, reservas atômicas e conciliação após encerramento.
begin;
select no_plan();

-- Predicado determinístico: a data da sessão não pode mover a fronteira.
set local timezone = 'Pacific/Auckland';
select ok(public.turma_periodo_inscricao_vigente('Online', '2026-08-01', '2026-09-29', '2026-09-30 02:59:59+00'), 'fim inclusivo até 23:59:59 de São Paulo');
select ok(not public.turma_periodo_inscricao_vigente('Online', '2026-08-01', '2026-09-29', '2026-09-30 03:00:00+00'), 'expira na virada civil de São Paulo');
select ok(not public.turma_periodo_inscricao_vigente('Presencial', '2026-08-01', '2026-08-02', '2026-09-29 15:00+00'), 'turma de agosto está encerrada em 29/09');
select ok(public.turma_periodo_inscricao_vigente('Online', '2026-09-01', '2026-09-30', '2026-09-29 15:00+00'), 'turma iniciada continua elegível enquanto não encerrada');
select ok(public.turma_periodo_inscricao_vigente('Presencial', '2026-09-29', null, '2026-09-29 15:00+00'), 'sem fim, início é o último dia inclusivo');
select ok(not public.turma_periodo_inscricao_vigente('Presencial', '2026-09-28', null, '2026-09-29 15:00+00'), 'sem fim, expira depois do início');
select ok(public.turma_periodo_inscricao_vigente('Gravado', '2020-01-01', null, '2026-09-29 15:00+00'), 'gravado sem fim é contínuo');
select ok(public.turma_periodo_inscricao_vigente('Gravado', '2020-01-01', '2026-09-29', '2026-09-29 15:00+00'), 'gravado com fim hoje permanece elegível');
select ok(not public.turma_periodo_inscricao_vigente('Gravado', '2020-01-01', '2026-09-28', '2026-09-29 15:00+00'), 'gravado com fim passado encerra');
select ok(not public.turma_periodo_inscricao_vigente('Online', null, null, '2026-09-29 15:00+00'), 'data ausente falha fechado');
set local timezone = 'UTC';

insert into public.curso (id, titulo, slug, status)
values ('f07-course', 'F07 Curso', 'f07-course', 'Ativo');
insert into public.turma (id, curso_id, data_inicio, data_fim, modalidade, status, vagas_total, vagas_preenchidas)
select id, 'f07-course', (statement_timestamp() at time zone 'America/Sao_Paulo')::date - 10,
  (statement_timestamp() at time zone 'America/Sao_Paulo')::date + end_offset,
  modality::public.modalidade_curso, 'Aberta', 10, 0
from (values
  ('f07-ended', -1, 'Online'),
  ('f07-today', 0, 'Presencial'),
  ('f07-running', 1, 'Online'),
  ('f07-recorded-ended', -1, 'Gravado')
) as dates(id, end_offset, modality);
insert into public.turma (id, curso_id, data_inicio, modalidade, status, vagas_total, vagas_preenchidas)
values ('f07-continuous', 'f07-course', '2020-01-01', 'Gravado', 'Aberta', 10, 0);

create function pg_temp.f07_enroll(p_email varchar, p_class varchar) returns varchar
language sql as $$
  select public.registrar_inscricao_publica('F07 Pessoa', p_email, '', '', '', '', 'PF', p_class, 'PF', null, null);
$$;
create function pg_temp.f07_admin_enroll(p_email varchar, p_class varchar) returns jsonb
language sql as $$
  select public.admin_criar_inscricao('F07 Admin', p_email, '', '', '', '', 'PF', p_class, 'PF', null, null, 'Pendente');
$$;

select throws_ok($$select pg_temp.f07_enroll('f07-denied@example.test', 'f07-ended')$$,
  'P0002', 'Turma encerrada para inscrição.', 'pré-inscrição recusa turma vencida mesmo Aberta');
select throws_ok($$select pg_temp.f07_admin_enroll('f07-admin-denied@example.test', 'f07-ended')$$,
  'P0003', 'Turma sem vagas disponíveis ou indisponível.', 'admin também não reserva turma vencida');
select throws_ok($$select pg_temp.f07_enroll('f07-recorded-denied@example.test', 'f07-recorded-ended')$$,
  'P0002', 'Turma encerrada para inscrição.', 'pré-inscrição respeita fim do gravado');
select is((select count(*)::int from public.aluno where email like 'f07%denied@example.test'), 0, 'recusas não deixam aluno órfão');
select is((select vagas_preenchidas from public.turma where id = 'f07-ended'), 0, 'recusas não consomem vaga');
select lives_ok($$select pg_temp.f07_enroll('f07-today@example.test', 'f07-today')$$, 'pré-inscrição aceita último dia');
select lives_ok($$select pg_temp.f07_admin_enroll('f07-running@example.test', 'f07-running')$$, 'admin aceita turma iniciada ainda vigente');
select lives_ok($$select pg_temp.f07_enroll('f07-continuous@example.test', 'f07-continuous')$$, 'pré-inscrição mantém gravado contínuo');
select throws_ok($$select pg_temp.f07_enroll('f07-today@example.test', 'f07-today')$$,
  'P0004', 'Aluno já possui inscrição ativa nesta turma.', 'duplicata mantém contrato anterior');
select is((select vagas_preenchidas from public.turma where id = 'f07-today'), 0, 'pré-inscrição e duplicata não ocupam vaga');

-- Produto Asaas: isola as turmas dentro desta transação, sem alterar seed persistido.
insert into public.curso (id, titulo, slug, status)
values ('f07-asaas-course', 'F07 DP Zero', 'departamento-pessoal-do-zero', 'Ativo')
on conflict (slug) do update set deleted_at = null, status = 'Ativo';
update public.turma set status = 'Encerrada'
where curso_id = (select id from public.curso where slug = 'departamento-pessoal-do-zero');
insert into public.turma (id, curso_id, data_inicio, data_fim, modalidade, status, preco_turma, vagas_total, vagas_preenchidas)
values (
  'f07-checkout-ended', (select id from public.curso where slug = 'departamento-pessoal-do-zero'),
  (statement_timestamp() at time zone 'America/Sao_Paulo')::date - 90,
  (statement_timestamp() at time zone 'America/Sao_Paulo')::date - 1, 'Gravado', 'Aberta', 297, 20, 0
), (
  'f07-checkout-live', (select id from public.curso where slug = 'departamento-pessoal-do-zero'),
  (statement_timestamp() at time zone 'America/Sao_Paulo')::date - 30,
  null, 'Gravado', 'Aberta', 297, 20, 0
);
create temporary table f07_checkouts as
select n, checkout.* from generate_series(1, 4) n
cross join lateral public.iniciar_checkout_asaas_dp_zero(
  ('f0700000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid,
  ('F07 Pessoa ' || n)::varchar, ('f07-pay-' || n || '@example.test')::varchar,
  lpad(n::text, 11, '9')::varchar, '61999999999', 30
) checkout;
select is((select vagas_preenchidas from public.turma where id = 'f07-checkout-ended'), 0, 'seleção Asaas ignora gravado encerrado mais antigo');
select is((select vagas_preenchidas from public.turma where id = 'f07-checkout-live'), 4, 'quatro chaves reservam quatro vagas na turma vigente');

select public.vincular_checkout_asaas(pagamento_id, ('f07-checkout-' || n)::varchar, now() + interval '30 minutes')
from f07_checkouts where n in (1, 3, 4);
select public.marcar_checkout_asaas_creation_unknown(pagamento_id) from f07_checkouts where n = 2;
select result.* from f07_checkouts c cross join lateral public.processar_evento_checkout_asaas(
  ('f07-close-' || c.n)::varchar, (case when c.n = 3 then 'CHECKOUT_CANCELED' else 'CHECKOUT_EXPIRED' end)::varchar,
  ('f07-checkout-' || c.n)::varchar, c.pagamento_id, repeat('c', 64)::varchar, now(), null, null, null
) result where c.n in (3, 4);
select is((select vagas_preenchidas from public.turma where id = 'f07-checkout-live'), 2, 'cancelamento e expiração liberam apenas suas reservas');

-- O tempo avança representado pela data final da fixture, não pelo relógio da produção.
update public.turma set data_fim = (statement_timestamp() at time zone 'America/Sao_Paulo')::date - 1
where id = 'f07-checkout-live';
create temporary table f07_retry as select * from public.iniciar_checkout_asaas_dp_zero(
  'f0700000-0000-0000-0000-000000000001', 'F07 Pessoa 1', 'f07-pay-1@example.test', '99999999991', '61999999999', 30
);
select ok(not (select created from f07_retry), 'mesma chave após fim continua idempotente');
select is((select pagamento_id from f07_retry), (select pagamento_id from f07_checkouts where n = 1), 'retry após fim devolve pagamento original');
select throws_ok($$select * from public.iniciar_checkout_asaas_dp_zero(
  'f0700000-0000-0000-0000-000000000005', 'F07 Recusado', 'f07-no-class@example.test', '99999999995', '61999999999', 30)$$,
  'P0003', 'Nenhuma turma gravada de R$ 297 disponível para o produto.', 'nova chave não cria checkout em turma vencida');
select is((select count(*)::int from public.aluno where email = 'f07-no-class@example.test'), 0, 'falha Asaas reverte aluno transitório');

create temporary table f07_paid as
select c.n, result.* from f07_checkouts c cross join lateral public.processar_evento_checkout_asaas(
  ('f07-paid-' || c.n)::varchar, 'CHECKOUT_PAID', ('f07-checkout-' || c.n)::varchar,
  c.pagamento_id, repeat('a', 64)::varchar, now(), 297, 'Pix', 1
) result;
select is((select count(*)::int from f07_paid where processed and payment_gateway_status = 'MANUAL_REVIEW'), 4,
  'ACTIVE, CREATION_UNKNOWN, CANCELED e EXPIRED após fim vão a revisão manual');
select is((select count(*)::int from public.pagamento p join f07_checkouts c on c.pagamento_id = p.id where p.status = 'Pago' and p.valor = 297), 4,
  'todos os pagamentos recebidos são preservados');
select is((select count(*)::int from public.inscricao i join f07_checkouts c on c.inscricao_id = i.id where i.status_inscricao = 'Confirmada'), 0,
  'nenhuma inscrição encerrada é confirmada');
select is((select count(*)::int from public.inscricao i join f07_checkouts c on c.inscricao_id = i.id where i.status_pagamento = 'Pago' and i.valor_pago = 297), 4,
  'inscrições preservam conciliação financeira sem falsa confirmação');
select is((select vagas_preenchidas from public.turma where id = 'f07-checkout-live'), 2, 'pagamento tardio não readquire vaga nem altera reservas anteriores');
select ok((select processed and duplicate from public.processar_evento_checkout_asaas(
  'f07-paid-3', 'CHECKOUT_PAID', 'f07-checkout-3', (select pagamento_id from f07_checkouts where n = 3), repeat('a', 64), now(), 297, 'Pix', 1
)), 'evento pago repetido mantém idempotência em MANUAL_REVIEW');
select is((select vagas_preenchidas from public.turma where id = 'f07-checkout-live'), 2, 'retry do evento não altera vagas');

select ok(not has_function_privilege('anon', signature, 'EXECUTE')
  and not has_function_privilege('authenticated', signature, 'EXECUTE')
  and has_function_privilege('service_role', signature, 'EXECUTE'), 'RPC mantém ACL exclusiva: ' || signature)
from (values
  ('public.registrar_inscricao_publica(varchar,varchar,varchar,varchar,varchar,varchar,public.tipo_aluno,varchar,varchar,public.forma_pagamento,text)'),
  ('public.admin_criar_inscricao(varchar,varchar,varchar,varchar,varchar,varchar,public.tipo_aluno,varchar,varchar,public.forma_pagamento,text,public.status_inscricao)'),
  ('public.iniciar_checkout_asaas_dp_zero(uuid,varchar,varchar,varchar,varchar,integer)'),
  ('public.processar_evento_checkout_asaas(varchar,varchar,varchar,uuid,varchar,timestamptz,numeric,public.forma_pagamento,integer)'),
  ('public.turma_periodo_inscricao_vigente(public.modalidade_curso,date,date,timestamptz)')
) as routines(signature);

select * from finish();
rollback;

-- Inscrição confirmada pelo admin com checkout em aberto continua ocupando a
-- vaga depois que o checkout vence, inclusive se o pagamento chegar atrasado.
begin;

select plan(9);

insert into public.curso (
  id, titulo, slug, descricao_curta, descricao, ementa, objetivos, beneficios,
  publico_alvo, carga_horaria, modalidade, nivel, preco_base, status, destaque
) values (
  'expiry-course', 'Departamento Pessoal do Zero', 'departamento-pessoal-do-zero',
  'Curso', 'Curso', '[]', '[]', '[]', '[]', 20, 'Gravado', 'Basico', 297, 'Ativo', false
)
on conflict (slug) do update set deleted_at = null, status = 'Ativo';

insert into public.turma (id, curso_id, data_inicio, data_fim, vagas_total, vagas_preenchidas, preco_turma, modalidade, status)
values ('expiry-class', (select id from public.curso where slug = 'departamento-pessoal-do-zero'),
  '2000-01-01', null, 20, 0, 297, 'Gravado', 'Aberta');

create or replace function pg_temp.vagas()
returns integer language sql
as $$ select vagas_preenchidas from public.turma where id = 'expiry-class' $$;

create or replace function pg_temp.vencer(p_pagamento uuid)
returns void language sql
as $$ update public.pagamento set checkout_expires_at = now() - interval '1 minute' where id = p_pagamento $$;

create or replace function pg_temp.pagar_atrasado(p_evento varchar, p_pagamento uuid)
returns void language sql
as $$
  select public.processar_evento_checkout_asaas(
    p_evento, 'CHECKOUT_PAID', null, p_pagamento, repeat('a', 64), now(), 297, 'Pix', 1);
$$;

create temporary table confirmado as
select * from public.iniciar_checkout_asaas_dp_zero(
  '20000000-0000-0000-0000-000000000001', 'Pessoa Confirmada', 'vence-a@example.test',
  '22222222201', '61999990101', 30);

select public.admin_alterar_status_inscricao((select inscricao_id from confirmado), 'Confirmada');
select pg_temp.vencer((select pagamento_id from confirmado));
select public.limpar_checkouts_asaas_expirados();

select is(pg_temp.vagas(), 1, 'checkout vencido não devolve a vaga de inscrição confirmada');
select is((select status_inscricao::text from public.inscricao where id = (select inscricao_id from confirmado)),
  'Confirmada', 'a inscrição continua confirmada');
select is((select gateway_status::text from public.pagamento where id = (select pagamento_id from confirmado)),
  'EXPIRED', 'o checkout é marcado como vencido');

select pg_temp.pagar_atrasado('evt-expiry-a', (select pagamento_id from confirmado));

select is(pg_temp.vagas(), 1, 'pagamento atrasado não ocupa uma segunda vaga');
select is((select gateway_status::text from public.pagamento where id = (select pagamento_id from confirmado)),
  'MANUAL_REVIEW', 'o dinheiro recebido vai para conciliação');

create temporary table abandonado as
select * from public.iniciar_checkout_asaas_dp_zero(
  '20000000-0000-0000-0000-000000000002', 'Pessoa Abandono', 'vence-b@example.test',
  '22222222202', '61999990102', 30);

select pg_temp.vencer((select pagamento_id from abandonado));
select public.limpar_checkouts_asaas_expirados();

select is(pg_temp.vagas(), 1, 'checkout vencido sem confirmação devolve a vaga');
select is((select status_inscricao::text from public.inscricao where id = (select inscricao_id from abandonado)),
  'Cancelada', 'a inscrição abandonada é cancelada');

select pg_temp.pagar_atrasado('evt-expiry-b', (select pagamento_id from abandonado));

select is(pg_temp.vagas(), 2, 'pagamento atrasado de inscrição cancelada volta a reservar a vaga');
select is((select status_inscricao::text from public.inscricao where id = (select inscricao_id from abandonado)),
  'Confirmada', 'e confirma a inscrição');

select * from finish();
rollback;

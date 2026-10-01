begin;

select plan(7);

insert into public.curso (id, titulo, slug, status)
values ('close-expired-course', 'Curso para encerramento', 'close-expired-course', 'Ativo');

insert into public.turma (id, curso_id, data_inicio, data_fim, modalidade, status, vagas_total, vagas_preenchidas)
values
  ('close-expired-open', 'close-expired-course',
    (statement_timestamp() at time zone 'America/Sao_Paulo')::date - 30,
    (statement_timestamp() at time zone 'America/Sao_Paulo')::date - 1,
    'Online', 'Aberta', 10, 0),
  ('close-expired-low-seats', 'close-expired-course',
    (statement_timestamp() at time zone 'America/Sao_Paulo')::date - 30,
    (statement_timestamp() at time zone 'America/Sao_Paulo')::date - 1,
    'Presencial', 'PoucasVagas', 10, 9),
  ('close-expired-last-day', 'close-expired-course',
    (statement_timestamp() at time zone 'America/Sao_Paulo')::date - 30,
    (statement_timestamp() at time zone 'America/Sao_Paulo')::date,
    'Online', 'Aberta', 10, 0),
  ('close-expired-recorded', 'close-expired-course',
    (statement_timestamp() at time zone 'America/Sao_Paulo')::date - 30,
    null, 'Gravado', 'Aberta', 10, 0);

select lives_ok($$select public.encerrar_turmas_vencidas(statement_timestamp())$$,
  'reconcilia turmas vencidas sem depender de dados preexistentes no ambiente');
select is((select status::text from public.turma where id = 'close-expired-open'), 'Encerrada', 'turma aberta vencida é encerrada');
select is((select status::text from public.turma where id = 'close-expired-low-seats'), 'Encerrada', 'turma com poucas vagas vencida é encerrada');
select is((select status::text from public.turma where id = 'close-expired-last-day'), 'Aberta', 'data final permanece inclusiva no fuso de São Paulo');
select is((select status::text from public.turma where id = 'close-expired-recorded'), 'Aberta', 'gravado sem data final não é encerrado');
update public.turma set status = 'Aberta', vagas_preenchidas = 1 where id = 'close-expired-open';
select is((select status::text from public.turma where id = 'close-expired-open'), 'Encerrada', 'mudança de vagas não reabre turma vencida');
update public.turma
set data_inicio = (statement_timestamp() at time zone 'America/Sao_Paulo')::date + 10,
    data_fim = (statement_timestamp() at time zone 'America/Sao_Paulo')::date + 10
where id = 'close-expired-open';
select is((select status::text from public.turma where id = 'close-expired-open'), 'Aberta', 'reagendamento recalcula o status da turma');

select * from finish();
rollback;

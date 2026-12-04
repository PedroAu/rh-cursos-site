-- Story 2026-12-03-origem-inscricoes: contrato real da RPC e seus grants.
-- Todas as fixtures e o trigger de falha são descartados pelo ROLLBACK.
begin;

select plan(31);

select is(
  (select data_type from information_schema.columns where table_schema = 'public'
    and table_name = 'inscricao' and column_name = 'origem_campanha'),
  'jsonb', 'origem da campanha usa coluna JSONB aditiva'
);
select is(
  (select is_nullable from information_schema.columns where table_schema = 'public'
    and table_name = 'inscricao' and column_name = 'origem_campanha'),
  'YES', 'registros antigos e fluxos sem origem podem continuar sem atribuição'
);
select ok(
  not (select prosecdef from pg_proc where oid =
    'public.registrar_inscricao_publica_com_origem(varchar,varchar,varchar,varchar,varchar,varchar,public.tipo_aluno,varchar,varchar,public.forma_pagamento,text,jsonb)'::regprocedure),
  'wrapper não eleva privilégios do chamador'
);
select ok(has_function_privilege('service_role',
  'public.registrar_inscricao_publica_com_origem(varchar,varchar,varchar,varchar,varchar,varchar,public.tipo_aluno,varchar,varchar,public.forma_pagamento,text,jsonb)',
  'execute'), 'service_role pode registrar origem pelo endpoint controlado');
select ok(not has_function_privilege('anon',
  'public.registrar_inscricao_publica_com_origem(varchar,varchar,varchar,varchar,varchar,varchar,public.tipo_aluno,varchar,varchar,public.forma_pagamento,text,jsonb)',
  'execute'), 'anon não pode executar diretamente a nova RPC');
select ok(not has_function_privilege('authenticated',
  'public.registrar_inscricao_publica_com_origem(varchar,varchar,varchar,varchar,varchar,varchar,public.tipo_aluno,varchar,varchar,public.forma_pagamento,text,jsonb)',
  'execute'), 'authenticated não pode executar diretamente a nova RPC');

insert into public.curso(id, titulo, slug, status)
values ('attr-course', 'Curso sintético de atribuição', 'attr-course', 'Ativo');
insert into public.turma(id, curso_id, data_inicio, data_fim, vagas_total, vagas_preenchidas, status)
values ('attr-class', 'attr-course', current_date + 7, current_date + 8, 100, 0, 'Aberta');

create temporary table attr_context(reference varchar, attribution jsonb);
grant select, insert, update on attr_context to service_role;
insert into attr_context(attribution) values (jsonb_build_object(
  'classId', 'attr-class', 'utm_campaign', 'auditoria-folha', 'utm_source', 'linkedin',
  'utm_medium', 'organic', 'utm_content', 'L01',
  'capturedAt', to_char((clock_timestamp() - interval '1 minute') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
));

set local role service_role;
select lives_ok($test$
  update attr_context set reference = public.registrar_inscricao_publica_com_origem(
    'Pessoa Origem', 'attr-valid@rhcursos.test', null, null, null, null, 'PF',
    'attr-class', 'Pessoa física', null, 'attr-valid',
    attribution || '{"extra":"não persistir","email":"não persistir"}'::jsonb
  )
$test$, 'service_role cria inscrição com origem em banco real');
reset role;

select matches((select reference from attr_context), '^[0-9a-f]{16}$',
  'RPC retorna o mesmo código opaco de confirmação do fluxo público');
select is((select origem_campanha from public.inscricao where codigo_confirmacao = (select reference from attr_context)),
  (select attribution from attr_context), 'origem mantém turma/canal/peça/data e exclui chaves extras');
select is((select status_inscricao::text from public.inscricao where codigo_confirmacao = (select reference from attr_context)),
  'Pendente', 'atribuição preserva status inicial de pré-inscrição');
select is((select vagas_preenchidas from public.turma where id = 'attr-class'),
  1, 'a chamada com origem consome exatamente uma vaga');

update public.inscricao set status_inscricao = 'Confirmada'
where codigo_confirmacao = (select reference from attr_context);
select is((select codigo_confirmacao from public.inscricao where observacoes = 'attr-valid'),
  (select reference from attr_context), 'mudança de status preserva referência para não duplicar a contagem');
select is((select origem_campanha from public.inscricao where observacoes = 'attr-valid'),
  (select attribution from attr_context), 'mudança de status preserva a origem da inscrição');

select matches(public.registrar_inscricao_publica(
  'Pessoa Sem Origem', 'attr-legacy@rhcursos.test', null, null, null, null, 'PF',
  'attr-class', 'Pessoa física', null, 'attr-legacy'
), '^[0-9a-f]{16}$', 'a RPC legada continua funcional sem rastreamento');
select ok((select origem_campanha is null from public.inscricao where observacoes = 'attr-legacy'),
  'fluxo legado não inventa atribuição');

-- Helper apenas desta transação: cada caso cria uma inscrição independente.
create function pg_temp.attr_register(p_case text, p_attribution jsonb)
returns jsonb language plpgsql as $$
declare v_reference varchar;
begin
  v_reference := public.registrar_inscricao_publica_com_origem(
    'Pessoa Sintética', 'attr-' || p_case || '@rhcursos.test', null, null, null, null, 'PF',
    'attr-class', 'Pessoa física', null, 'attr-' || p_case, p_attribution
  );
  return (select origem_campanha from public.inscricao where codigo_confirmacao = v_reference);
end;
$$;

select is(pg_temp.attr_register('null', null), null::jsonb, 'origem ausente não impede inscrição');
select is(pg_temp.attr_register('array', '[]'::jsonb), null::jsonb, 'array não vira atribuição');
select is(pg_temp.attr_register('other-class', (select attribution || '{"classId":"outra-turma"}'::jsonb from attr_context)),
  null::jsonb, 'origem de outra turma é descartada');
select is(pg_temp.attr_register('channel', (select attribution || '{"utm_source":"desconhecido"}'::jsonb from attr_context)),
  null::jsonb, 'canal não permitido é descartado');
select is(pg_temp.attr_register('token', (select attribution || '{"utm_content":"<script>"}'::jsonb from attr_context)),
  null::jsonb, 'token inválido é descartado');
select is(pg_temp.attr_register('missing', (select attribution - 'utm_campaign' from attr_context)),
  null::jsonb, 'atribuição incompleta é descartada');
select is(pg_temp.attr_register('wrong-type', (select attribution || '{"utm_content":123}'::jsonb from attr_context)),
  null::jsonb, 'token não textual é descartado');

select is(pg_temp.attr_register('bad-date', (select attribution || '{"capturedAt":"2026-02-30T12:00:00.000Z"}'::jsonb from attr_context)),
  (select attribution - 'capturedAt' from attr_context), 'data impossível é removida sem perder origem válida');
select is(pg_temp.attr_register('future-date', (select attribution || jsonb_build_object('capturedAt',
  to_char((clock_timestamp() + interval '1 day') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')) from attr_context)),
  (select attribution - 'capturedAt' from attr_context), 'data futura é removida sem bloquear inscrição');
select is(pg_temp.attr_register('old-date', (select attribution || jsonb_build_object('capturedAt',
  to_char((clock_timestamp() - interval '91 days') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')) from attr_context)),
  (select attribution - 'capturedAt' from attr_context), 'data com mais de 90 dias é removida');

create temporary table attr_before_failure as
select vagas_preenchidas from public.turma where id = 'attr-class';
select throws_ok($test$
  select public.registrar_inscricao_publica_com_origem(
    'Pessoa Duplicada', 'attr-valid@rhcursos.test', null, null, null, null, 'PF',
    'attr-class', 'Pessoa física', null, 'attr-duplicate',
    (select attribution || '{"utm_content":"L02"}'::jsonb from attr_context)
  )
$test$, 'P0004', 'Aluno já possui inscrição ativa nesta turma.',
  'tentativa duplicada preserva bloqueio existente');
select is((select origem_campanha from public.inscricao where observacoes = 'attr-valid'),
  (select attribution from attr_context), 'tentativa duplicada não sobrescreve a origem original');

-- Simula UPDATE sem linha afetada, para verificar o rollback de toda a RPC.
create function pg_temp.attr_suppress_origin() returns trigger language plpgsql as $$
begin
  if new.observacoes = 'attr-rollback' then return null; end if;
  return new;
end;
$$;
create trigger attr_test_suppress_origin before update of origem_campanha on public.inscricao
for each row execute function pg_temp.attr_suppress_origin();
select throws_ok($test$
  select pg_temp.attr_register('rollback', (select attribution from attr_context))
$test$, 'P0001', 'A origem não corresponde à pré-inscrição criada.',
  'falha ao persistir origem aborta a inscrição inteira');
select ok(not exists(select 1 from public.aluno where email = 'attr-rollback@rhcursos.test'),
  'falha da origem não deixa aluno órfão');
select ok(not exists(select 1 from public.inscricao where observacoes = 'attr-rollback'),
  'falha da origem não deixa inscrição sem rastreamento');
select is((select vagas_preenchidas from public.turma where id = 'attr-class'),
  (select vagas_preenchidas from attr_before_failure), 'falhas de duplicata e origem não consomem vaga');

select * from finish();
rollback;

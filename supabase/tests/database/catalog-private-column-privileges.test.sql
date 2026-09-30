-- ECC F05 — common authenticated users cannot read catalog private columns.
begin;

select plan(20);

select is(has_table_privilege('authenticated', 'public.instrutor', 'select'), false,
  'authenticated has no table-wide SELECT on instrutor');
select is(has_column_privilege('authenticated', 'public.instrutor', 'email', 'select'), false,
  'authenticated cannot read instructor email directly');
select is(has_column_privilege('authenticated', 'public.instrutor', 'telefone', 'select'), false,
  'authenticated cannot read instructor phone directly');
select is(has_column_privilege('authenticated', 'public.instrutor', 'nome', 'select'), true,
  'authenticated retains public instructor name');
select is(has_table_privilege('authenticated', 'public.instrutor_publico', 'select'), true,
  'authenticated retains the instructor public projection');

select is(has_table_privilege('authenticated', 'public.turma', 'select'), false,
  'authenticated has no table-wide SELECT on turma');
select is(has_column_privilege('authenticated', 'public.turma', 'observacoes', 'select'), false,
  'authenticated cannot read internal class notes directly');
select is(has_column_privilege('authenticated', 'public.turma', 'local', 'select'), true,
  'authenticated retains public class location');
select is(has_table_privilege('authenticated', 'public.turma_publica', 'select'), true,
  'authenticated retains the class public projection');

select is(has_column_privilege('anon', 'public.instrutor', 'email', 'select'), false,
  'anon remains unable to read instructor email');
select is(has_column_privilege('anon', 'public.turma', 'observacoes', 'select'), false,
  'anon remains unable to read internal class notes');

select is(has_table_privilege('service_role', 'public.instrutor', 'select'), true,
  'service_role retains full instructor reads for authorized BFFs');
select is(has_column_privilege('service_role', 'public.instrutor', 'email', 'select'), true,
  'service_role retains instructor contact reads');
select is(has_table_privilege('service_role', 'public.turma', 'select'), true,
  'service_role retains full class reads for authorized BFFs');
select is(has_column_privilege('service_role', 'public.turma', 'observacoes', 'select'), true,
  'service_role retains internal class note reads');
select is(has_function_privilege('authenticated', 'public.meu_perfil_instrutor()', 'execute'), true,
  'authenticated instructors retain the owner-scoped profile RPC');

set local role authenticated;
select throws_ok(
  $$select email from public.instrutor limit 1$$,
  '42501',
  'permission denied for table instrutor',
  'authenticated query cannot project private instructor email'
);
select throws_ok(
  $$select observacoes from public.turma limit 1$$,
  '42501',
  'permission denied for table turma',
  'authenticated query cannot project private class notes'
);
select lives_ok(
  $$select id, nome from public.instrutor limit 1$$,
  'authenticated query can project the public instructor columns'
);
select lives_ok(
  $$select id, local from public.turma limit 1$$,
  'authenticated query can project the public class columns'
);
reset role;

select * from finish();
rollback;

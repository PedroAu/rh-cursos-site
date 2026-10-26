-- Fábrica de conteúdo do blog — valida a carga inicial, a primeira rodada semanal e o isolamento público.

begin;

select plan(6);

select is(
  (select count(*)::int from public.post_blog where id like 'post-fabrica-%'),
  14,
  'migrations criam os 12 rascunhos iniciais e os dois da rodada semanal'
);

select is(
  (
    select count(*)::int
    from public.post_blog
    where id like 'post-fabrica-%'
      and status = 'Rascunho'
  ),
  14,
  'todos os artigos da fabrica permanecem em Rascunho'
);

select is(
  (select count(*)::int from public.post_blog where id like 'post-fabrica-esocial-%'),
  5,
  'calendario inclui cinco pautas de eSocial'
);

select is(
  (select count(*)::int from public.post_blog where id like 'post-fabrica-folha-%'),
  4,
  'calendario inclui quatro pautas de folha de pagamento'
);

select is(
  (select count(*)::int from public.post_blog where id like 'post-fabrica-dp-%'),
  5,
  'calendario inclui cinco pautas de departamento pessoal'
);

set local role anon;
select set_config('request.jwt.claim.sub', '', true);

select is(
  (select count(*)::int from public.post_blog where id like 'post-fabrica-%'),
  0,
  'visitante anonimo nao enxerga os rascunhos da fabrica'
);

reset role;

select * from finish();
rollback;

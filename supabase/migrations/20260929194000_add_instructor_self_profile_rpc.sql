-- Least-privilege bridge for the SSR instructor portal.
--
-- The caller supplies no identity. auth.uid() is resolved by PostgreSQL and
-- the explicit return shape exposes only the instructor's own portal fields.

create or replace function public.meu_perfil_instrutor()
returns table (
  id varchar,
  nome varchar,
  email varchar,
  telefone varchar,
  especialidade varchar,
  bio text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    i.id,
    i.nome,
    i.email,
    i.telefone,
    i.especialidade,
    i.bio
  from public.instrutor as i
  where i.user_id = (select auth.uid())
    and i.deleted_at is null
  limit 1;
$$;

revoke all on function public.meu_perfil_instrutor()
  from public, anon;

grant execute on function public.meu_perfil_instrutor()
  to authenticated, service_role;

comment on function public.meu_perfil_instrutor() is
  'Returns the private instructor portal profile bound to the current auth.uid().';

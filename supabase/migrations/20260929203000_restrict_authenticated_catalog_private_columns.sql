-- ECC F05 — authenticated users receive only the same public catalog columns
-- as anon. Private instructor contact is exposed to its owner through
-- meu_perfil_instrutor(); administrative readers use the authorized service
-- role BFF. Apply only after the F04 portal rollout is live and smoke-tested.
begin;
set local lock_timeout = '5s';

revoke select on public.instrutor from authenticated;
grant select (
  id, nome, bio, foto_url, formacao, especialidade, rating, status, deleted_at
) on public.instrutor to authenticated;

revoke select on public.turma from authenticated;
grant select (
  id, curso_id, instrutor_id, data_inicio, data_fim, horario, local,
  vagas_total, vagas_preenchidas, vagas_restantes, preco_turma,
  modalidade, status, deleted_at
) on public.turma to authenticated;

-- The prior instructor enrollment policy joined `instrutor` directly. Once
-- table-wide SELECT is removed, PostgreSQL evaluates that join with the
-- caller's ACL and can reject a legitimate portal read. Resolve only the
-- ownership relation in a SECURITY DEFINER helper, retaining the existing
-- student, assigned-instructor, and admin audiences.
create or replace function public.can_read_inscricao(p_inscricao_id varchar)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.inscricao as ins
    join public.aluno as aluno on aluno.id = ins.aluno_id
    left join public.turma as turma on turma.id = ins.turma_id
    left join public.instrutor as instrutor on instrutor.id = turma.instrutor_id
    where ins.id = p_inscricao_id
      and (
        aluno.user_id = (select auth.uid())
        or public.is_admin()
        or instrutor.user_id = (select auth.uid())
      )
  );
$$;

revoke all on function public.can_read_inscricao(varchar) from public, anon;
grant execute on function public.can_read_inscricao(varchar) to authenticated, service_role;

drop policy if exists "inscricao_owner_or_admin_select" on public.inscricao;
drop policy if exists "inscricao_instructor_assigned_select" on public.inscricao;
create policy "inscricao_authenticated_owner_instructor_or_admin_select"
  on public.inscricao for select to authenticated
  using (public.can_read_inscricao(id));

comment on function public.can_read_inscricao(varchar) is
  'F05: resolves enrollment ownership/instructor assignment without broad catalog SELECT grants.';

commit;

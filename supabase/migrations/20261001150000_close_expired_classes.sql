-- Keeps the persisted class status aligned with the enrollment period. The
-- explicit reference parameter makes the rule deterministic in database tests
-- and lets pg_cron use the database clock in production.
begin;

-- The original capacity trigger could reopen an expired class whenever a
-- payment or administrative adjustment changed `vagas_preenchidas`. Keep the
-- capacity rule, but make the temporal closure take precedence.
create or replace function public.sync_turma_status()
returns trigger
language plpgsql
as $$
begin
  if new.status in ('Cancelada', 'Realizada') then
    return new;
  end if;

  if not public.turma_periodo_inscricao_vigente(
    new.modalidade,
    new.data_inicio,
    new.data_fim,
    statement_timestamp()
  ) then
    new.status := 'Encerrada'::public.status_turma;
  elsif new.status = 'EmBreve' then
    return new;
  elsif new.vagas_preenchidas >= new.vagas_total then
    new.status := 'Encerrada'::public.status_turma;
  elsif new.vagas_total > 0
        and (new.vagas_total - new.vagas_preenchidas) <= greatest(5, new.vagas_total / 5) then
    new.status := 'PoucasVagas'::public.status_turma;
  else
    new.status := 'Aberta'::public.status_turma;
  end if;

  return new;
end;
$$;

-- Recalculate when an administrator corrects the dates or capacity as well as
-- when an enrollment changes the occupied-seat count. This prevents a class
-- that was once expired from remaining marked as closed after it is rescheduled.
drop trigger if exists turma_sync_status on public.turma;
create trigger turma_sync_status
  before insert or update of vagas_preenchidas, vagas_total, data_inicio, data_fim, modalidade
  on public.turma
  for each row execute function public.sync_turma_status();

create or replace function public.encerrar_turmas_vencidas(
  p_referencia timestamptz default statement_timestamp()
)
returns integer
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_count integer;
begin
  update public.turma as turma
     set status = 'Encerrada'::public.status_turma
   where turma.deleted_at is null
     and turma.status in ('Aberta', 'PoucasVagas', 'EmBreve')
     and not public.turma_periodo_inscricao_vigente(
       turma.modalidade,
       turma.data_inicio,
       turma.data_fim,
       p_referencia
     );

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function public.encerrar_turmas_vencidas(timestamptz)
  from public, anon, authenticated;
grant execute on function public.encerrar_turmas_vencidas(timestamptz) to service_role;

-- pg_cron schedules in UTC. 03:05 UTC is 00:05 in America/Sao_Paulo, so a
-- class remains open through its final local civil day and closes soon after.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron')
    and not exists (select 1 from cron.job where jobname = 'close-expired-classes') then
    perform cron.schedule(
      'close-expired-classes',
      '5 3 * * *',
      'select public.encerrar_turmas_vencidas()'
    );
  end if;
exception when others then
  -- The function remains callable by the server-side operational path in
  -- environments where pg_cron is unavailable.
  raise warning 'Não foi possível agendar o encerramento automático de turmas: %', sqlerrm;
end;
$$;

comment on function public.encerrar_turmas_vencidas(timestamptz) is
  'Encerra turmas abertas, com poucas vagas ou em breve após a data final no fuso America/Sao_Paulo; Gravado sem data final permanece contínuo.';

commit;

-- Carga horária por turma. Fica nula quando a turma segue a carga do curso.
-- Necessária porque a mesma formação pode ter edições com cargas diferentes
-- (Assédio: 12h em fevereiro e 16h em março de 2027).
begin;
set local lock_timeout = '5s';

alter table public.turma
  add column if not exists carga_horaria integer
  constraint turma_carga_horaria_chk check (carga_horaria is null or carga_horaria > 0);

comment on column public.turma.carga_horaria is
  'Carga horária desta turma, em horas. Nula: vale a carga do curso.';

grant select (carga_horaria) on public.turma to anon, authenticated;

-- A coluna nova entra no fim, como exige o "create or replace view".
create or replace view public.turma_publica
with (security_invoker = true) as
select
  id, curso_id, instrutor_id, data_inicio, data_fim, horario, local,
  vagas_total, vagas_preenchidas, vagas_restantes, preco_turma,
  modalidade, status, carga_horaria
from public.turma
where deleted_at is null;

commit;

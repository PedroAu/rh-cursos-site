-- Story REC-105 — ocupação atômica de vaga (FND-12, FR-03, NFR-05).
-- A pré-inscrição não reserva vaga (20261222120000); a capacidade é garantida
-- em admin_alterar_status_inscricao.
--
-- IMPORTANTE — limitação declarada explicitamente (ver story e relatório):
-- este arquivo pgTAP roda em uma única conexão/transação (begin ... rollback
-- ao final), então NÃO exercita concorrência real (duas conexões distintas
-- disputando a mesma vaga ao mesmo tempo). Aqui validamos a lógica de forma
-- SEQUENCIAL: ocupar a última vaga com uma confirmação e verificar que a
-- tentativa seguinte falha com o erro correto de "sem vaga", sem
-- deixar vagas_preenchidas exceder vagas_total. A concorrência real (duas
-- chamadas simultâneas de processos distintos via psql) é exercitada
-- separadamente em scripts/test-db-rec105-concurrency.mjs, documentado no
-- relatório da story.

begin;

select plan(12);

insert into public.curso (
  id,
  titulo,
  slug,
  descricao_curta,
  descricao,
  ementa,
  objetivos,
  beneficios,
  publico_alvo,
  carga_horaria,
  modalidade,
  nivel,
  preco_base,
  status,
  destaque
)
values (
  'rec105-course',
  'REC-105 Curso de Teste',
  'rec-105-curso-de-teste',
  'Curso sintético para validar atomicidade de vaga.',
  'Curso sintético para validar atomicidade de vaga.',
  '[]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  8,
  'Online',
  'Basico',
  100,
  'Ativo',
  false
)
on conflict (id) do update set
  titulo = excluded.titulo,
  slug = excluded.slug,
  deleted_at = null;

-- Turma com exatamente 1 vaga restante (vagas_total=5, vagas_preenchidas=4).
insert into public.turma (
  id,
  curso_id,
  data_inicio,
  data_fim,
  horario,
  local,
  vagas_total,
  vagas_preenchidas,
  preco_turma,
  modalidade,
  status,
  observacoes
)
values (
  'rec105-class',
  'rec105-course',
  ((statement_timestamp() at time zone 'America/Sao_Paulo')::date + 7),
  ((statement_timestamp() at time zone 'America/Sao_Paulo')::date + 7),
  '09:00 às 17:00',
  'Online ao vivo',
  5,
  4,
  100,
  'Online',
  'PoucasVagas',
  'Turma sintética REC-105 com 1 vaga restante.'
)
on conflict (id) do update set
  curso_id = excluded.curso_id,
  vagas_total = excluded.vagas_total,
  vagas_preenchidas = excluded.vagas_preenchidas,
  status = 'PoucasVagas',
  deleted_at = null;

-- 1-3) Com uma vaga livre, duas pessoas se pré-inscrevem sem ocupá-la.
select matches(
  public.registrar_inscricao_publica(
      'Pessoa REC-105 Primeira',
      'rec-105-primeira@rhcursos.test',
      '12345678901',
      '61999990001',
      '',
      '',
      'PF',
      'rec105-class',
      'Pessoa física',
      null,
      'primeira'
    ),
  '^[0-9a-f]{16}$',
  'primeira pré-inscrição retorna código opaco'
);

select matches(
  public.registrar_inscricao_publica(
      'Pessoa REC-105 Segunda',
      'rec-105-segunda@rhcursos.test',
      '12345678902',
      '61999990001',
      '',
      '',
      'PF',
      'rec105-class',
      'Pessoa física',
      null,
      'segunda'
    ),
  '^[0-9a-f]{16}$',
  'segunda pré-inscrição também é aceita'
);

select is(
  (select vagas_preenchidas from public.turma where id = 'rec105-class'),
  4,
  'pré-inscrições não ocupam vaga'
);

-- 4-6) A confirmação ocupa a última vaga e a turma fecha.
select lives_ok(
  $$select public.admin_alterar_status_inscricao((select i.id from public.inscricao i join public.aluno a on a.id = i.aluno_id
      where a.email = 'rec-105-primeira@rhcursos.test' and i.turma_id = 'rec105-class'), 'Confirmada')$$,
  'confirmação ocupa a última vaga'
);

select is(
  (select vagas_preenchidas from public.turma where id = 'rec105-class'),
  5,
  'vagas_preenchidas reflete exatamente 1 confirmação'
);

select is(
  (select status::text from public.turma where id = 'rec105-class'),
  'Encerrada',
  'trigger sync_turma_status fecha a turma ao esgotar vagas'
);

-- 7-8) Sem overbooking na confirmação seguinte.
select throws_ok(
  $$select public.admin_alterar_status_inscricao((select i.id from public.inscricao i join public.aluno a on a.id = i.aluno_id
      where a.email = 'rec-105-segunda@rhcursos.test' and i.turma_id = 'rec105-class'), 'Confirmada')$$,
  'RH409',
  'Turma sem vagas disponíveis.',
  'segunda confirmação recebe conflito coerente'
);

select is(
  (select status_inscricao::text from public.inscricao where id = (select i.id from public.inscricao i join public.aluno a on a.id = i.aluno_id
      where a.email = 'rec-105-segunda@rhcursos.test' and i.turma_id = 'rec105-class')),
  'Pendente',
  'confirmação recusada mantém a inscrição pendente'
);

-- 9) Turma cheia recusa novas pré-inscrições sem criar aluno. O status é
-- forçado para isolar o ramo de capacidade (P0003) do ramo de status (P0002).
update public.turma
   set status = 'PoucasVagas'
 where id = 'rec105-class';

select throws_ok(
  $$
    select public.registrar_inscricao_publica(
      'Pessoa REC-105 Terceira',
      'rec-105-terceira@rhcursos.test',
      '12345678904',
      '61999990001',
      '',
      '',
      'PF',
      'rec105-class',
      'Pessoa física',
      null,
      'terceira'
    );
  $$,
  'P0003',
  'Turma sem vagas disponíveis.',
  'turma cheia recusa pré-inscrição'
);

select ok(
  not exists (
    select 1 from public.aluno where lower(email) = 'rec-105-terceira@rhcursos.test'
  ),
  'tentativa rejeitada nao cria registro de aluno orfao'
);

-- 11) Duplicidade continua rejeitada com vaga disponível.
update public.turma
   set vagas_preenchidas = 4,
       status = 'PoucasVagas'
 where id = 'rec105-class';

select throws_ok(
  $$
    select public.registrar_inscricao_publica(
      'Pessoa REC-105 Primeira',
      'rec-105-primeira@rhcursos.test',
      '12345678901',
      '61999990001',
      '',
      '',
      'PF',
      'rec105-class',
      'Pessoa física',
      null,
      'duplicada'
    );
  $$,
  'P0004',
  'Aluno já possui inscrição ativa nesta turma.',
  'duplicidade continua rejeitada'
);

-- 12) Turma inexistente continua rejeitada com o erro correto (regressão).
select throws_ok(
  $$
    select public.registrar_inscricao_publica(
      'Pessoa Sem Turma REC-105',
      'rec-105-sem-turma@rhcursos.test',
      '12345678903',
      '61999990003',
      '',
      '',
      'PF',
      'rec105-turma-inexistente',
      'Pessoa física',
      null,
      null
    );
  $$,
  'P0001',
  'Turma não encontrada.',
  'turma inexistente continua rejeitada apos a refatoracao de atomicidade'
);

select * from finish();
rollback;

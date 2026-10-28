-- Story 17.12 — auditoria conservadora dos dados remotos.
--
-- Este arquivo é deliberadamente somente leitura. Ele não retorna nome, e-mail,
-- telefone, CPF ou identificadores de leads/alunos e pode ser executado com:
--   npx supabase db query --linked --file supabase/sql/audit_epic17_production_data.sql

begin transaction read only;
set local statement_timeout = '30s';

with
price_review_sample as (
  -- Amostra não pessoal para decisão administrativa sobre preço. O
  -- identificador técnico da turma não é retornado.
  select
    c.slug as course_slug,
    t.data_inicio as class_start_date,
    t.status as class_status,
    t.preco_turma as class_price,
    c.preco_base as course_price
  from public.turma t
  join public.curso c on c.id = t.curso_id
  where t.deleted_at is null
    and c.deleted_at is null
    and t.preco_turma = 0
  order by t.data_inicio desc, c.slug
  limit 25
),
rating_review_sample as (
  -- Amostra não pessoal dos cursos que satisfazem exatamente o critério
  -- conservador proposto para revisão do rating.
  select
    c.slug as course_slug,
    c.status as course_status,
    c.rating,
    0::bigint as assessment_count
  from public.curso c
  where c.deleted_at is null
    and c.rating = 4.8
    and not exists (
      select 1
      from public.avaliacao a
      join public.turma t on t.id = a.turma_id
      where t.curso_id = c.id
        and t.deleted_at is null
        and a.deleted_at is null
    )
  order by c.slug
  limit 25
)
select jsonb_build_object(
  'database_name', current_database(),
  'database_role', current_user,
  'transaction_read_only', current_setting('transaction_read_only'),
  'audited_at', current_timestamp,
  'counts', jsonb_build_object(
    'lead_placeholder_phone', (
      select count(*)
      from public.lead
      where deleted_at is null
        and telefone = '(61) 90000-0000'
    ),
    'course_rating_4_8_without_assessment', (
      select count(*)
      from public.curso c
      where c.deleted_at is null
        and c.rating = 4.8
        and not exists (
          select 1
          from public.avaliacao a
          join public.turma t on t.id = a.turma_id
          where t.curso_id = c.id
            and t.deleted_at is null
            and a.deleted_at is null
        )
    ),
    'class_price_zero_course_price_positive', (
      select count(*)
      from public.turma t
      join public.curso c on c.id = t.curso_id
      where t.deleted_at is null
        and c.deleted_at is null
        and t.preco_turma = 0
        and c.preco_base > 0
    ),
    'class_and_course_price_zero', (
      select count(*)
      from public.turma t
      join public.curso c on c.id = t.curso_id
      where t.deleted_at is null
        and c.deleted_at is null
        and t.preco_turma = 0
        and c.preco_base = 0
    )
  ),
  'price_review_sample', coalesce(
    (select jsonb_agg(to_jsonb(sample)) from price_review_sample sample),
    '[]'::jsonb
  ),
  'rating_review_sample', coalesce(
    (select jsonb_agg(to_jsonb(sample)) from rating_review_sample sample),
    '[]'::jsonb
  )
) as audit;

rollback;

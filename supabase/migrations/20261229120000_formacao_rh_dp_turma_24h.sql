-- Turma diurna de 24 horas (23 a 25/08/2027) da Formação em RH: Departamento
-- Pessoal, nome atual do curso "DP do Zero" do calendário de 2027.
-- Fica "Em breve", como as demais turmas da formação: a inscrição é pelo WhatsApp.
begin;

insert into public.turma (
  id, curso_id, instrutor_id, data_inicio, data_fim, carga_horaria, horario, local,
  vagas_total, preco_turma, modalidade, status, observacoes
)
select
  'agenda-2027-28', c.id, (select i.id from public.instrutor as i where i.id = 'inst-2026-ester-lima'),
  date '2027-08-23', date '2027-08-25', 24, '8h30 às 17h30', 'Brasília - DF',
  20, 1449.90, 'Presencial'::public.modalidade_curso, 'EmBreve'::public.status_turma,
  'Aulas: 23/08, 24/08, 25/08.'
from public.curso as c
where c.slug = 'departamento-pessoal-do-zero'
  and c.deleted_at is null
on conflict (id) do nothing;

-- Os textos da página diziam que todas as turmas têm 40 horas e um só preço
-- presencial. Só muda o texto original; edições feitas no admin são mantidas.
update public.curso_public_content as p
set faq_items = replace(
  p.faq_items::text,
  'No presencial, são dez noites em Brasília, das 18h30 às 22h30."',
  'No presencial, são dez noites em Brasília, das 18h30 às 22h30. A exceção é a turma diurna de 23 a 25 de agosto, com 24 horas em três dias: confirme o programa e o certificado com a equipe."'
)::jsonb
from public.curso as c
where c.id = p.curso_id
  and c.slug = 'departamento-pessoal-do-zero'
  and p.faq_items::text like '%No presencial, são dez noites em Brasília, das 18h30 às 22h30."%';

update public.curso_public_content as p
set faq_items = replace(
  p.faq_items::text,
  'com as sete peças do projeto final."',
  'com as sete peças do projeto final. Na turma de 24 horas de agosto, confirme o certificado com a equipe."'
)::jsonb
from public.curso as c
where c.id = p.curso_id
  and c.slug = 'departamento-pessoal-do-zero'
  and p.faq_items::text like '%com as sete peças do projeto final."%';

update public.curso_public_content as p
set sidebar = jsonb_set(
  p.sidebar,
  '{installmentText}',
  to_jsonb('Online: R$ 297. Presencial em Brasília: R$ 1.749,90. Turma de 24 horas, em agosto: R$ 1.449,90.'::text)
)
from public.curso as c
where c.id = p.curso_id
  and c.slug = 'departamento-pessoal-do-zero'
  and p.sidebar ->> 'installmentText' = 'Online: R$ 297. Presencial em Brasília: R$ 1.749,90.';

-- Bancos criados só com migrations não têm este curso; neles, nada é exigido.
do $verificacao$
begin
  if exists (
    select 1 from public.curso as c
    where c.slug = 'departamento-pessoal-do-zero'
      and c.deleted_at is null
      and not exists (select 1 from public.turma as t where t.id = 'agenda-2027-28' and t.curso_id = c.id)
  ) then
    raise exception 'agenda 2027: a turma de 24 horas da Formação em RH não foi gravada';
  end if;
end;
$verificacao$;

commit;

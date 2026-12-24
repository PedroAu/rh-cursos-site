-- Renomeia o curso para "Formação em RH: Departamento Pessoal", publica o conteúdo
-- aprovado em 22/12/2026 e troca a turma gravada pelo calendário de 2027.
-- As turmas entram como "EmBreve": aparecem no catálogo e na agenda, mas não
-- aceitam pré-inscrição. A inscrição acontece pelo WhatsApp da página de vendas.
begin;

update public.curso
set titulo = 'Formação em RH: Departamento Pessoal',
    descricao_curta = 'Formação de 40 horas para começar em Departamento Pessoal, com prática simulada e miniportfólio.',
    descricao = 'Aprenda as rotinas de admissão, folha, férias e rescisão com exercícios e simulações para preparar sua entrada na área. São oito módulos e um projeto final, em turmas online ou presenciais em Brasília. A formação não inclui recrutamento, seleção nem treinamento e não garante contratação.',
    ementa = $$[
  {
    "title": "Fundamentos de Departamento Pessoal e mercado de trabalho",
    "description": "Papel do DP, cargos de entrada, rotina mensal, documentos, sigilo, postura e competências valorizadas.",
    "topics": [],
    "duration": "2 horas"
  },
  {
    "title": "Admissão, contratos e integração",
    "description": "Documentos admissionais, tipos de contrato, registro, Carteira de Trabalho Digital, eSocial e checklist de integração.",
    "topics": [],
    "duration": "5 horas"
  },
  {
    "title": "Jornada, remuneração e benefícios",
    "description": "Ponto, horas extras, banco de horas, intervalos, faltas, salário, adicionais, benefícios e descontos.",
    "topics": [],
    "duration": "5 horas"
  },
  {
    "title": "Folha de pagamento na prática",
    "description": "Proventos, descontos, salário proporcional, adicionais, DSR, INSS, IRRF, FGTS, fechamento e conferência.",
    "topics": [],
    "duration": "6 horas"
  },
  {
    "title": "Férias e décimo terceiro salário",
    "description": "Períodos, fracionamento, abono, pagamentos, cálculos, parcelas do décimo terceiro e descontos.",
    "topics": [],
    "duration": "4 horas"
  },
  {
    "title": "eSocial, FGTS Digital e DCTFWeb para iniciantes",
    "description": "Finalidade, eventos, integração entre obrigações, prazos básicos e leitura de retornos.",
    "topics": [],
    "duration": "5 horas"
  },
  {
    "title": "Afastamentos e rescisão contratual",
    "description": "Atestados, licenças, estabilidade, desligamentos, verbas, aviso prévio, prazos, documentos e conferência.",
    "topics": [],
    "duration": "5 horas"
  },
  {
    "title": "Currículo, LinkedIn, busca por vagas e entrevista",
    "description": "Currículo direcionado, perfil no LinkedIn, pesquisa de vagas, candidatura, entrevista e apresentação profissional.",
    "topics": [],
    "duration": "4 horas"
  }
]$$::jsonb,
    objetivos = $$[
  "Identificar responsabilidades e documentos essenciais de Departamento Pessoal.",
  "Simular admissão, jornada, folha, férias, décimo terceiro, afastamentos e rescisão.",
  "Compreender a função do eSocial, FGTS Digital e DCTFWeb nas rotinas de DP.",
  "Conferir cálculos e reconhecer erros básicos em exercícios práticos.",
  "Montar um miniportfólio com evidências do aprendizado.",
  "Direcionar currículo, LinkedIn e respostas de entrevista para vagas de entrada."
]$$::jsonb,
    beneficios = $$[
  "40 horas: oito módulos e projeto final",
  "Certificado de 40 horas com o miniportfólio completo",
  "Kit de modelos editáveis de Departamento Pessoal",
  "Kit Primeira Candidatura, com currículo, LinkedIn e entrevista",
  "Checklist “Pronto para me candidatar?”"
]$$::jsonb,
    publico_alvo = $$[
  "Ainda não possui experiência em Departamento Pessoal.",
  "Busca a primeira oportunidade como auxiliar ou assistente de DP.",
  "Deseja migrar da área administrativa para Departamento Pessoal.",
  "Precisa de uma sequência completa para organizar o que deve aprender.",
  "Quer desenvolver conhecimento técnico e melhorar currículo, LinkedIn e entrevista."
]$$::jsonb,
    modalidade = 'Online',
    modalidades = array['Online', 'Presencial']::public.modalidade_curso[],
    updated_at = now()
where slug = 'departamento-pessoal-do-zero'
  and deleted_at is null;

-- A data final no passado impede que o gatilho de vagas reabra a turma gravada.
-- Inscrições já feitas nela são preservadas.
update public.turma as t
set data_fim = greatest(t.data_inicio, date '2026-12-23'),
    status = 'Encerrada'
from public.curso as c
where c.id = t.curso_id
  and c.slug = 'departamento-pessoal-do-zero'
  and t.modalidade = 'Gravado'
  and t.deleted_at is null;

insert into public.curso_instrutor (curso_id, instrutor_id, principal)
select c.id, i.id, not exists (
  select 1 from public.curso_instrutor as ci where ci.curso_id = c.id and ci.principal
)
from public.curso as c
join public.instrutor as i on i.id = 'inst-2026-ester-lima'
where c.slug = 'departamento-pessoal-do-zero'
  and c.deleted_at is null
on conflict (curso_id, instrutor_id) do nothing;

insert into public.turma (
  id, curso_id, instrutor_id, data_inicio, data_fim, horario, local,
  vagas_total, preco_turma, modalidade, status, observacoes
)
select v.id, c.id, (select i.id from public.instrutor as i where i.id = 'inst-2026-ester-lima'),
       v.data_inicio, v.data_fim, v.horario, v.local,
       v.vagas_total, v.preco_turma, v.modalidade, 'EmBreve'::public.status_turma, v.observacoes
from (
  values
    ('formacao-rh-dp-2027-01', date '2027-01-19', date '2027-02-16', '19h30 às 21h30', 'Online', 200, 297.00, 'Online'::public.modalidade_curso, 'Oficinas ao vivo: 19/01, 21/01, 28/01, 02/02. Entrega do projeto final até 16/02.'),
    ('formacao-rh-dp-2027-02', date '2027-02-15', date '2027-02-26', '18h30 às 22h30', 'Brasília - DF', 20, 1749.90, 'Presencial'::public.modalidade_curso, 'Aulas: 15/02, 16/02, 17/02, 18/02, 19/02, 22/02, 23/02, 24/02, 25/02, 26/02.'),
    ('formacao-rh-dp-2027-03', date '2027-03-09', date '2027-04-01', '19h30 às 21h30', 'Online', 200, 297.00, 'Online'::public.modalidade_curso, 'Oficinas ao vivo: 09/03, 11/03, 16/03, 18/03. Entrega do projeto final até 01/04.'),
    ('formacao-rh-dp-2027-04', date '2027-04-12', date '2027-04-26', '18h30 às 22h30', 'Brasília - DF', 20, 1749.90, 'Presencial'::public.modalidade_curso, 'Aulas: 12/04, 13/04, 14/04, 15/04, 16/04, 19/04, 20/04, 22/04, 23/04, 26/04.'),
    ('formacao-rh-dp-2027-05', date '2027-05-20', date '2027-06-22', '19h30 às 21h30', 'Online', 200, 297.00, 'Online'::public.modalidade_curso, 'Oficinas ao vivo: 20/05, 01/06, 03/06, 08/06. Entrega do projeto final até 22/06.'),
    ('formacao-rh-dp-2027-06', date '2027-06-09', date '2027-06-24', '18h30 às 22h30', 'Brasília - DF', 20, 1749.90, 'Presencial'::public.modalidade_curso, 'Aulas: 09/06, 10/06, 14/06, 15/06, 16/06, 17/06, 21/06, 22/06, 23/06, 24/06.'),
    ('formacao-rh-dp-2027-07', date '2027-07-13', date '2027-08-05', '19h30 às 21h30', 'Online', 200, 297.00, 'Online'::public.modalidade_curso, 'Oficinas ao vivo: 13/07, 15/07, 20/07, 22/07. Entrega do projeto final até 05/08.'),
    ('formacao-rh-dp-2027-08', date '2027-08-09', date '2027-08-20', '18h30 às 22h30', 'Brasília - DF', 20, 1749.90, 'Presencial'::public.modalidade_curso, 'Aulas: 09/08, 10/08, 11/08, 12/08, 13/08, 16/08, 17/08, 18/08, 19/08, 20/08.'),
    ('formacao-rh-dp-2027-09', date '2027-09-14', date '2027-10-07', '19h30 às 21h30', 'Online', 200, 297.00, 'Online'::public.modalidade_curso, 'Oficinas ao vivo: 14/09, 16/09, 21/09, 23/09. Entrega do projeto final até 07/10.'),
    ('formacao-rh-dp-2027-10', date '2027-10-07', date '2027-10-22', '18h30 às 22h30', 'Brasília - DF', 20, 1749.90, 'Presencial'::public.modalidade_curso, 'Aulas: 07/10, 08/10, 13/10, 14/10, 15/10, 18/10, 19/10, 20/10, 21/10, 22/10.'),
    ('formacao-rh-dp-2027-11', date '2027-11-16', date '2027-12-16', '19h30 às 21h30', 'Online', 200, 297.00, 'Online'::public.modalidade_curso, 'Oficinas ao vivo: 16/11, 18/11, 30/11, 02/12. Entrega do projeto final até 16/12.'),
    ('formacao-rh-dp-2027-12', date '2027-12-09', date '2027-12-22', '18h30 às 22h30', 'Brasília - DF', 20, 1749.90, 'Presencial'::public.modalidade_curso, 'Aulas: 09/12, 10/12, 13/12, 14/12, 15/12, 16/12, 17/12, 20/12, 21/12, 22/12.')
) as v(id, data_inicio, data_fim, horario, local, vagas_total, preco_turma, modalidade, observacoes)
join public.curso as c on c.slug = 'departamento-pessoal-do-zero' and c.deleted_at is null
on conflict (id) do nothing;

insert into public.curso_public_content (curso_id, highlights, faq_items, sidebar, published)
select c.id,
       $$[
  {
    "title": "Rotinas do DP",
    "description": "Admissão, jornada, folha, férias, décimo terceiro, afastamentos e rescisão em casos simulados."
  },
  {
    "title": "Um caso do início ao fim",
    "description": "Do módulo 2 ao 7, você acompanha a mesma empregada fictícia, da admissão à rescisão."
  },
  {
    "title": "Obrigações digitais",
    "description": "Para que servem o eSocial, o FGTS Digital e a DCTFWeb e como ler os retornos."
  },
  {
    "title": "Conferência de cálculos",
    "description": "Exercícios para conferir valores e reconhecer erros básicos."
  },
  {
    "title": "Miniportfólio",
    "description": "Projeto final de 4 horas, com sete peças para mostrar o que você praticou."
  },
  {
    "title": "Candidatura",
    "description": "Currículo, LinkedIn e respostas de entrevista voltados a vagas de entrada em DP."
  }
]$$::jsonb,
       $$[
  {
    "question": "Como faço minha inscrição?",
    "answer": "Clique em “Escolher turma”, veja as datas e fale com a RH Cursos pelo WhatsApp."
  },
  {
    "question": "Qual é a diferença entre online e presencial?",
    "answer": "O conteúdo e as 40 horas são os mesmos. No online, você participa de quatro oficinas ao vivo, das 19h30 às 21h30, e faz o restante em estudo guiado e no projeto final. No presencial, são dez noites em Brasília, das 18h30 às 22h30."
  },
  {
    "question": "Este curso ensina todas as áreas do RH?",
    "answer": "Não. A formação é focada em Departamento Pessoal, a área que cuida de admissão, ponto, folha, férias e rescisão. Ela não inclui recrutamento e seleção nem treinamento."
  },
  {
    "question": "Vou receber certificado?",
    "answer": "Sim. Para receber o certificado de 40 horas, você precisa entregar o miniportfólio completo, com as sete peças do projeto final."
  },
  {
    "question": "As datas podem mudar?",
    "answer": "Podem. Cada turma precisa de um número mínimo de alunos para começar. Confirme a situação da sua turma antes de organizar viagem ou folga."
  },
  {
    "question": "Como funciona a garantia?",
    "answer": "A garantia de satisfação de 7 dias vale para as turmas online. Ela não se aplica às turmas presenciais."
  },
  {
    "question": "Concluir o curso garante uma vaga?",
    "answer": "Não. A contratação depende de cada processo seletivo. A formação entrega conhecimento técnico, simulações, miniportfólio e preparação para candidatura. A promessa é de preparo, não de emprego garantido."
  }
]$$::jsonb,
       $${
  "investmentLabel": "Valor por participante na turma escolhida",
  "installmentText": "Online: R$ 297. Presencial em Brasília: R$ 1.749,90.",
  "guaranteeTitle": "Garantia de 7 dias nas turmas online.",
  "guaranteeText": "Não se aplica às turmas presenciais.",
  "supportText": "Fale com a equipe sobre datas, formato e pagamento.",
  "preEnrollmentLabel": "Turma escolhida"
}$$::jsonb,
       true
from public.curso as c
where c.slug = 'departamento-pessoal-do-zero'
  and c.deleted_at is null
on conflict (curso_id) do update
set hero_subtitle = excluded.hero_subtitle,
    highlights = excluded.highlights,
    faq_items = excluded.faq_items,
    sidebar = excluded.sidebar,
    published = true,
    deleted_at = null;

commit;

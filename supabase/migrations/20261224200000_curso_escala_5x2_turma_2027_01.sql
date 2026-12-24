-- Publica o curso "Escala 5x2 na Prática" e a turma presencial de 22/01/2027.
-- A turma entra como "Aberta" para receber pré-inscrição, que não reserva vaga
-- nem gera cobrança. Este curso não tem cobrança online (o checkout Asaas atende
-- só o DP do Zero), então a página não anuncia parcelamento.
-- Sala, endereço, almoço, coffee e critério do certificado estão a confirmar.
begin;

insert into public.curso (
  id, titulo, slug, descricao_curta, descricao, ementa, objetivos, beneficios,
  publico_alvo, carga_horaria, modalidade, modalidades, nivel, categoria,
  trilha_id, trilha_nome, preco_base, status, destaque, imagem_capa
)
select
  'course-2027-escala-5x2',
  'Escala 5x2 na Prática',
  'escala-5x2-na-pratica',
  'Folgas, jornada, folha e eSocial na escala 5x2, em um curso presencial de 8h.',
  'Aprenda a montar a escala, ajustar a folha e o eSocial, revisar contratos e explicar a mudança à equipe. O curso informa e não substitui advogado nem convenção coletiva.',
  $$[
  {
    "title": "As novas regras da jornada de trabalho",
    "description": "Os tópicos marcados com * ficam explicados na apostila, para consulta.",
    "topics": [
      "O que mudou com a Emenda Constitucional nº 141/2026",
      "Entendendo o fim da escala 6x1 como regra geral",
      "Aplicação das Portarias MTE nº 2.041, 2.141 e 2.184/2026",
      "Decisões do STF e seus impactos nas relações de trabalho",
      "Cronograma de redução da jornada semanal",
      "Aplicabilidade aos contratos de trabalho vigentes e às novas contratações*",
      "Garantia da manutenção dos salários e pisos salariais"
    ],
    "duration": "8h30 às 10h30"
  },
  {
    "title": "Implantação e organização da escala 5x2",
    "description": "Os tópicos marcados com * ficam explicados na apostila, para consulta.",
    "topics": [
      "Conceito e funcionamento da escala 5x2",
      "Distribuição das 42 horas semanais em cinco dias de trabalho",
      "Jornada diária de 8 horas e 24 minutos e os critérios estabelecidos pelo STF",
      "Distribuição uniforme e desigual da jornada semanal",
      "Escalas fixas, alternadas e de revezamento",
      "Elaboração, divulgação e alteração das escalas de trabalho",
      "Concessão de folgas consecutivas ou em dias alternados*",
      "Limite de dias consecutivos de trabalho",
      "Apuração da quantidade de repousos no mês-calendário*",
      "Elaboração de escalas para empresas que funcionam todos os dias da semana"
    ],
    "duration": "8h30 às 10h30"
  },
  {
    "title": "Descanso semanal remunerado (DSR)",
    "description": "Os tópicos marcados com * ficam explicados na apostila, para consulta.",
    "topics": [
      "Direito aos dois dias de repouso semanal",
      "Concessão de 24 horas consecutivas para cada repouso",
      "Preferência pela concessão de um dos repousos aos domingos",
      "Compensação dos repousos mediante negociação coletiva",
      "Diferença entre o direito ao descanso e a sua remuneração",
      "Cálculo da remuneração dos dois dias de repouso",
      "Reflexos das horas extras e demais parcelas variáveis no DSR",
      "Desconto do DSR em razão de faltas e atrasos injustificados",
      "Tratamento das ausências legalmente justificadas*",
      "Manutenção do direito aos dois dias de descanso, mesmo quando houver perda da respectiva remuneração",
      "Início das férias diante dos dois dias de repouso semanal"
    ],
    "duration": "8h30 às 10h30"
  },
  {
    "title": "Trabalho aos sábados, domingos e feriados",
    "description": "Os tópicos marcados com * ficam explicados na apostila, para consulta.",
    "topics": [
      "Trabalho aos sábados e domingos previstos na escala normal",
      "Atividades autorizadas a funcionar aos domingos e feriados*",
      "Trabalho nos dias destinados ao repouso semanal",
      "Hipóteses de pagamento em dobro ou concessão de folga compensatória",
      "Aplicação do adicional de 100%, conforme a legislação e as normas coletivas",
      "Escala de revezamento dominical das mulheres – art. 386 da CLT",
      "Regras específicas aplicáveis aos empregados do comércio",
      "Feriados coincidentes com os dias de repouso semanal",
      "Elaboração de escalas em semanas com feriados*"
    ],
    "duration": "10h45 às 12h45"
  },
  {
    "title": "Horas extras, compensação de jornada e banco de horas",
    "description": "Os tópicos marcados com * ficam explicados na apostila, para consulta.",
    "topics": [
      "Limites legais para a realização de horas extras",
      "Apuração das horas excedentes aos limites diário e semanal",
      "Regras para compensação de jornada",
      "Acordos individuais e instrumentos coletivos",
      "Hipóteses em que a negociação sindical é necessária",
      "Adequação dos acordos de banco de horas existentes*",
      "Tratamento dos saldos de banco de horas anteriores a 16/12/2026",
      "Convocação de empregados nos dias destinados ao descanso*",
      "Pagamento das horas extras e seus reflexos nas demais verbas trabalhistas"
    ],
    "duration": "10h45 às 12h45"
  },
  {
    "title": "Impactos na folha de pagamento",
    "description": "Os tópicos marcados com * ficam explicados na apostila, para consulta.",
    "topics": [
      "Irredutibilidade salarial e manutenção dos pisos salariais",
      "Alteração dos divisores utilizados para cálculo do salário-hora",
      "Cálculo das horas extras com os novos divisores",
      "Cálculo do adicional noturno*",
      "Remuneração dos empregados mensalistas, horistas e diaristas",
      "Remuneração por tarefa, produção, peça e comissão",
      "Manutenção da remuneração dos empregados com parcelas variáveis*",
      "Particularidades da remuneração dos trabalhadores avulsos*",
      "Reflexos nas férias, no 13º salário e nas verbas rescisórias*",
      "Adequação dos sistemas de folha de pagamento*"
    ],
    "duration": "13h45 às 15h45"
  },
  {
    "title": "Escalas especiais e jornadas diferenciadas",
    "description": "Os tópicos marcados com * ficam explicados na apostila, para consulta.",
    "topics": [
      "Manutenção e adequação da escala 12x36",
      "Apuração da média mensal da jornada de trabalho",
      "Compensação ou pagamento das horas excedentes na escala 12x36",
      "Turnos ininterruptos de revezamento",
      "Contratos em regime de tempo parcial*",
      "Jornada dos empregados domésticos*",
      "Empregados dispensados do controle de jornada*",
      "Empregados com diploma de nível superior e remuneração diferenciada",
      "Regras aplicáveis às microempresas e empresas de pequeno porte",
      "Particularidades dos contratos de prestação de serviços à Administração Pública"
    ],
    "duration": "13h45 às 15h45"
  },
  {
    "title": "Regimes especiais previstos nas Portarias nº 2.141 e 2.184/2026",
    "description": "Os tópicos marcados com * ficam explicados na apostila, para consulta.",
    "topics": [
      "Trabalhadores em regime de permanência fora do domicílio ou da base contratual",
      "Trabalhadores em alojamentos",
      "Compensação e concessão dos repousos após o ciclo de trabalho",
      "Requisitos para a adoção dos regimes excepcionais",
      "Prazo de 180 dias para instituição de determinados regimes excepcionais mediante negociação coletiva",
      "Regras específicas aplicáveis aos: motoristas profissionais, petroleiros, aeronautas e aquaviários, trabalhadores da mineração, telefonistas, operadores de telemarketing, jornalistas e radialistas, artistas e técnicos em espetáculos, trabalhadores em serviços auxiliares de transporte aéreo*",
      "Alterações no Anexo II da NR-17 para os serviços de teleatendimento e telemarketing"
    ],
    "duration": "13h45 às 15h45"
  },
  {
    "title": "Intervalos, saúde e segurança do trabalho",
    "description": "Os tópicos marcados com * ficam explicados na apostila, para consulta.",
    "topics": [
      "Intervalo para repouso e alimentação",
      "Intervalo mínimo entre duas jornadas de trabalho",
      "Cumulação do repouso semanal com o intervalo interjornada",
      "Prorrogação da jornada em atividades insalubres",
      "Preservação das pausas obrigatórias*",
      "Impactos da alteração da jornada nos riscos ocupacionais*",
      "Revisão do Programa de Gerenciamento de Riscos – PGR",
      "Adequação da Avaliação Ergonômica Preliminar – AEP e da Análise Ergonômica do Trabalho – AET*"
    ],
    "duration": "16h às 18h"
  },
  {
    "title": "Controle de jornada e obrigações no eSocial",
    "description": "Os tópicos marcados com * ficam explicados na apostila, para consulta.",
    "topics": [
      "Obrigatoriedade do registro de ponto",
      "Registro de ponto manual, mecânico e eletrônico*",
      "Registro de ponto por exceção*",
      "Adequação dos sistemas de controle de jornada à escala 5x2",
      "Registro das horas extras e dos repousos compensatórios",
      "Atualização das informações contratuais no eSocial",
      "Alterações no evento S-2206",
      "Informações sobre jornada, escala e quantidade de horas semanais",
      "Regras transitórias para prestação das informações ao eSocial*",
      "Cruzamento das informações do controle de ponto, folha de pagamento e eSocial"
    ],
    "duration": "16h às 18h"
  },
  {
    "title": "Negociação coletiva, contratos e políticas internas",
    "description": "Os tópicos marcados com * ficam explicados na apostila, para consulta.",
    "topics": [
      "Validade das convenções e acordos coletivos de trabalho",
      "Ineficácia das cláusulas incompatíveis com a nova legislação",
      "Preservação das condições mais favoráveis aos empregados",
      "Revisão dos contratos individuais de trabalho*",
      "Necessidade de elaboração de termos aditivos",
      "Elaboração de política interna de jornada de trabalho*",
      "Comunicação das novas regras aos empregados",
      "Procedimentos para alteração das escalas de trabalho",
      "Documentação necessária para garantir segurança jurídica à empresa*"
    ],
    "duration": "16h às 18h"
  },
  {
    "title": "Fiscalização trabalhista e prevenção de passivos",
    "description": "Os tópicos marcados com * ficam explicados na apostila, para consulta.",
    "topics": [
      "Atuação do Ministério do Trabalho e Emprego*",
      "Critério da dupla visita e seus prazos",
      "Documentos exigidos durante a fiscalização",
      "Principais irregularidades na implantação da escala 5x2",
      "Autos de infração e penalidades administrativas*",
      "Riscos de reclamações trabalhistas*",
      "Auditoria preventiva dos procedimentos empresariais",
      "Responsabilidades dos gestores, do RH e do Departamento Pessoal*",
      "Checklist para implantação da nova jornada de trabalho"
    ],
    "duration": "16h às 18h"
  }
]$$::jsonb,
  $$[
  "Encontrar os erros na escala de um mercado que abre todos os dias.",
  "Calcular horas extras com o novo divisor.",
  "Calcular o descanso semanal e o desconto por falta.",
  "Resolver situações reais da equipe com base na regra.",
  "Começar o plano de adequação da sua empresa."
]$$::jsonb,
  $$[
  "Apostila digital com os 12 módulos",
  "Caderno com dez exercícios, quatro feitos em aula",
  "Planilha que confere escala, valor da hora, 12x36 e descanso semanal",
  "Códigos de jornada do eSocial e datas trabalhistas de 2027",
  "Modelos de comunicado, política de jornada, termo aditivo, conferência mensal e pasta de fiscalização",
  "Respostas para líderes e cartaz para a equipe",
  "Certificado de 8h (critério de participação a confirmar)"
]$$::jsonb,
  $$[
  "Profissionais de DP e RH",
  "Escritórios contábeis",
  "Gestores que montam escala",
  "Donos de pequenos negócios"
]$$::jsonb,
  8,
  'Presencial',
  array['Presencial']::public.modalidade_curso[],
  'Basico',
  'Departamento Pessoal',
  t.id,
  t.nome,
  597.00,
  'Ativo',
  false,
  '/images/courses/departamento-pessoal-esocial.jpg'
from (select 1) as base
left join lateral (
  -- 'path-dp' é a trilha usada em produção; a segunda cobre bancos só com migrations.
  select id, nome
  from public.trilha
  where id in ('path-dp', 'path-public-esocial')
  order by (id = 'path-dp') desc
  limit 1
) as t on true
on conflict do nothing;

insert into public.curso_instrutor (curso_id, instrutor_id, principal)
select c.id, i.id, true
from public.curso as c
join public.instrutor as i on i.id = 'inst-2026-ester-lima'
where c.id = 'course-2027-escala-5x2'
on conflict do nothing;

insert into public.turma (
  id, curso_id, instrutor_id, data_inicio, data_fim, horario, local,
  vagas_total, preco_turma, modalidade, status
)
select
  'class-2027-0122-escala-5x2',
  c.id,
  (select i.id from public.instrutor as i where i.id = 'inst-2026-ester-lima'),
  date '2027-01-22',
  date '2027-01-22',
  '8h30 às 18h',
  'Brasília - DF',
  20,
  597.00,
  'Presencial'::public.modalidade_curso,
  'Aberta'::public.status_turma
from public.curso as c
where c.id = 'course-2027-escala-5x2'
on conflict (id) do nothing;

insert into public.curso_public_content (
  curso_id, hero_subtitle, highlights, faq_items, sidebar, corporate_cta, published
)
select
  c.id,
  'A escala 5x2 não é "folga todo sábado e domingo". Aprenda a montar a escala, ajustar a folha e o eSocial, revisar contratos e explicar a mudança à equipe.',
  $$[
  {
    "title": "Escala de um mercado",
    "description": "Encontrar os erros na escala de um mercado que abre todos os dias."
  },
  {
    "title": "Horas extras",
    "description": "Calcular horas extras com o novo divisor."
  },
  {
    "title": "Descanso semanal",
    "description": "Calcular o descanso semanal e o desconto por falta."
  },
  {
    "title": "Situações reais",
    "description": "Resolver situações reais da equipe com base na regra."
  },
  {
    "title": "Plano de adequação",
    "description": "Começar o plano de adequação da sua empresa."
  },
  {
    "title": "Material para levar",
    "description": "Apostila digital com os 12 módulos, caderno de exercícios, planilha de conferência e modelos para a empresa."
  }
]$$::jsonb,
  $$[
  {
    "question": "A escala 5x2 é folga todo sábado e domingo?",
    "answer": "Não. Desde 16 de dezembro de 2026, são duas folgas por semana e até 42 horas de trabalho, sem reduzir salário. As folgas podem cair em outros dias, com rodízio de domingos."
  },
  {
    "question": "Preciso entender de folha?",
    "answer": "Não. Os cálculos são feitos passo a passo."
  },
  {
    "question": "O que vou receber?",
    "answer": "Apostila digital com os 12 módulos; caderno com dez exercícios, quatro feitos em aula; planilha que confere escala, valor da hora, 12x36 e descanso semanal; códigos de jornada do eSocial e datas trabalhistas de 2027; modelos de comunicado, política de jornada, termo aditivo, conferência mensal e pasta de fiscalização; respostas para líderes e cartaz para a equipe; e certificado de 8h, com critério de participação a confirmar."
  },
  {
    "question": "Como é o horário?",
    "answer": "Das 8h30 às 18h, com uma hora de almoço e dois intervalos de 15 minutos. Almoço e coffee: a confirmar."
  },
  {
    "question": "Os 12 módulos cabem em um dia?",
    "answer": "Em um dia, a aula trata dos pontos principais de cada módulo. Os tópicos marcados com * ficam explicados na apostila, para consulta."
  },
  {
    "question": "Vou precisar de computador?",
    "answer": "Traga um notebook com Excel, se tiver."
  },
  {
    "question": "O que devo levar?",
    "answer": "A convenção coletiva da sua categoria e a escala atual da empresa, sem nomes nem outros dados pessoais. Em aula, a prática usa uma escala de exemplo."
  },
  {
    "question": "A aula vem antes do prazo do eSocial?",
    "answer": "Não. O prazo para informar a jornada nova é 15/01/2027, uma semana antes. Não espere o curso. Em aula, você aprende a conferir o que foi enviado e a corrigir."
  },
  {
    "question": "Onde será?",
    "answer": "Em Brasília. A sala e o endereço estão a confirmar."
  },
  {
    "question": "O curso monta escalas de regimes especiais?",
    "answer": "Transporte, petróleo, aviação, mineração, telemarketing e outras profissões com lei própria aparecem em visão geral. O curso não monta escalas para essas atividades."
  },
  {
    "question": "O curso substitui um advogado?",
    "answer": "Não. O curso informa e treina. A convenção coletiva da categoria pode trazer regras próprias, e casos concretos precisam de análise profissional."
  },
  {
    "question": "E se a regra mudar até a aula?",
    "answer": "O conteúdo é conferido de novo antes de cada turma."
  }
]$$::jsonb,
  $${
  "investmentLabel": "Valor por participante",
  "installmentText": "Formas de pagamento informadas após a análise da pré-inscrição.",
  "guaranteeTitle": "Pré-inscrição sem cobrança.",
  "guaranteeText": "O envio não confirma vaga. O curso informa e não substitui advogado nem convenção coletiva.",
  "supportText": "Fale com a equipe sobre a turma, o local e as formas de pagamento."
}$$::jsonb,
  $${
  "badge": "Dúvidas",
  "title": "Fale com a equipe sobre a turma",
  "description": "Tire dúvidas sobre o programa, a data e o local antes de enviar a pré-inscrição.",
  "primaryLabel": "Falar com a equipe",
  "primaryHref": "/falar-com-especialista",
  "secondaryLabel": "Ver agenda",
  "secondaryHref": "/agenda"
}$$::jsonb,
  true
from public.curso as c
where c.id = 'course-2027-escala-5x2'
on conflict (curso_id) do nothing;

commit;

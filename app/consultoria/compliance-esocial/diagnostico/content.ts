/** Textos das páginas por público. Condições comerciais ficam em `offer`. */

import { company } from "@/lib/company";

export const offer = {
  // O valor não é publicado: é informado depois do contato.
  investment: "Informado após o contato",
  email: company.email,
} as const;

export const BASE_PATH = "/consultoria/compliance-esocial";
export const RAIO_X_PATH = "/lp/raio-x-do-esocial";

/** Nome da consultoria; o Raio-X é o diagnóstico de entrada do Método Dra. Ester Lima. */
export const CONSULTANCY_NAME = "Compliance eSocial com Dra. Ester Lima";

export type Audience = {
  segment: "publico" | "empresas";
  path: string;
  label: string;
  eyebrow: string;
  intro: string;
  cta: string;
  finalCta: string;
  headerCta: string;
  micro: string;
  painTitle: string;
  painIntro: string;
  pains: ReadonlyArray<readonly [string, string]>;
  transition: string;
  solutionTitle: string;
  deliverTitle: string;
  exampleTitle: string;
  example: readonly [string, string, string];
  authorityTitle: string;
  offerTitle: string;
  formTitle: string;
  finalTitle: string;
  finalIntro: string;
  seoTitle: string;
  seoDescription: string;
};

export const publico: Audience = {
  segment: "publico",
  path: `${BASE_PATH}/setor-publico`,
  label: "Administração Pública",
  eyebrow: "CONSULTORIA ESPECIALIZADA PARA A ADMINISTRAÇÃO PÚBLICA",
  intro: "O Raio-X do eSocial investiga uma divergência prioritária, documenta o caminho da informação e entrega um diagnóstico com evidências e um plano de ação para orientar as decisões da sua equipe.",
  cta: "Quero explicar o meu caso",
  finalCta: "Quero explicar o meu caso",
  headerCta: "Explicar o meu caso",
  micro: "Sem compromisso de contratação. Não envie dados de servidores.",
  painTitle: "Sua equipe identifica a divergência. Mas consegue demonstrar onde ela começou?",
  painIntro: "Quando diferentes registros, responsáveis e etapas fazem parte do processamento da folha, localizar a origem de uma inconsistência pode exigir sucessivas conferências.",
  pains: [
    ["Retrabalho recorrente", "A equipe revisita informações semelhantes para investigar ocorrências que voltam a aparecer."],
    ["Falta de rastreabilidade", "Nem sempre é possível identificar rapidamente em qual etapa surgiu a divergência."],
    ["Dependência de conhecimento individual", "Critérios de conferência podem permanecer concentrados em poucos servidores."],
    ["Dificuldade de fundamentar decisões", "Sem evidências organizadas, torna-se mais difícil definir e justificar os encaminhamentos."],
  ],
  transition: "Antes de modificar uma rotina, é necessário compreender o que as evidências mostram.",
  solutionTitle: "Da origem da informação ao registro no eSocial.",
  deliverTitle: "Informações organizadas para fundamentar as próximas decisões.",
  exampleTitle: "Como uma divergência pode ser investigada na prática.",
  example: [
    "Uma autarquia identifica uma divergência recorrente relacionada a uma rubrica da folha.",
    "O Raio-X examina a origem da informação, o tratamento da rubrica e os registros pertinentes do eSocial.",
    "A equipe recebe os achados vinculados às evidências, os pontos que ainda exigem validação e as ações prioritárias sugeridas.",
  ],
  authorityTitle: "Experiência jurídica e capacitação de equipes públicas aplicadas à gestão do eSocial.",
  offerTitle: "Um diagnóstico delimitado, com entregáveis definidos.",
  formTitle: "Sua equipe possui uma divergência que precisa ser investigada?",
  finalTitle: "Comece por uma divergência concreta. Avance com informações fundamentadas.",
  finalIntro: "Conheça o diagnóstico que documenta o caminho da informação e organiza os próximos passos.",
  seoTitle: "eSocial para Prefeituras e Autarquias | Dra. Ester Lima",
  seoDescription: "Diagnóstico de inconsistências entre folha de pagamento e eSocial para prefeituras e autarquias, com evidências e plano de ação.",
};

export const empresas: Audience = {
  segment: "empresas",
  path: `${BASE_PATH}/empresas`,
  label: "Empresas Privadas",
  eyebrow: "INTELIGÊNCIA APLICADA À FOLHA DE PAGAMENTO E AO ESOCIAL",
  intro: "O Raio-X do eSocial investiga uma divergência prioritária, documenta as evidências e entrega um plano de ação para sua equipe decidir os próximos passos, sem começar por um projeto amplo de implantação.",
  cta: "Quero explicar o meu caso",
  finalCta: "Quero explicar o meu caso",
  headerCta: "Explicar o meu caso",
  micro: "Sem compromisso de contratação. Não envie dados de empregados.",
  painTitle: "O custo de uma divergência não está apenas no erro.",
  painIntro: "Está também no trabalho necessário para investigá-lo repetidamente. Quando a conferência se repete, a operação perde clareza sobre o que tratar primeiro.",
  pains: [
    ["Retrabalho", "Conferências sucessivas consomem tempo e capacidade operacional."],
    ["Incerteza técnica", "A equipe conhece o resultado da divergência, mas pode não identificar sua origem."],
    ["Dependência de pessoas", "O conhecimento sobre determinada rotina pode ficar concentrado em poucos profissionais."],
    ["Falta de prioridades", "A gestão pode ter dificuldade para definir quais ações devem ser avaliadas primeiro."],
  ],
  transition: "Antes de ampliar a intervenção, investigue o problema que sua equipe já conhece.",
  solutionTitle: "Investigue primeiro. Decida com evidências.",
  deliverTitle: "Não é apenas uma análise de dados. É um diagnóstico para orientar uma decisão operacional.",
  exampleTitle: "Uma divergência conhecida. Uma investigação delimitada. Próximos passos mais claros.",
  example: [
    "Uma empresa com Departamento Pessoal interno identifica repetidamente uma divergência relacionada a determinada rubrica.",
    "O Raio-X examina os registros da amostra, os relatórios da folha e as informações pertinentes do eSocial.",
    "A gestão recebe os achados documentados, os pontos que exigem validação e as prioridades sugeridas.",
  ],
  authorityTitle: "Conhecimento jurídico aplicado à realidade operacional do Departamento Pessoal.",
  offerTitle: "Um primeiro passo com escopo definido.",
  formTitle: "Sua empresa já conhece uma divergência recorrente?",
  finalTitle: "Não comece por uma intervenção maior do que o problema exige.",
  finalIntro: "Investigue uma divergência prioritária e receba informações para definir o próximo passo.",
  seoTitle: "Compliance eSocial para Empresas | Dra. Ester Lima",
  seoDescription: "Investigue divergências entre folha de pagamento e eSocial com diagnóstico técnico, evidências documentadas e plano de ação priorizado.",
};

export const included = [
  "Uma divergência prioritária",
  "Um declarante e uma competência encerrada",
  "Uma rotina de conferência",
  "Até duas rubricas e até três situações no total",
  "Uma reunião remota de abertura",
  "Análise e revisão técnica",
  "Uma reunião remota de devolutiva",
  "Relatório técnico e mapa do fluxo da informação",
  "Achados vinculados às evidências",
  "Plano de ação priorizado",
] as const;

export const excluded = [
  "Auditoria integral de toda a folha",
  "Revisão de todas as competências",
  "Correção ou transmissão de eventos",
  "Operação dos sistemas do cliente",
  "Implantação integral de novos procedimentos",
  "Garantia de eliminação de passivos, recuperação financeira ou ausência de multas e autuações",
] as const;

export const stages = [
  ["Raio-X do eSocial", "Diagnosticar", "Rastrear a divergência e documentar as evidências."],
  ["Protocolo de Trabalho", "Padronizar", "Definir a conferência, as responsabilidades e as exceções."],
  ["Diário de Implantação", "Acompanhar", "Registrar a aplicação e ajustar o procedimento."],
  ["Oficina de Casos", "Capacitar", "Praticar a conferência com a equipe."],
  ["Demonstrativo de Impacto", "Medir", "Comparar indicadores com evidências e limitações."],
] as const;

export function faqsFor({ segment }: Audience): Array<[string, string]> {
  const business = segment === "empresas";
  const companyOnly: Array<[string, string]> = business
    ? [
        ["Minha empresa precisa ter Departamento Pessoal interno?", "O público prioritário são empresas com DP interno. A compatibilidade depende de uma divergência concreta, de responsáveis pela rotina e do acesso aos registros necessários; o porte não exclui automaticamente a empresa."],
        ["É necessário trocar o sistema de folha?", "A troca de sistema não é uma exigência do Raio-X. O diagnóstico examina os registros disponíveis na amostra pactuada."],
      ]
    : [];

  return [
    ...companyOnly,
    ["O diagnóstico contempla toda a folha?", "Não. O recorte contempla uma divergência prioritária, um declarante, uma competência encerrada e uma rotina de conferência, com até duas rubricas e três situações no total."],
    ["Quais documentos são necessários?", "Descrição da rotina, extratos das rubricas, relatórios de folha e registros pertinentes do eSocial, conforme o caso pactuado. Priorizamos documentos agregados ou desidentificados. O canal de acesso é combinado posteriormente; não envie documentos neste formulário."],
    ["O Raio-X inclui a correção dos eventos?", "Não. Correção ou transmissão de eventos, operação dos sistemas e implantação integral de procedimentos não estão incluídas. O diagnóstico orienta as decisões da equipe."],
    ["Como funciona o atendimento remoto?", "O trabalho inclui uma reunião de abertura, análise e revisão técnica dos insumos combinados e uma reunião de devolutiva, com relatório, mapa de fluxo, achados e plano de ação."],
    [
      business ? "Como são tratados os dados dos empregados?" : "Como são tratados os dados dos servidores?",
      "O formulário inicial não solicita dados de empregados ou servidores. Para a análise técnica, priorizam-se documentos agregados ou desidentificados, com canal e condições de acesso previamente combinados. Não envie informações sensíveis na descrição.",
    ],
    ["É possível contratar somente o Raio-X?", "Sim. O diagnóstico pode ser contratado de forma independente, e o investimento é informado após o contato. As quatro etapas posteriores do método têm orçamento próprio e não estão incluídas."],
    business
      ? ["Como funciona a contratação do método completo?", "O projeto completo é definido mediante avaliação da necessidade e orçamento próprio. A solicitação inicial não constitui contratação."]
      : ["Como funciona a contratação por órgão público?", "A solicitação é uma avaliação inicial, não uma contratação. A eventual aquisição dependerá do procedimento administrativo e das exigências legais aplicáveis ao órgão."],
  ];
}

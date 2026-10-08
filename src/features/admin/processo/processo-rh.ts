export type ProcessStage = {
  id: string;
  title: string;
  summary: string;
  owners: string;
  activities: string[];
  result: string;
  checkpoint: string;
  links: { label: string; to: string }[];
};

export type ProcessQuery = Record<string, string | string[] | undefined>;

// Referências: guia de turmas abertas e diretriz eSocial, ambos de 07/10/2026,
// em site_1.0/docs/. Conteúdo de consulta; não representa estado de uma edição.
export const PROCESS_STAGES: readonly ProcessStage[] = [
  {
    id: "identificar-demanda",
    title: "Identificar demanda",
    summary: "Problema + público",
    owners: "Produto e comercial",
    activities: [
      "Observar pedidos, propostas, dúvidas das aulas e sinais de compra.",
      "Definir a tarefa, o público, o nível e quem pode pagar.",
      "Priorizar eSocial e complementos aderentes, com evidências de necessidade.",
    ],
    result: "Problema, público, comprador provável e prioridade justificada.",
    checkpoint: "Confirmar aderência à especialidade, público acessível e capacidade de ensinar com qualidade. A frente internacional atende multinacionais e equipes estrangeiras com operações no Brasil; idioma e condições precisam ser definidos.",
    links: [{ label: "Consultar leads", to: "/admin/leads" }, { label: "Consultar cursos", to: "/admin/cursos" }],
  },
  {
    id: "estruturar-curso",
    title: "Estruturar o curso",
    summary: "Programa + professor",
    owners: "Coordenação e especialista",
    activities: [
      "Revisar programa, objetivos, pré-requisitos e avaliação de aprendizagem.",
      "Preparar uma prática com dados fictícios, resposta de referência e critérios de correção.",
      "Conferir fontes, versão, data e revisor; cotar a equipe e alinhar disponibilidade, suporte e uso do material.",
    ],
    result: "Ficha revisada, prática definida e cotação completa da equipe docente.",
    checkpoint: "O responsável técnico revisa conteúdo e demonstração. Professor identificado não significa contratação confirmada; materiais finais precisam ser produzidos, revisados e testados antes das aulas.",
    links: [{ label: "Consultar cursos", to: "/admin/cursos" }, { label: "Consultar instrutores", to: "/admin/instrutores" }],
  },
  {
    id: "validar-conta",
    title: "Validar a conta",
    summary: "Custos + caixa",
    owners: "Financeiro e direção",
    activities: [
      "Aplicar a tabela por inscrição conforme carga e área.",
      "Cotar professor, produção, atendimento, divulgação, ferramentas e logística.",
      "Calcular o mínimo e os cenários com 12, 18 e 20 inscrições; registrar datas de gastos e recebimentos.",
    ],
    result: "Orçamento por modalidade e calendário de pagamentos e recebimentos.",
    checkpoint: "Se a conta exigir mais de 20 pessoas, revisar custos, modalidade ou investimento antes de divulgar. Cotações, receita e caixa precisam de conferência do financeiro e da direção.",
    links: [{ label: "Consultar cursos", to: "/admin/cursos" }, { label: "Consultar inscrições", to: "/admin/inscricoes" }],
  },
  {
    id: "abrir-inscricoes",
    title: "Abrir inscrições",
    summary: "Oferta liberada",
    owners: "Operação, comercial e direção",
    activities: [
      "Conferir agenda do professor, prazo de produção e disponibilidade do local ou plataforma.",
      "Preparar programa, preço por pessoa, horas, modalidade, datas propostas e prazo de confirmação.",
      "Revisar material, certificado, suporte e regras de alteração antes de liberar publicação e envios.",
    ],
    result: "Inscrições abertas, com realização sujeita a confirmação.",
    checkpoint: "Liberar a oferta e a comunicação após revisão das condições. O guia limita a venda a 20 vagas; a seleção desta etapa não altera capacidade, publica curso ou envia mensagem.",
    links: [{ label: "Consultar turmas", to: "/admin/turmas" }, { label: "Consultar inscrições", to: "/admin/inscricoes" }],
  },
  {
    id: "acompanhar-vendas",
    title: "Acompanhar as vendas",
    summary: "Vagas + recebimentos",
    owners: "Comercial, atendimento e financeiro",
    activities: [
      "Registrar separadamente a organização pagadora e cada participante.",
      "Documentar inscrições e o valor real de cada vaga, incluindo descontos.",
      "Acompanhar pedidos, vagas pagas e valores recebidos ou a receber em controles distintos.",
    ],
    result: "Lista de participantes, inscrições documentadas e receita real após descontos.",
    checkpoint: "Interesse sem autorização ou pagamento não confirma vaga nem realização. Uma empresa pode comprar várias vagas, mas cada participante precisa ser identificado.",
    links: [{ label: "Consultar inscrições", to: "/admin/inscricoes" }, { label: "Consultar alunos", to: "/admin/alunos" }, { label: "Consultar leads", to: "/admin/leads" }],
  },
  {
    id: "confirmar-turma",
    title: "Confirmar a turma",
    summary: "Decisão de realização",
    owners: "Direção, financeiro e operação",
    activities: [
      "Conferir vagas, receita real, prazos de pagamento e disponibilidade de caixa.",
      "Validar professor, material, plataforma ou local e condições de execução.",
      "Decidir a realização ou definir adiamento ou cancelamento e comunicar os inscritos conforme as condições da edição.",
    ],
    result: "Decisão de realização documentada pelos responsáveis da edição.",
    checkpoint: "Prazo proposto: dez dias úteis antes da primeira aula. A quantidade mínima é uma referência; a confirmação exige a conferência completa de direção, financeiro e operação.",
    links: [{ label: "Consultar turmas", to: "/admin/turmas" }, { label: "Consultar inscrições", to: "/admin/inscricoes" }],
  },
  {
    id: "realizar-aulas",
    title: "Preparar e dar as aulas",
    summary: "Prática + aprendizagem",
    owners: "Operação, coordenação e professor",
    activities: [
      "Até cinco dias úteis antes, ensaiar a prática e conferir arquivos e ferramentas.",
      "Até dois dias úteis antes, conferir lista, acesso ou local, materiais e orientação aos participantes.",
      "Durante as aulas, acompanhar presença, exercícios, dúvidas e aprendizagem.",
    ],
    result: "Aulas realizadas, atividades revisadas e registros de presença e aprendizagem.",
    checkpoint: "Equipe, acesso, material e prática devem estar conferidos antes da aula. Adequar necessidades dos participantes e manter o suporte dentro das condições informadas.",
    links: [{ label: "Consultar turmas", to: "/admin/turmas" }, { label: "Consultar alunos", to: "/admin/alunos" }],
  },
  {
    id: "encerrar-melhorar",
    title: "Encerrar e melhorar",
    summary: "Certificado + suporte",
    owners: "Coordenação, operação e financeiro",
    activities: [
      "Revisar exercícios e emitir certificados conforme os critérios informados.",
      "Realizar o suporte previsto e comparar gastos e recebimentos reais com a previsão.",
      "Registrar organizações compradoras, ocupação, pedidos não convertidos, dúvidas e dificuldades para escolher a próxima turma.",
    ],
    result: "Aprendizagem registrada, suporte cumprido e melhorias para a próxima demanda.",
    checkpoint: "Pagamento recebido e certificado emitido são controles próprios. Separar relato de aplicação de evidência verificada; casos de clientes só podem ser publicados com autorização.",
    links: [{ label: "Consultar alunos", to: "/admin/alunos" }, { label: "Consultar inscrições", to: "/admin/inscricoes" }, { label: "Consultar cursos", to: "/admin/cursos" }],
  },
];

export function getProcessStage(value?: string | string[]): ProcessStage {
  const id = Array.isArray(value) ? value[0] : value;
  return PROCESS_STAGES.find((stage) => stage.id === id) ?? PROCESS_STAGES[0];
}

export function buildProcessStageHref(id: string, query: ProcessQuery = {}): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (key === "etapa" || value === undefined) continue;
    for (const item of Array.isArray(value) ? value : [value]) params.append(key, item);
  }
  params.set("etapa", getProcessStage(id).id);
  return `/admin/processo?${params.toString()}`;
}

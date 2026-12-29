import { isEnrollmentClassOpen, resolveDurationLabel } from "@/lib/enrollment-class-resolution";
import type { Course, CoursePublicContent, TrainingClass } from "@/types";

export const SITE_URL = "https://www.rhcursos.com.br";

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "RH Cursos & Soluções",
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/images/brand/rh-cursos-logo-azul.png`,
  foundingDate: "2007",
  email: "info@rhcursos.com.br",
  address: {
    "@type": "PostalAddress",
    streetAddress: "QS 03 Lote 3, Ed. Pátio Capital, Sala 1105",
    addressLocality: "Águas Claras",
    addressRegion: "DF",
    postalCode: "71953-000",
    addressCountry: "BR"
  },
  telephone: "+55 61 3965-1929",
  sameAs: [
    "https://www.google.com/maps/search/RH+Cursos+%C3%81guas+Claras+Bras%C3%ADlia",
    "https://www.linkedin.com/company/rhcursoesolucoes",
    "https://www.facebook.com/rhcursostreinamento/",
    "https://www.instagram.com/rhcursos/",
    "https://www.youtube.com/@rhcursosetreinamentosempre580"
  ]
};

/**
 * Nome público/SEO dos cursos. Os slugs e os títulos persistidos continuam
 * sendo a fonte de verdade do catálogo; a expansão acontece apenas na
 * apresentação para manter a intenção de busca explícita.
 */
export function getPublicCourseName(title: string) {
  const expanded = title
    .trim()
    .replace(/\bDP\b/gi, "Departamento Pessoal")
    .replace(/^Curso de Prático\b/i, "Curso Prático")
    .replace(/^Curso de Completo\b/i, "Curso Completo");

  if (/^curso\s+de\b/i.test(expanded)) {
    return expanded;
  }

  // Nome próprio aprovado: deve aparecer sempre completo e sem prefixo.
  if (/^formação em RH:/i.test(expanded)) {
    return expanded;
  }

  if (/^curso\b/i.test(expanded)) {
    // Preserve natural constructions such as "Curso Prático" and
    // "Curso Completo". Replacing every leading "Curso" with "Curso de"
    // creates titles grammatically weaker for SEO and for the page H1.
    return expanded;
  }

  return `Curso de ${expanded}`;
}

export function expandDepartmentPersonal(value: string) {
  return value.replace(/\bDP\b/gi, "Departamento Pessoal");
}

const courseSeoBySlug: Readonly<Record<string, { title: string; description: string }>> = {
  "curso-de-auditoria-da-folha-de-pagamento": {
    title: "Curso de Auditoria da Folha de Pagamento | RH Cursos",
    description: "Aprenda a auditar jornada, rubricas, encargos e riscos trabalhistas na folha de pagamento. Consulte o programa e as próximas turmas."
  },
  "curso-de-como-elaborar-e-julgar-planilha-de-preco-de-acordo-com-a-in-n-05-2017": {
    title: "Curso de Planilha de Custos IN 05/2017 | RH Cursos",
    description: "Aprenda a elaborar e julgar planilhas de custos conforme a IN 05/2017. Veja o conteúdo do curso e consulte as próximas turmas."
  },
  "curso-de-departamento-pessoal-completo-para-administracao-publica": {
    title: "Departamento Pessoal na Administração Pública | RH Cursos",
    description: "Capacite-se em Departamento Pessoal para a administração pública. Conheça o programa, a carga horária e as próximas turmas."
  },
  "curso-de-departamento-pessoal-na-pratica-formacao-completa-em-rotinas-trabalhistas-clt": {
    title: "Curso de Departamento Pessoal na Prática: CLT | RH Cursos",
    description: "Aprenda rotinas de Departamento Pessoal na prática, com foco na CLT. Confira conteúdo, carga horária e próximas turmas."
  },
  "curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3": {
    title: "Curso de eSocial para Órgãos Públicos: S-1.3 | RH Cursos",
    description: "Aprenda a parametrizar tabelas, validar eventos e corrigir rejeições no eSocial S-1.3 para órgãos públicos. Consulte o programa."
  },
  "curso-de-esocial-formacao-de-especialista-para-atuar-nos-orgaos-publicos-nos-regimes-rgps-rpps": {
    title: "Formação em eSocial: RGPS e RPPS | RH Cursos",
    description: "Conheça a formação em eSocial para atuação em órgãos públicos nos regimes RGPS e RPPS. Confira conteúdo, carga horária e turmas."
  },
  "curso-de-formacao-de-especialista-em-folha-de-pagamento": {
    title: "Formação de Especialista em Folha de Pagamento | RH Cursos",
    description: "Aprofunde sua atuação em folha de pagamento. Conheça o programa, os instrutores e as próximas turmas da RH Cursos."
  },
  "curso-de-formacao-de-especialista-em-rotinas-e-administracao-de-pessoal": {
    title: "Formação em Rotinas e Administração de Pessoal | RH Cursos",
    description: "Conheça a formação em rotinas e administração de pessoal. Confira conteúdo, carga horária e turmas para desenvolver sua atuação."
  },
  "curso-de-interpretacao-dos-requisitos-da-norma-iso-iec-20000-1": {
    title: "Curso de ISO/IEC 20000-1: Requisitos | RH Cursos",
    description: "Conheça o curso de interpretação dos requisitos da ISO/IEC 20000-1. Consulte o programa, a carga horária e as próximas turmas."
  },
  "curso-de-planejamento-da-contratacao-etp-tr-matriz-de-riscos-e-plano-de-fiscalizacao": {
    title: "Curso de ETP, TR e Planejamento da Contratação | RH Cursos",
    description: "Aprenda sobre ETP, Termo de Referência, matriz de riscos e plano de fiscalização. Consulte o conteúdo e as turmas do curso."
  },
  "curso-de-redacao-oficial-e-elaboracao-de-documentos-tecnicos-com-foco-nas-mais-recentes-alteracoes": {
    title: "Curso de Redação Oficial e Documentos Técnicos | RH Cursos",
    description: "Desenvolva redação oficial e documentos técnicos. Veja o conteúdo, a carga horária e as próximas turmas da RH Cursos."
  },
  "curso-de-relacoes-interpessoais-feedback-e-mediacao-de-conflitos": {
    title: "Curso de Feedback e Mediação de Conflitos | RH Cursos",
    description: "Desenvolva relações interpessoais, feedback e mediação de conflitos no trabalho. Conheça o programa e consulte as próximas turmas."
  },
  "curso-de-retencao-tributaria-na-fonte-e-contribuicoes-sociais-com-a-reforma-tributaria": {
    title: "Curso de Retenção Tributária na Fonte | RH Cursos",
    description: "Estude retenções na fonte e contribuições sociais com foco na reforma tributária. Confira o programa e as próximas turmas."
  },
  "curso-de-tesouro-gerencial-avancado-dashboards-relatorios-e-gestao-orcamentaria": {
    title: "Curso de Tesouro Gerencial Avançado | RH Cursos",
    description: "Aprofunde dashboards, relatórios e gestão orçamentária no Tesouro Gerencial. Confira conteúdo, carga horária e turmas."
  },
  "departamento-pessoal-do-zero": {
    title: "Formação em RH: Departamento Pessoal | RH Cursos",
    description: "Curso de 40 horas para começar em Departamento Pessoal, com prática simulada e miniportfólio. Turmas online e presenciais em Brasília em 2027."
  }
};

export function getCourseMetaTitle(course: Course) {
  return courseSeoBySlug[course.slug]?.title ?? `${getPublicCourseName(course.title)} | RH Cursos`;
}

export function getCourseMetaDescription(course: Course) {
  const mappedDescription = courseSeoBySlug[course.slug]?.description;
  if (mappedDescription) return mappedDescription;

  const sourceTitle = course.title.toLowerCase();
  const title = getPublicCourseName(course.title);

  if (sourceTitle.includes("esocial") && sourceTitle.includes("leiaute 1.3")) {
    return "Estude eventos, prazos e conferência de informações no eSocial S-1.3 para órgãos públicos. Consulte o programa e as condições de cada edição.";
  }

  if (sourceTitle.includes("formação esocial") && sourceTitle.includes("rgps") && sourceTitle.includes("rpps")) {
    return "Conheça a formação em eSocial para órgãos públicos nos regimes RGPS e RPPS. Consulte o conteúdo, o público e as condições de cada edição.";
  }

  if (sourceTitle.includes("dp na prática") && sourceTitle.includes("clt")) {
    return "Estude admissão, folha, férias, rescisão e eSocial nas rotinas CLT. Consulte o programa e as condições do curso de Departamento Pessoal na prática.";
  }

  if (sourceTitle.includes("dp administração pública")) {
    return "Conheça o curso de Departamento Pessoal para a administração pública. Consulte o programa, o público e as condições de cada edição.";
  }

  if (sourceTitle.includes("planejamento da contratação")) {
    return "Estude ETP, Termo de Referência, matriz de riscos e plano de fiscalização. Consulte o programa e as condições do curso de planejamento da contratação.";
  }

  if (sourceTitle.includes("auditoria da folha de pagamento")) {
    return "Estude jornada, rubricas, encargos e riscos trabalhistas na auditoria da folha de pagamento. Consulte o programa e as condições de cada edição.";
  }

  return `${title}: ${expandDepartmentPersonal(course.shortDescription)} Consulte o programa e as condições de cada edição.`;
}

export function buildCourseBreadcrumbJsonLd(course: Course) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Cursos", item: `${SITE_URL}/cursos/` },
      { "@type": "ListItem", position: 3, name: getPublicCourseName(course.title), item: `${SITE_URL}/cursos/${course.slug}/` }
    ]
  };
}

function courseMode(modality: TrainingClass["modality"]) {
  if (modality === "Presencial") return "Onsite";
  if (modality === "Ao vivo online" || modality === "Gravado") return "Online";
  return "Blended";
}

// "Local a confirmar" é aviso para o leitor, não um endereço.
function hasDefinedLocation(trainingClass: TrainingClass) {
  return Boolean(trainingClass.location) && !/a confirmar/i.test(trainingClass.location);
}

function courseInstanceJsonLd(trainingClass: TrainingClass) {
  const instance: Record<string, unknown> = {
    "@type": "CourseInstance",
    courseMode: courseMode(trainingClass.modality),
    startDate: trainingClass.startDate,
    endDate: trainingClass.endDate
  };

  if (trainingClass.modality === "Presencial" && hasDefinedLocation(trainingClass)) {
    instance.location = {
      "@type": "Place",
      name: trainingClass.location,
      address: trainingClass.location
    };
  }

  return instance;
}

function eventLocationJsonLd(course: Course, trainingClass: TrainingClass) {
  const courseUrl = `${SITE_URL}/cursos/${course.slug}/`;
  const virtualLocation = {
    "@type": "VirtualLocation",
    url: courseUrl
  };

  if (trainingClass.modality === "Ao vivo online" || trainingClass.modality === "Gravado") {
    return {
      eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
      location: virtualLocation
    };
  }

  const physicalLocation = hasDefinedLocation(trainingClass)
    ? {
        "@type": "Place",
        name: trainingClass.location,
        address: trainingClass.location
      }
    : undefined;

  if (trainingClass.modality === "Híbrido") {
    return {
      eventAttendanceMode: "https://schema.org/MixedEventAttendanceMode",
      location: physicalLocation ? [physicalLocation, virtualLocation] : virtualLocation
    };
  }

  return {
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    ...(physicalLocation ? { location: physicalLocation } : {})
  };
}

/**
 * Converte as turmas públicas futuras em eventos Schema.org.
 * `today` é injetável para manter o filtro determinístico nos testes.
 */
export function buildAgendaEventJsonLd(
  courses: Course[],
  classes: TrainingClass[],
  today: string | Date = new Date()
) {
  // Brasil não observa horário de verão desde 2019: offset fixo de -03:00 evita
  // que o filtro de "hoje" avance um dia cedo demais em relação a UTC no fim da tarde/noite.
  const todayKey =
    typeof today === "string" ? today.slice(0, 10) : new Date(today.getTime() - 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const coursesById = new Map(courses.map((course) => [course.id, course]));

  return classes
    .filter((trainingClass) => trainingClass.status !== "Encerrada" && trainingClass.startDate.slice(0, 10) >= todayKey)
    .map((trainingClass) => {
      const course = coursesById.get(trainingClass.courseId);

      if (!course) {
        return null;
      }

      const locationData = eventLocationJsonLd(course, trainingClass);
      const price = trainingClass.price > 0 ? trainingClass.price : course.price;
      const event: Record<string, unknown> = {
        "@context": "https://schema.org",
        "@type": "Event",
        name: getPublicCourseName(course.title),
        description: expandDepartmentPersonal(course.shortDescription || course.fullDescription),
        startDate: trainingClass.startDate,
        eventStatus: "https://schema.org/EventScheduled",
        organizer: {
          "@type": "Organization",
          name: organizationJsonLd.name,
          url: organizationJsonLd.url
        },
        url: `${SITE_URL}/cursos/${course.slug}/`,
        ...locationData
      };

      if (trainingClass.endDate) {
        event.endDate = trainingClass.endDate;
      }

      if (course.image) {
        event.image = course.image.startsWith("http") ? course.image : `${SITE_URL}${course.image.startsWith("/") ? "" : "/"}${course.image}`;
      }

      if (price > 0) {
        event.offers = {
          "@type": "Offer",
          price,
          priceCurrency: "BRL",
          url: `${SITE_URL}/cursos/${course.slug}/`
        };
      }

      return event;
    })
    .filter((event): event is Record<string, unknown> => Boolean(event));
}

export function getCourseFaqItems(course: Course, content?: CoursePublicContent, trainingClass?: TrainingClass) {
  if (content?.faqItems?.length) {
    return content.faqItems;
  }

  return [
    {
      question: "Como faço minha inscrição?",
      answer: trainingClass
        ? `Clique em “Enviar pré-inscrição”, selecione a turma e envie a solicitação para o ${getPublicCourseName(course.title)}.`
        : "Este curso ainda não tem turma aberta. Clique em “Manifestar interesse” para receber a próxima agenda."
    },
    {
      question: "Recebo certificado?",
      answer: `Sim. O ${getPublicCourseName(course.title)} tem carga de ${resolveDurationLabel(course, trainingClass)} e certificado incluso conforme o fluxo de inscrição.`
    },
    {
      question: "Órgãos públicos podem contratar?",
      answer: "Sim. A RH Cursos atende órgãos públicos e empresas com turmas abertas, treinamentos in company e propostas sob medida."
    }
  ];
}

export function buildCourseJsonLd(
  course: Course,
  classes: TrainingClass[],
  content?: CoursePublicContent
) {
  const courseClasses = classes.filter((trainingClass) => trainingClass.courseId === course.id);
  const faqItems = getCourseFaqItems(
    course,
    content,
    courseClasses.find(isEnrollmentClassOpen) ?? courseClasses[0]
  );
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: getPublicCourseName(course.title),
    description: expandDepartmentPersonal(course.fullDescription || course.shortDescription),
    provider: organizationJsonLd,
    url: `${SITE_URL}/cursos/${course.slug}/`
  };

  if (courseClasses.length) {
    jsonLd.hasCourseInstance = courseClasses.map(courseInstanceJsonLd);
  }

  return {
    course: jsonLd,
    faq: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer
        }
      }))
    }
  };
}

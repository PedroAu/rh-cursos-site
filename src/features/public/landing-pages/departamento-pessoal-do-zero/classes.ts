import { DP_ZERO_COURSE_NAME } from "@/features/public/landing-pages/departamento-pessoal-do-zero/content";
import { company } from "@/lib/company";

export type DpZeroClassMode = "online" | "presencial";

export type DpZeroClass = {
  mode: DpZeroClassMode;
  /** Datas no formato AAAA-MM-DD. Ausente quando não há data de abertura definida. */
  enrollmentOpensOn?: string;
  /** Só na turma que foge do padrão da modalidade. */
  special?: { hours: number; price: string; schedule: string };
  /** No online, é o prazo de entrega do projeto final. */
  endsOn: string;
  meetings: readonly string[];
};

// Calendário aprovado em 21/12/2026: online nos meses ímpares, presencial nos pares.
// A turma diurna de 24 horas, em agosto, foi incluída em 29/12/2026.
export const dpZeroClasses: readonly DpZeroClass[] = [
  {
    mode: "online",
    enrollmentOpensOn: "2027-01-04",
    endsOn: "2027-02-16",
    meetings: ["2027-01-19", "2027-01-21", "2027-01-28", "2027-02-02"]
  },
  {
    mode: "presencial",
    enrollmentOpensOn: "2027-01-04",
    endsOn: "2027-02-26",
    meetings: ["2027-02-15", "2027-02-16", "2027-02-17", "2027-02-18", "2027-02-19", "2027-02-22", "2027-02-23", "2027-02-24", "2027-02-25", "2027-02-26"]
  },
  {
    mode: "online",
    enrollmentOpensOn: "2027-02-16",
    endsOn: "2027-04-01",
    meetings: ["2027-03-09", "2027-03-11", "2027-03-16", "2027-03-18"]
  },
  {
    mode: "presencial",
    enrollmentOpensOn: "2027-02-26",
    endsOn: "2027-04-26",
    meetings: ["2027-04-12", "2027-04-13", "2027-04-14", "2027-04-15", "2027-04-16", "2027-04-19", "2027-04-20", "2027-04-22", "2027-04-23", "2027-04-26"]
  },
  {
    mode: "online",
    enrollmentOpensOn: "2027-04-29",
    endsOn: "2027-06-22",
    meetings: ["2027-05-20", "2027-06-01", "2027-06-03", "2027-06-08"]
  },
  {
    mode: "presencial",
    enrollmentOpensOn: "2027-04-26",
    endsOn: "2027-06-24",
    meetings: ["2027-06-09", "2027-06-10", "2027-06-14", "2027-06-15", "2027-06-16", "2027-06-17", "2027-06-21", "2027-06-22", "2027-06-23", "2027-06-24"]
  },
  {
    mode: "online",
    enrollmentOpensOn: "2027-06-22",
    endsOn: "2027-08-05",
    meetings: ["2027-07-13", "2027-07-15", "2027-07-20", "2027-07-22"]
  },
  {
    mode: "presencial",
    enrollmentOpensOn: "2027-06-25",
    endsOn: "2027-08-20",
    meetings: ["2027-08-09", "2027-08-10", "2027-08-11", "2027-08-12", "2027-08-13", "2027-08-16", "2027-08-17", "2027-08-18", "2027-08-19", "2027-08-20"]
  },
  {
    mode: "presencial",
    endsOn: "2027-08-25",
    meetings: ["2027-08-23", "2027-08-24", "2027-08-25"],
    special: { hours: 24, price: "R$ 1.449,90", schedule: "8h30 às 17h30" }
  },
  {
    mode: "online",
    enrollmentOpensOn: "2027-08-24",
    endsOn: "2027-10-07",
    meetings: ["2027-09-14", "2027-09-16", "2027-09-21", "2027-09-23"]
  },
  {
    mode: "presencial",
    enrollmentOpensOn: "2027-08-23",
    endsOn: "2027-10-22",
    meetings: ["2027-10-07", "2027-10-08", "2027-10-13", "2027-10-14", "2027-10-15", "2027-10-18", "2027-10-19", "2027-10-20", "2027-10-21", "2027-10-22"]
  },
  {
    mode: "online",
    enrollmentOpensOn: "2027-10-26",
    endsOn: "2027-12-16",
    meetings: ["2027-11-16", "2027-11-18", "2027-11-30", "2027-12-02"]
  },
  {
    mode: "presencial",
    enrollmentOpensOn: "2027-10-25",
    endsOn: "2027-12-22",
    meetings: ["2027-12-09", "2027-12-10", "2027-12-13", "2027-12-14", "2027-12-15", "2027-12-16", "2027-12-17", "2027-12-20", "2027-12-21", "2027-12-22"]
  }
];

export const dpZeroModes = {
  online: { label: "Online", price: "R$ 297", schedule: "19h30 às 21h30 (Brasília)" },
  presencial: { label: "Presencial", price: "R$ 1.749,90", schedule: "18h30 às 22h30" }
} as const;

const MONTHS = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"
];
const WEEKDAYS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

function parts(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return { year, month, day };
}

export function monthName(date: string) {
  return MONTHS[parts(date).month - 1];
}

export function weekdayName(date: string) {
  const { year, month, day } = parts(date);
  return WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

export function shortDate(date: string, withYear = false) {
  const [year, month, day] = date.split("-");
  return withYear ? `${day}/${month}/${year}` : `${day}/${month}`;
}

/** Ex.: "19, 21 e 28 de janeiro; 2 de fevereiro". */
export function formatMeetings(meetings: readonly string[]) {
  const byMonth = new Map<string, number[]>();
  for (const date of meetings) {
    byMonth.set(monthName(date), [...(byMonth.get(monthName(date)) ?? []), parts(date).day]);
  }
  return [...byMonth]
    .map(([month, days]) => {
      const list = days.length > 1 ? `${days.slice(0, -1).join(", ")} e ${days.at(-1)}` : `${days[0]}`;
      return `${list} de ${month}`;
    })
    .join("; ");
}

/** Data de hoje em Brasília, no formato AAAA-MM-DD. */
export function todayInBrasilia(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(now);
}

export function classWhatsappUrl(item: DpZeroClass) {
  const mode = dpZeroModes[item.mode].label.toLowerCase();
  const text = `Olá! Tenho interesse na ${DP_ZERO_COURSE_NAME}, turma ${mode} que começa em ${shortDate(item.meetings[0], true)}.`;
  return `${company.links.whatsapp}?text=${encodeURIComponent(text)}`;
}

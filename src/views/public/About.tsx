"use client";

import { Check, Diamond, Gem, Scale, Section, SquareDashedMousePointer } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAppStore } from "@/lib/app-store";
import { company } from "@/lib/company";
import { Link } from "@/lib/router-compat";
import { cn } from "@/lib/utils";

function countLabel(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`;
}

const values = [
  "Ética e transparência em todas as relações.",
  "Responsabilidade, comprometimento e honestidade em cada treinamento.",
  "Atualização do conhecimento e atenção aos resultados da formação.",
  "Estímulo à iniciativa, motivação, criatividade e comunicação."
];

const solutions = [
  {
    description:
      "Presenciais e online, com temas atualizados para as áreas pública e privada, focados em qualificação técnica e atualização profissional.",
    glyph: "§",
    tint: "linear-gradient(135deg,var(--tk-brand),color-mix(in srgb,var(--tk-brand) 76%,var(--tk-accent)))",
    title: "Cursos abertos"
  },
  {
    description:
      "Programas definidos com cada instituição, com horário, agenda, conteúdo e condições descritos na proposta.",
    glyph: "◆",
    tint: "linear-gradient(135deg,var(--tk-accent),color-mix(in srgb,var(--tk-accent) 72%,white))",
    title: "Treinamentos in company"
  },
  {
    description:
      "Atendimento a órgãos públicos e empresas para avaliar demandas de processos, requisitos e desenvolvimento de pessoas.",
    glyph: "◈",
    tint: "linear-gradient(135deg,color-mix(in srgb,var(--tk-brand) 60%,var(--tk-focus)),color-mix(in srgb,var(--tk-focus) 78%,white))",
    title: "Consultoria empresarial"
  }
];

const trackDefinitions = [
  {
    audience: "Servidores do DP, RH, gestores de contratos e contadores da Administração Pública.",
    description: "Da legislação trabalhista à conformidade digital com eSocial, FGTS Digital e LGPD.",
    icon: Section,
    matchCategories: ["Departamento Pessoal", "eSocial"],
    tint: "linear-gradient(135deg,var(--tk-brand),color-mix(in srgb,var(--tk-brand) 76%,var(--tk-accent)))",
    title: "Departamento Pessoal, Folha & eSocial"
  },
  {
    audience: "Pregoeiros, gestores e fiscais de contratos, equipes de licitação e procurement público.",
    description: "Conteúdos sobre legislação, compras públicas, gestão e fiscalização de contratos e Lei nº 14.133/2021.",
    icon: Scale,
    matchCategories: ["Licitações e Contratos", "Licitações"],
    tint: "linear-gradient(135deg,color-mix(in srgb,var(--tk-brand) 72%,var(--tk-accent)),var(--tk-success))",
    title: "Licitações, Compras & Contratos"
  },
  {
    audience: "Gestores, líderes de equipe, servidores e profissionais de RH dos setores público e privado.",
    description: "Formação humanizada para líderes e equipes: inteligência emocional, cultura e gestão por resultados.",
    icon: Gem,
    matchCategories: ["Gestão de Pessoas", "Liderança"],
    tint: "linear-gradient(135deg,var(--tk-brand),color-mix(in srgb,var(--tk-success) 58%,var(--tk-brand)))",
    title: "Gestão de Pessoas & Liderança"
  },
  {
    audience: "Servidores, ouvidores, assessores de comunicação, profissionais jurídicos e atendentes.",
    description: "Do atendimento ao cidadão à redação oficial, oratória, mídias digitais e conformidade com LAI/LGPD.",
    icon: SquareDashedMousePointer,
    matchCategories: ["Comunicação"],
    tint: "linear-gradient(135deg,color-mix(in srgb,var(--tk-brand) 34%,var(--tk-cream-dark)),color-mix(in srgb,var(--tk-cream-dark) 82%,white))",
    title: "Comunicação, Redação & Atendimento"
  },
  {
    audience: "Contadores, auditores, controllers, analistas financeiros e servidores das áreas de controle.",
    description: "Conteúdos sobre contabilidade pública, obrigações acessórias, Tesouro Gerencial, SIAFI e auditoria.",
    icon: Diamond,
    matchCategories: ["Compliance", "Auditoria", "Contabilidade", "Tributos"],
    tint: "linear-gradient(135deg,var(--tk-accent),var(--tk-brand))",
    title: "Auditoria, Contabilidade & Tributos"
  },
  {
    audience: "Servidores, analistas de TI, gestores de processos e inovação, e todos que usam tecnologia no trabalho.",
    description: "Ferramentas digitais, análise de dados, modelagem de processos, IA e governança.",
    icon: Gem,
    matchCategories: ["Tecnologia"],
    tint: "linear-gradient(135deg,color-mix(in srgb,var(--tk-brand) 60%,var(--tk-focus)),color-mix(in srgb,var(--tk-focus) 78%,white))",
    title: "Tecnologia, Dados & Inovação"
  }
];

function SectionEyebrow({ children }: { children: string }) {
  return (
    <Badge tone="accent" className="w-fit px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em]">{children}</Badge>
  );
}

export function AboutPage() {
  const { courses, trainingPaths } = useAppStore();
  const institutionalStats = [
    { label: "Ano de fundação", value: String(company.foundedYear) },
    { label: "Cursos publicados", value: String(courses.length) },
    { label: "Trilhas de conhecimento", value: String(trainingPaths.length) },
    { label: "CNPJ", value: company.cnpj }
  ];
  const countsByCategory = courses.reduce<Map<string, number>>((accumulator, course) => {
    const categories = [course.category, course.pathName, ...(course.categories ?? [])].filter(Boolean) as string[];

    categories.forEach((category) => {
      accumulator.set(category, (accumulator.get(category) ?? 0) + 1);
    });

    return accumulator;
  }, new Map<string, number>());

  const tracks = trackDefinitions.map((track) => {
    const derivedCount = track.matchCategories.reduce((total, category) => total + (countsByCategory.get(category) ?? 0), 0);

    return {
      ...track,
      count: countLabel(derivedCount, "curso", "cursos")
    };
  });

  return (
    <div className="bg-tk-surface text-tk-ink">
      <section className="border-b border-tk-line bg-[image:var(--tk-gradient-soft)]">
        <div className="mx-auto w-[min(var(--tk-container),calc(100%-24px))] py-14 md:w-[min(var(--tk-container),calc(100%-40px))] md:py-16">
          <Badge tone="accent" dot className="w-fit px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em]">
            Documento institucional · Desde 2007
          </Badge>
          <h1 className="mt-5 max-w-[10ch] font-tk-display text-[2.75rem] font-bold leading-[1.03] tracking-[-0.03em] text-tk-ink md:text-[3rem]">
            Desde 2007, formação para órgãos públicos e empresas
          </h1>
          <p className="mt-4 max-w-[62ch] font-tk-serif text-[1.14rem] font-normal leading-[1.45] text-tk-ink-muted">
            A RH Cursos &amp; Soluções oferece cursos, treinamento para equipes e consultoria, com foco em eSocial,
            Departamento Pessoal e folha. Fundada em 2007, tem sede em Águas Claras, Brasília – DF. CNPJ: {company.cnpj}.
          </p>
        </div>
      </section>

      <section className="border-b border-tk-line bg-tk-surface">
        <div className="mx-auto grid w-[min(var(--tk-container),calc(100%-24px))] md:w-[min(var(--tk-container),calc(100%-40px))] md:grid-cols-2 xl:grid-cols-4">
          {institutionalStats.map((item, index) => (
            <div
              key={item.label}
              className={cn(
                "px-5 py-8 md:border-b md:border-tk-line xl:border-b-0",
                index < institutionalStats.length - 1 && "xl:border-r xl:border-tk-line",
                index >= 2 && "md:border-b-0"
              )}
            >
              <p className="font-tk-display text-[var(--tk-text-display)] font-bold tracking-[-0.02em] text-tk-brand">{item.value}</p>
              <p className="mt-1 text-sm text-tk-ink-muted">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto grid w-[min(var(--tk-container),calc(100%-24px))] gap-12 md:w-[min(var(--tk-container),calc(100%-40px))] lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <SectionEyebrow>Nossa história</SectionEyebrow>
            <h2 className="mt-2 max-w-[12ch] font-tk-display text-[2rem] font-bold leading-[1.08] tracking-[-0.02em] text-tk-ink">
              Formação ligada à rotina de trabalho
            </h2>
          </div>
          <div className="space-y-5 text-[15px] leading-8 text-tk-ink-muted">
            <p>
              Fundada em 2007, a RH Cursos &amp; Soluções atua com cursos abertos, treinamentos in company e consultoria empresarial.
            </p>
            <p>
              eSocial, Departamento Pessoal e folha orientam a formação em rotinas de pessoal. O portfólio também reúne
              temas de licitações, contratos, gestão de pessoas, contabilidade e tecnologia.
            </p>
            <p>
              Os cursos são organizados por temas e níveis. O programa de cada edição informa o público, o conteúdo e as condições de participação.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--rh-paper-line)] bg-[var(--rh-paper-a)] py-16">
        <div className="mx-auto w-[min(var(--tk-container),calc(100%-24px))] md:w-[min(var(--tk-container),calc(100%-40px))]">
          <SectionEyebrow>Propósito</SectionEyebrow>
          <h2 className="mt-2 font-tk-display text-[2rem] font-bold leading-[1.08] tracking-[-0.02em] text-tk-ink">
            Missão, visão e filosofia
          </h2>

          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {[
              {
                body: "Formar profissionais para suas atividades de trabalho e apoiar o desenvolvimento das equipes e organizações.",
                title: "Missão"
              },
              {
                body: "Ser reconhecida pela qualidade da formação e pela contribuição ao trabalho de profissionais em todo o Brasil.",
                title: "Visão"
              },
              {
                body: "Ensinar com ética, transparência e participação, relacionando explicações técnicas, exercícios e trabalho em equipe.",
                title: "Filosofia"
              }
            ].map((item) => (
              <Card
                key={item.title}
                className="rounded-tk-card border-tk-line bg-tk-surface"
              >
                <CardContent className="p-8">
                  <h3 className="font-tk-display text-[1.5rem] font-bold tracking-[-0.02em] text-tk-brand">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-tk-ink-muted">{item.body}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-10">
            <SectionEyebrow>Valores que nos orientam</SectionEyebrow>
            <div className="mt-4 grid gap-x-10 gap-y-4 md:grid-cols-2">
              {values.map((item) => (
                <div key={item} className="flex gap-3 text-sm leading-6 text-tk-ink-muted">
                  <div className="mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-tk-accent-soft text-tk-accent-strong">
                    <Check className="h-3.5 w-3.5" />
                  </div>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto w-[min(var(--tk-container),calc(100%-24px))] md:w-[min(var(--tk-container),calc(100%-40px))]">
          <SectionEyebrow>O que fazemos</SectionEyebrow>
          <h2 className="mt-2 font-tk-display text-[2rem] font-bold leading-[1.08] tracking-[-0.02em] text-tk-ink">
            Soluções educacionais integradas
          </h2>
          <p className="mt-3 max-w-[60ch] text-[15px] leading-8 text-tk-ink-muted">
            Um conjunto de soluções educacionais e de consultoria adaptadas à realidade de cada cliente.
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {solutions.map((item) => {
              return (
                <Card
                  key={item.title}
                  className="rounded-tk-card border-tk-line bg-tk-surface"
                >
                  <CardContent className="p-8">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-tk-field-lg text-white"
                      style={{ background: item.tint }}
                    >
                      <span aria-hidden="true" className="font-tk-display text-[20px] font-bold leading-none">
                        {item.glyph}
                      </span>
                    </div>
                    <h3 className="mt-4 font-tk-display text-[1.5rem] font-bold tracking-[-0.02em] text-tk-ink">{item.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-tk-ink-muted">{item.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-tk-line bg-tk-surface-2 py-16">
        <div className="mx-auto w-[min(var(--tk-container),calc(100%-24px))] md:w-[min(var(--tk-container),calc(100%-40px))]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionEyebrow>Áreas de conhecimento</SectionEyebrow>
              <h2 className="mt-2 font-tk-display text-[2rem] font-bold leading-[1.08] tracking-[-0.02em] text-tk-ink">
                {countLabel(trainingPaths.length, "trilha", "trilhas")},{" "}
                {countLabel(courses.length, "curso publicado", "cursos publicados")}
              </h2>
            </div>
            <p className="max-w-[38ch] text-sm leading-7 text-tk-ink-muted">
              As trilhas agrupam cursos por área. Consulte os programas para identificar o nível e o recorte adequados à sua rotina.
            </p>
          </div>

          <div className="mt-8 grid gap-5 xl:grid-cols-2">
            {tracks.map((track) => {
              const Icon = track.icon;

              return (
                <Card
                  key={track.title}
                  className="rounded-tk-card border-tk-line bg-tk-surface"
                >
                  <CardContent className="flex gap-5 p-7">
                    <div
                      className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-tk-card-compact text-white"
                      style={{ background: track.tint }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-baseline gap-2">
                        <h3 className="font-tk-display text-base font-bold tracking-[-0.01em] text-tk-ink">{track.title}</h3>
                        <span className="text-[11px] font-semibold text-tk-accent-strong">{track.count}</span>
                      </div>
                      <p className="mt-2 text-sm leading-7 text-tk-ink-muted">{track.description}</p>
                      <p className="mt-2 text-xs leading-6 text-tk-ink-muted">
                        <strong className="text-tk-ink">Público:</strong> {track.audience}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto grid w-[min(var(--tk-container),calc(100%-24px))] gap-12 md:w-[min(var(--tk-container),calc(100%-40px))] lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <SectionEyebrow>Metodologia</SectionEyebrow>
            <h2 className="mt-2 max-w-[10ch] font-tk-display text-[2rem] font-bold leading-[1.08] tracking-[-0.02em] text-tk-ink">
              Exercícios ligados à rotina de trabalho
            </h2>
          </div>
          <div className="space-y-5 text-[15px] leading-8 text-tk-ink-muted">
            <p>
              As capacitações combinam explicações, participação e exercícios para relacionar o conteúdo à rotina de trabalho. As atividades e o uso de sistemas ou ferramentas digitais dependem do programa de cada edição.
            </p>
            <p>
              Consulte a modalidade, o nível e os conhecimentos prévios indicados no programa antes de escolher sua formação.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-tk-brand py-16 text-center text-tk-surface">
        <div className="mx-auto w-[min(var(--tk-container),calc(100%-24px))] md:w-[min(var(--tk-container),calc(100%-40px))]">
          <h2 className="mt-3 font-tk-display text-[var(--tk-text-display)] font-bold tracking-[-0.03em]">Planeje a formação da sua equipe</h2>
          <p className="mx-auto mt-4 max-w-[52ch] font-tk-serif text-[1.14rem] font-normal leading-[1.5] text-white/82">
            Informe o tema, o público e o objetivo para avaliar cursos, treinamento para equipes ou consultoria.
          </p>
          <div className="mt-8">
            <Button asChild variant="secondary" size="lg" className="bg-white text-tk-brand hover:bg-white/90">
              <Link to="/falar-com-especialista">Fale com um especialista →</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

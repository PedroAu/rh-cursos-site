"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, Clock3, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useHotkey } from "@/hooks/use-hotkey";
import { useAppStore } from "@/lib/app-store";
import { getPublicCourseName } from "@/lib/seo";
import { normalizeSearchText } from "@/lib/search-normalization";
import { getDisplayableEnrollmentClasses, getOpenEnrollmentClasses, resolveDisplayPrice, resolveDurationLabel } from "@/lib/enrollment-class-resolution";
import { PUBLIC_COURSE_STATUSES } from "@/lib/domain/course-enums";
import { Link, useSearchParams } from "@/lib/router-compat";
import { cn, currency, parseDate } from "@/lib/utils";
import type { Course, TrainingClass } from "@/types";

type CatalogEntry = {
  category: string;
  course: Course;
  gradient: string;
  price: number | null;
  spotColorClass: string;
  spotLabel: string;
  trainingClass?: TrainingClass;
};

const CATEGORY_GRADIENTS = [
  "linear-gradient(135deg,var(--tk-brand),color-mix(in srgb,var(--tk-brand) 76%,var(--tk-accent)))",
  "linear-gradient(135deg,var(--tk-accent),color-mix(in srgb,var(--tk-accent) 72%,white))",
  "linear-gradient(135deg,var(--tk-success),color-mix(in srgb,var(--tk-success) 70%,var(--tk-accent)))",
  "linear-gradient(135deg,color-mix(in srgb,var(--tk-brand) 60%,var(--tk-focus)),color-mix(in srgb,var(--tk-focus) 78%,white))",
  "linear-gradient(135deg,color-mix(in srgb,var(--tk-brand) 34%,var(--tk-cream-dark)),color-mix(in srgb,var(--tk-cream-dark) 82%,white))",
  "linear-gradient(135deg,color-mix(in srgb,var(--tk-brand) 68%,var(--tk-success)),var(--tk-success))"
] as const;

const CATEGORY_ALIASES: Record<string, string> = {
  "DP, Folha & eSocial": "Departamento Pessoal",
  Comunicação: "Comunicação",
  Compliance: "Compliance",
  "Departamento Pessoal": "Departamento Pessoal",
  "Gestão de Pessoas": "Gestão de Pessoas",
  "Gestão Pública": "Gestão Pública",
  Liderança: "Liderança",
  "LGPD e Privacidade": "LGPD e Privacidade",
  "Licitações e Contratos": "Licitações e Contratos",
  Tecnologia: "Tecnologia",
  eSocial: "eSocial"
};

const COURSES_PER_PAGE = 9;

function normalizeCategory(course: Course) {
  const source = course.category ?? course.pathName;
  return CATEGORY_ALIASES[source] ?? source;
}

function createCategoryGradient(category: string) {
  const hash = Array.from(category).reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return CATEGORY_GRADIENTS[hash % CATEGORY_GRADIENTS.length];
}

function createSpotMeta(trainingClass?: TrainingClass) {
  if (!trainingClass) {
    return {
      label: "Sem turma aberta",
      colorClass: "bg-[color:color-mix(in_srgb,var(--tk-brand)_12%,white)] text-tk-brand"
    };
  }

  if (trainingClass.status === "Poucas vagas") {
    return {
      label: "Poucas vagas",
      colorClass: "bg-[color:color-mix(in_srgb,var(--tk-error)_72%,black)] text-white"
    };
  }

  if (trainingClass.status === "Em breve") {
    return { label: "Turma nova", colorClass: "bg-tk-brand text-white" };
  }

  return { label: "Inscrições abertas", colorClass: "bg-tk-success text-white" };
}

function formatCatalogDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(parseDate(value)).replace(".", "");
}

function buildCatalogEntries(courses: Course[], classes: TrainingClass[]) {
  return courses
    .filter((course) => PUBLIC_COURSE_STATUSES.includes(course.status))
    .map((course) => {
      const category = normalizeCategory(course);
      const openClasses = getOpenEnrollmentClasses(classes, course.id);
      // Sem inscrição aberta, a próxima turma "Em breve" ainda orienta o visitante.
      const trainingClass =
        openClasses[0] ??
        getDisplayableEnrollmentClasses(classes, course.id).find((item) => item.status === "Em breve");
      const spot = createSpotMeta(trainingClass);

      return {
        category,
        course,
        gradient: createCategoryGradient(category),
        price: resolveDisplayPrice(trainingClass?.price, course.price),
        spotColorClass: spot.colorClass,
        spotLabel: spot.label,
        trainingClass
      } satisfies CatalogEntry;
    })
    .sort((left, right) => {
      const leftDate = left.trainingClass ? parseDate(left.trainingClass.startDate).getTime() : Number.POSITIVE_INFINITY;
      const rightDate = right.trainingClass ? parseDate(right.trainingClass.startDate).getTime() : Number.POSITIVE_INFINITY;

      if (leftDate !== rightDate) {
        return leftDate - rightDate;
      }

      return left.course.title.localeCompare(right.course.title);
    });
}

function getCourseModalities(course: Course) {
  return course.modalities?.length ? course.modalities : [course.modality];
}

function formatCourseModalities(course: Course) {
  return getCourseModalities(course).join(" · ");
}

export function CoursesPage() {
  const { courses, classes } = useAppStore();
  const [params, setParams] = useSearchParams();
  const paramsQuery = params.get("q") ?? "";
  const paramsCategory = params.get("category") ?? "";
  const requestedPage = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  const [query, setQuery] = useState(paramsQuery);
  const searchRef = useRef<HTMLInputElement>(null);
  const syncingFromUrlRef = useRef(false);

  const activeCategory = paramsCategory;
  const debouncedQuery = useDebouncedValue(query);

  useEffect(() => {
    setQuery((current) => {
      if (current === paramsQuery) return current;
      syncingFromUrlRef.current = true;
      return paramsQuery;
    });
  }, [paramsQuery]);

  useHotkey(
    (event) => event.key === "/" && !["INPUT", "TEXTAREA"].includes((event.target as HTMLElement).tagName),
    (event) => {
      event.preventDefault();
      searchRef.current?.focus();
    }
  );

  const catalogEntries = useMemo(() => buildCatalogEntries(courses, classes), [classes, courses]);
  const categories = useMemo(
    () => [...new Set(catalogEntries.map((entry) => entry.category))].sort((left, right) => left.localeCompare(right)),
    [catalogEntries]
  );

  const filteredEntries = useMemo(() => {
    const normalizedQuery = normalizeSearchText(debouncedQuery);

    return catalogEntries.filter((entry) => {
      const matchesQuery =
        !normalizedQuery ||
        normalizeSearchText(
          [
            entry.course.title,
            entry.category,
            entry.course.pathName,
            entry.course.shortDescription,
            ...getCourseModalities(entry.course)
          ].join(" ")
        ).includes(normalizedQuery);

      const matchesCategory = !activeCategory || entry.category === activeCategory;
      return matchesQuery && matchesCategory;
    });
  }, [activeCategory, catalogEntries, debouncedQuery]);

  const syncParams = useCallback((nextQuery: string, nextCategory: string, nextPage = 1) => {
    const next = new URLSearchParams();

    if (nextQuery.trim()) {
      next.set("q", nextQuery.trim());
    }

    if (nextCategory) {
      next.set("category", nextCategory);
    }

    if (nextPage > 1) {
      next.set("page", String(nextPage));
    }

    setParams(next);
  }, [setParams]);

  useEffect(() => {
    if (syncingFromUrlRef.current) {
      if (debouncedQuery !== paramsQuery) return;
      syncingFromUrlRef.current = false;
    }

    if (paramsQuery === debouncedQuery) return;
    syncParams(debouncedQuery, activeCategory);
  }, [activeCategory, debouncedQuery, paramsQuery, syncParams]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / COURSES_PER_PAGE));
  const currentPage = Math.min(requestedPage, totalPages);
  const paginatedEntries = filteredEntries.slice(
    (currentPage - 1) * COURSES_PER_PAGE,
    currentPage * COURSES_PER_PAGE
  );

  useEffect(() => {
    if (requestedPage <= totalPages) return;
    syncParams(paramsQuery, paramsCategory, totalPages);
  }, [paramsCategory, paramsQuery, requestedPage, syncParams, totalPages]);

  const clearFilters = () => {
    setQuery("");
    syncParams("", activeCategory);
  };

  return (
    <div className="bg-[var(--tk-surface-2)]">
      <section className="border-b border-[var(--rh-paper-line)] bg-[image:var(--tk-gradient-soft)] py-16 md:py-14">
        <div className="mx-auto max-w-[1100px] px-4 sm:px-6 xl:px-10">
          <div className="space-y-8">
            <div className="space-y-4">
              <Badge tone="accent" dot className="w-fit px-4 py-2 text-sm">
                Cursos abertos · Catálogo
              </Badge>
              <h1 className="max-w-[20ch] font-tk-display text-[2.25rem] font-bold leading-[1.08] tracking-[-0.02em] text-tk-ink sm:text-[2.5rem] lg:text-[2.75rem]">
                Encontre o curso para sua rotina de <em className="italic text-tk-accent-strong">trabalho</em>
              </h1>
              <p className="max-w-[58ch] font-tk-serif text-[1.125rem] font-normal leading-[1.45] text-tk-ink-muted sm:text-[1.25rem] lg:text-[1.35rem]">
                Explore temas de eSocial, Departamento Pessoal, folha e gestão pública. Consulte o programa e as condições de cada edição.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4" data-testid="ui-courses-filters">
              <div role="search" className="relative w-full max-w-[360px]">
                <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-tk-ink-muted" />
                <Input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(event) => {
                    const nextValue = event.target.value;
                    setQuery(nextValue);
                  }}
                  aria-label="Buscar no catálogo"
                  placeholder="Buscar por tema, área ou palavra-chave"
                  className="h-12 px-11 pr-12"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    aria-label="Limpar busca do catálogo"
                    className="absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-tk-ink-muted transition hover:bg-[var(--rh-paper-a)] hover:text-tk-ink"
                  >
                    ×
                  </button>
                ) : null}
              </div>
              <p className="text-sm text-tk-ink-muted" aria-live="polite">
                <strong className="font-semibold text-tk-ink">{filteredEntries.length}</strong>
                {filteredEntries.length === catalogEntries.length ? ` curso${catalogEntries.length === 1 ? "" : "s"} no catálogo` : ` de ${catalogEntries.length} curso${catalogEntries.length === 1 ? "" : "s"}`}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-tk-surface py-10">
        <div className="mx-auto max-w-[1100px] px-4 sm:px-6 xl:px-10">
          {categories.length > 1 ? (
            <div className="mb-8 flex flex-wrap gap-[9px]">
              <Chip variant="filter" active={!activeCategory} onClick={() => syncParams(query, "")}>
                Todos
              </Chip>
              {categories.map((category) => (
                <Chip key={category} variant="filter" active={activeCategory === category} onClick={() => syncParams(query, category)}>
                  {category}
                </Chip>
              ))}
            </div>
          ) : null}

          {filteredEntries.length ? (
            <div className="grid gap-[22px] md:grid-cols-2 xl:grid-cols-3">
              {paginatedEntries.map((entry) => (
                <CatalogSessionCard key={`${entry.course.id}-${entry.trainingClass?.id ?? "sem-turma"}`} entry={entry} />
              ))}
            </div>
          ) : (
            <Card variant="base" className="px-8 py-16 text-center">
              <h2 className="font-tk-display text-2xl font-bold text-tk-ink">Nenhum curso encontrado</h2>
              <p className="mx-auto mt-3 max-w-[44ch] font-tk-serif text-lg font-normal leading-8 text-tk-ink-muted">
                Ajuste a busca ou fale com um especialista para uma turma sob medida.
              </p>
              <Button asChild variant="outline" className="mt-6">
                <Link to="/falar-com-especialista">Falar com especialista</Link>
              </Button>
            </Card>
          )}

          {filteredEntries.length > COURSES_PER_PAGE ? (
            <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Paginação do catálogo">
              <Button
                type="button"
                variant="outline"
                disabled={currentPage === 1}
                onClick={() => syncParams(paramsQuery, paramsCategory, currentPage - 1)}
              >
                Página anterior
              </Button>
              <span className="text-sm text-tk-ink-muted" aria-live="polite">
                Página {currentPage} de {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                disabled={currentPage === totalPages}
                onClick={() => syncParams(paramsQuery, paramsCategory, currentPage + 1)}
              >
                Próxima página
              </Button>
            </nav>
          ) : null}
        </div>
      </section>

      <section className="border-y border-[var(--rh-paper-line)] bg-[var(--rh-paper-a)] py-14">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-10 px-4 sm:px-6 xl:px-10">
          <div className="max-w-[50ch]">
            <Badge tone="neutral" className="w-fit border-transparent bg-tk-brand px-4 py-2 text-sm text-tk-surface">
              Para equipes
            </Badge>
            <h2 className="mt-4 max-w-[18ch] font-tk-display text-[2rem] font-bold leading-[1.15] tracking-[-0.02em] text-tk-ink">
              Não achou a turma ideal para o seu time?
            </h2>
            <p className="mt-3 font-tk-serif text-[1.3rem] font-normal leading-[1.45] text-tk-ink-muted">
              Descreva o tema, o contexto e o calendário da sua organização para avaliação da equipe.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/in-company">Conhecer in-company</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/in-company#quote-form">Solicitar proposta</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

function CatalogSessionCard({ entry }: { entry: CatalogEntry }) {
  const isOpenClass = Boolean(entry.trainingClass);
  return (
    <Card variant="base" interactive className="flex flex-col overflow-hidden p-0 motion-reduce:transform-none">
      <div className="flex h-28 items-start justify-between p-[16px_18px]" style={{ background: entry.gradient }}>
        <span className="rounded-full bg-white px-[10px] py-[5px] text-[11px] font-semibold uppercase tracking-[0.04em] text-tk-brand-hover">
          {entry.category}
        </span>
        <span className={cn("rounded-full px-[10px] py-[5px] text-[11px] font-semibold", entry.spotColorClass)}>
          {entry.spotLabel}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-[14px] p-[20px_22px_24px]">
        <h3 className="font-tk-display text-[1.25rem] font-bold leading-[1.25] tracking-[-0.01em] text-tk-ink">
          <Link
            to={`/cursos/${entry.course.slug}`}
            className="transition-colors hover:text-tk-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tk-accent-strong focus-visible:ring-offset-2"
          >
            {getPublicCourseName(entry.course.title)}
          </Link>
        </h3>

        <div className="space-y-2 text-[0.82rem] text-tk-ink-muted">
          {isOpenClass ? (
            <div className="flex items-center gap-2">
              <CalendarDays aria-hidden="true" className="h-[15px] w-[15px]" />
              <span>{formatCatalogDate(entry.trainingClass!.startDate)}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <CalendarDays aria-hidden="true" className="h-[15px] w-[15px]" />
              <span>Sem turma aberta · {formatCourseModalities(entry.course)}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Clock3 aria-hidden="true" className="h-[15px] w-[15px]" />
            <span>{isOpenClass ? `${entry.trainingClass!.modality} · ${resolveDurationLabel(entry.course, entry.trainingClass)}` : `${formatCourseModalities(entry.course)} · ${entry.course.durationLabel}`}</span>
          </div>
        </div>

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-[var(--tk-line)] pt-[14px]">
          <div>
            <div className="text-[0.82rem] text-tk-ink-muted">{entry.price === null ? "valor" : "a partir de"}</div>
            <div className="font-tk-display text-xl font-bold text-tk-accent-strong">
              {entry.price === null ? "Sob consulta" : currency(entry.price)}
            </div>
          </div>
          <Link
            to={`/cursos/${entry.course.slug}`}
            className="text-sm font-semibold text-tk-accent-strong transition hover:text-tk-brand-hover"
          >
            {isOpenClass ? "Ver turma →" : "Ver detalhes →"}
          </Link>
        </div>
      </div>
    </Card>
  );
}

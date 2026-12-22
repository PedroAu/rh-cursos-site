"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, FileText, Globe2 } from "lucide-react";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { SITE_PAGES } from "@/features/admin/pages/model/site-pages";
import { useCourseStore } from "@/lib/contexts/course-context";
import type { CoursePublicContent } from "@/types";
import {
  COURSE_PUBLIC_CONTENT_LIMITS,
  isAllowedCoursePublicContentHref,
} from "@edge/_shared/course-public-content-validation";

type EditorDraft = {
  heroSubtitle: string;
  highlights: string;
  faqItems: string;
  sidebar: string;
  corporateCta: string;
  testimonialOverride: string;
  published: boolean;
};

const emptyDraft: EditorDraft = {
  heroSubtitle: "",
  highlights: "[]",
  faqItems: "[]",
  sidebar: "{}",
  corporateCta: "{}",
  testimonialOverride: "{}",
  published: false,
};

const optionalText = (max: number) => z.string().trim().max(max).optional();
const highlightsSchema = z.array(z.object({
  title: z.string().trim().min(1).max(COURSE_PUBLIC_CONTENT_LIMITS.highlightTitle),
  description: z.string().trim().min(1).max(COURSE_PUBLIC_CONTENT_LIMITS.highlightDescription),
}).strict()).max(COURSE_PUBLIC_CONTENT_LIMITS.highlights);
const faqItemsSchema = z.array(z.object({
  question: z.string().trim().min(1).max(COURSE_PUBLIC_CONTENT_LIMITS.faqQuestion),
  answer: z.string().trim().min(1).max(COURSE_PUBLIC_CONTENT_LIMITS.faqAnswer),
}).strict()).max(COURSE_PUBLIC_CONTENT_LIMITS.faqItems);
const sidebarSchema = z.object({
  investmentLabel: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.label),
  installmentText: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.shortText),
  nextClassesLabel: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.label),
  nextClassesEmptyLabel: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.shortText),
  guaranteeTitle: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.label),
  guaranteeText: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.text),
  supportTitle: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.label),
  supportText: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.text),
  supportCtaLabel: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.label),
  programPdfLabel: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.label),
  preEnrollmentLabel: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.label),
}).strict();
const ctaHrefSchema = z
  .string()
  .trim()
  .max(COURSE_PUBLIC_CONTENT_LIMITS.href)
  .refine(
    isAllowedCoursePublicContentHref,
    "Link deve ser um caminho relativo ou usar https://rhcursos.com.br"
  )
  .optional();
const corporateCtaSchema = z.object({
  badge: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.shortLabel),
  title: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.label),
  description: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.corporateDescription),
  primaryLabel: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.shortLabel),
  primaryHref: ctaHrefSchema,
  secondaryLabel: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.shortLabel),
  secondaryHref: ctaHrefSchema,
}).strict();
const testimonialSchema = z.object({
  name: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.shortLabel),
  role: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.shortLabel),
  organization: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.label),
  text: optionalText(COURSE_PUBLIC_CONTENT_LIMITS.testimonialText),
  rating: z.number().min(1).max(5).optional(),
}).strict();

function draftFromContent(content?: CoursePublicContent): EditorDraft {
  if (!content) return emptyDraft;
  return {
    heroSubtitle: content.heroSubtitle ?? "",
    highlights: JSON.stringify(content.highlights, null, 2),
    faqItems: JSON.stringify(content.faqItems, null, 2),
    sidebar: JSON.stringify(content.sidebar, null, 2),
    corporateCta: JSON.stringify(content.corporateCta, null, 2),
    testimonialOverride: JSON.stringify(content.testimonialOverride ?? {}, null, 2),
    published: content.published,
  };
}

function parseJsonField<T>(label: string, value: string, schema: z.ZodType<T>): T {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error(`${label}: JSON inválido.`);
  }
  const result = schema.safeParse(parsed);
  if (!result.success) {
    const expected = schema instanceof z.ZodArray ? "uma lista JSON válida" : "um objeto JSON válido";
    const issue = result.error.issues[0];
    const location = issue?.path.length ? ` no campo ${issue.path.join(".")}` : "";
    const reason = issue?.code === "custom" && issue.message ? ` Motivo: ${issue.message}.` : "";
    throw new Error(`${label}: informe ${expected}; revise a estrutura e os limites${location}.${reason}`);
  }
  return result.data;
}

export function AdminPagesPage() {
  const {
    courses,
    coursePublicContents,
    refreshCoursePublicContents,
    upsertCoursePublicContent,
  } = useCourseStore();
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id ?? "");
  const selectedContent = useMemo(
    () => coursePublicContents.find((content) => content.courseId === selectedCourseId),
    [coursePublicContents, selectedCourseId]
  );
  const selectedContentRevision = useMemo(
    () => JSON.stringify(selectedContent ?? null),
    [selectedContent]
  );
  const [draft, setDraft] = useState<EditorDraft>(() => draftFromContent(selectedContent));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [conflict, setConflict] = useState(false);
  const hydratedRef = useRef({ courseId: selectedCourseId, revision: selectedContentRevision });

  useEffect(() => {
    void refreshCoursePublicContents().catch((refreshError) => {
      setError(refreshError instanceof Error ? refreshError.message : "Não foi possível carregar o conteúdo editorial.");
    });
  }, [refreshCoursePublicContents]);

  useEffect(() => {
    if (!selectedCourseId && courses[0]?.id) setSelectedCourseId(courses[0].id);
  }, [courses, selectedCourseId]);

  useEffect(() => {
    const courseChanged = hydratedRef.current.courseId !== selectedCourseId;
    const remoteChanged = hydratedRef.current.revision !== selectedContentRevision;
    if (courseChanged || !dirty) {
      setDraft(draftFromContent(selectedContent));
      setDirty(false);
      setConflict(false);
      setError("");
      hydratedRef.current = { courseId: selectedCourseId, revision: selectedContentRevision };
      return;
    }
    if (remoteChanged) {
      setConflict(true);
      setError("O conteúdo foi alterado em outra sessão. Descarte o rascunho para recarregar o conteúdo atual antes de salvar.");
    }
  }, [dirty, selectedContent, selectedContentRevision, selectedCourseId]);

  function updateDraft(patch: Partial<EditorDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
    setDirty(true);
    setError("");
  }

  function discardDraft() {
    setDraft(draftFromContent(selectedContent));
    setDirty(false);
    setConflict(false);
    setError("");
    hydratedRef.current = { courseId: selectedCourseId, revision: selectedContentRevision };
  }

  async function saveCoursePublicContent() {
    if (!selectedCourseId) return;
    if (conflict) {
      setError("O conteúdo foi alterado em outra sessão. Descarte o rascunho para recarregar o conteúdo atual antes de salvar.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const contentPayload = {
        courseId: selectedCourseId,
        updatedAt: selectedContent?.updatedAt,
        heroSubtitle: draft.heroSubtitle.trim() || null,
        highlights: parseJsonField("Destaques", draft.highlights, highlightsSchema),
        faqItems: parseJsonField("Perguntas frequentes", draft.faqItems, faqItemsSchema),
        sidebar: parseJsonField("Barra lateral", draft.sidebar, sidebarSchema),
        corporateCta: parseJsonField("CTA corporativa", draft.corporateCta, corporateCtaSchema),
        testimonialOverride: parseJsonField("Depoimento", draft.testimonialOverride, testimonialSchema),
        published: draft.published,
      };
      if (new TextEncoder().encode(JSON.stringify(contentPayload)).byteLength > COURSE_PUBLIC_CONTENT_LIMITS.totalBytes) {
        throw new Error(`O conteúdo público excede o limite total de ${COURSE_PUBLIC_CONTENT_LIMITS.totalBytes} bytes.`);
      }
      await upsertCoursePublicContent({ id: selectedContent?.id, ...contentPayload });
      setDirty(false);
      setConflict(false);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Não foi possível salvar o conteúdo.");
      void refreshCoursePublicContents().catch(() => undefined);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-w-0 space-y-8">
      <header className="max-w-3xl space-y-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-tk-brand">Páginas do site</h1>
        <p className="text-base leading-7 text-tk-ink-muted md:text-lg md:leading-7">
          Consulte as páginas públicas existentes e abra cada endereço para revisar o conteúdo publicado.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-3xl border border-tk-line bg-tk-surface p-8 shadow-tk-card">
          <div className="flex items-start justify-between gap-4">
            <p className="font-extrabold text-tk-ink-muted">Páginas públicas</p>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tk-accent-soft text-tk-brand">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-10 text-[2.2rem] font-extrabold text-tk-ink">{SITE_PAGES.length}</p>
          <p className="mt-1.5 font-semibold text-tk-success">Rotas catalogadas no código do site.</p>
        </section>

        <section className="rounded-3xl border border-tk-line bg-tk-surface p-8 shadow-tk-card">
          <div className="flex items-start justify-between gap-4">
            <p className="font-extrabold text-tk-ink-muted">Modo de acesso</p>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tk-accent-soft text-tk-brand">
              <Globe2 className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-10 text-[2.2rem] font-extrabold text-tk-ink">Conteúdo</p>
          <p className="mt-1.5 font-semibold text-tk-success">Edição persistida para páginas de curso.</p>
        </section>
      </div>

      <section className="min-w-0 overflow-hidden rounded-3xl border border-tk-line bg-tk-surface p-6 shadow-tk-card">
        <div className="mb-6 space-y-1">
          <h2 className="text-2xl font-semibold text-tk-brand">Conteúdo público dos cursos</h2>
          <p className="text-sm leading-6 text-tk-ink-muted">
            Edite a copy complementar exibida no detalhe do curso. Novos registros começam não publicados.
          </p>
        </div>

        {courses.length ? (
          <div className="min-w-0 grid gap-5">
            <label className="min-w-0 grid gap-2 text-sm font-medium text-tk-ink" htmlFor="public-content-course">
              Curso
              <select
                id="public-content-course"
                className="h-11 min-w-0 w-full max-w-full rounded-tk-input border border-tk-line bg-tk-surface px-4 text-sm"
                value={selectedCourseId}
                onChange={(event) => {
                  if (dirty) {
                    setError("Salve o conteúdo ou recarregue a página antes de trocar de curso.");
                    return;
                  }
                  setSelectedCourseId(event.target.value);
                }}
              >
                {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
              </select>
            </label>

            <Textarea
              label="Subtítulo do hero"
              maxLength={COURSE_PUBLIC_CONTENT_LIMITS.heroSubtitle}
              value={draft.heroSubtitle}
              onChange={(event) => updateDraft({ heroSubtitle: event.target.value })}
            />
            <div className="min-w-0 grid gap-5 lg:grid-cols-2 [&>label]:min-w-0">
              <Textarea label="Destaques (JSON)" value={draft.highlights} onChange={(event) => updateDraft({ highlights: event.target.value })} />
              <Textarea label="Perguntas frequentes (JSON)" value={draft.faqItems} onChange={(event) => updateDraft({ faqItems: event.target.value })} />
              <Textarea label="Barra lateral (JSON)" value={draft.sidebar} onChange={(event) => updateDraft({ sidebar: event.target.value })} />
              <Textarea label="CTA corporativa (JSON)" value={draft.corporateCta} onChange={(event) => updateDraft({ corporateCta: event.target.value })} />
              <Textarea label="Depoimento substituto (JSON)" value={draft.testimonialOverride} onChange={(event) => updateDraft({ testimonialOverride: event.target.value })} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-tk-line bg-tk-surface-2 p-4">
              <label className="flex items-center gap-3 text-sm font-semibold text-tk-ink">
                <Switch checked={draft.published} onCheckedChange={(published) => updateDraft({ published })} aria-label="Conteúdo publicado" />
                Publicado no detalhe do curso
              </label>
              <Button type="button" onClick={saveCoursePublicContent} disabled={saving}>
                {saving ? "Salvando..." : "Salvar conteúdo"}
              </Button>
            </div>
            {error ? <p role="alert" className="text-sm font-semibold text-tk-error">{error}</p> : null}
            {conflict ? (
              <Button type="button" variant="outline" onClick={discardDraft}>
                Descartar rascunho e recarregar
              </Button>
            ) : null}
          </div>
        ) : (
          <p className="rounded-2xl bg-tk-surface-2 p-4 text-sm text-tk-ink-muted">Cadastre um curso antes de criar o conteúdo público.</p>
        )}
      </section>

      <section className="min-w-0 overflow-hidden rounded-3xl border border-tk-line bg-tk-surface p-6 shadow-tk-card">
        <div className="mb-6 space-y-1">
          <h2 className="text-2xl font-semibold text-tk-brand">Inventário de páginas</h2>
          <p className="text-sm leading-6 text-tk-ink-muted">
            As rotas abaixo continuam catalogadas no código; o conteúdo complementar dos cursos é persistido acima.
          </p>
        </div>

        <Table aria-label="Páginas públicas do site" className="hidden min-w-full sm:table">
          <TableHeader className="bg-tk-surface-2">
            <TableRow className="hover:bg-tk-surface-2">
              <TableHead>Página</TableHead>
              <TableHead>Endereço</TableHead>
              <TableHead>Finalidade</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ação</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {SITE_PAGES.map((page) => (
              <TableRow key={page.path}>
                <TableCell className="font-semibold text-tk-ink">{page.title}</TableCell>
                <TableCell className="font-mono text-xs text-tk-ink-muted">{page.path}</TableCell>
                <TableCell>{page.purpose}</TableCell>
                <TableCell><Badge variant="muted">Rota catalogada</Badge></TableCell>
                <TableCell className="text-right">
                  <Button asChild variant="outline" size="sm">
                    <a href={page.path} target="_blank" rel="noreferrer">
                      Abrir <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only"> {page.title}</span>
                    </a>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="grid gap-3 sm:hidden" aria-label="Páginas públicas do site">
          {SITE_PAGES.map((page) => (
            <article key={page.path} className="min-w-0 rounded-2xl border border-tk-line bg-tk-surface-2 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-semibold text-tk-ink">{page.title}</h3>
                  <p className="mt-1 break-all font-mono text-xs text-tk-ink-muted">{page.path}</p>
                </div>
                <Badge variant="muted">Rota catalogada</Badge>
              </div>
              <p className="mt-3 text-sm leading-6 text-tk-ink-muted">{page.purpose}</p>
              <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                <a href={page.path} target="_blank" rel="noreferrer">
                  Abrir {page.title} <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

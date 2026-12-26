// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  COURSE_PUBLIC_CONTENT_LIMITS,
  isAllowedCoursePublicContentHref
} from "@edge/_shared/course-public-content-validation";
import { describe, expect, it } from "vitest";

const sql = readFileSync(
  resolve(process.cwd(), "supabase/migrations/20261224200000_curso_escala_5x2_turma_2027_01.sql"),
  "utf8"
);
const blocks = [...sql.matchAll(/\$\$([\s\S]*?)\$\$::jsonb/g)].map((match) => JSON.parse(match[1]));
const [modules, , , , highlights, faqItems, sidebar, corporateCta] = blocks;
const heroSubtitle = /\n {2}'((?:[^']|'')*)',\n {2}\$\$/.exec(
  sql.slice(sql.indexOf("insert into public.curso_public_content"))
)?.[1].replaceAll("''", "'");

describe("migration do curso Escala 5x2 na Prática", () => {
  it("grava os 12 módulos e os 109 tópicos definidos pela docente", () => {
    const topics = modules.flatMap((module: { topics: string[] }) => module.topics);

    expect(modules).toHaveLength(12);
    expect(topics).toHaveLength(109);
    expect(topics.filter((topic: string) => topic.endsWith("*"))).toHaveLength(30);
  });

  it("respeita os limites que o admin aplica ao salvar o conteúdo público", () => {
    const content = { courseId: "course-2027-escala-5x2", heroSubtitle, highlights, faqItems, sidebar, corporateCta, published: true };

    expect(heroSubtitle).toBeTruthy();
    expect(new TextEncoder().encode(JSON.stringify(content)).byteLength).toBeLessThanOrEqual(COURSE_PUBLIC_CONTENT_LIMITS.totalBytes);
    expect(highlights.length).toBeLessThanOrEqual(COURSE_PUBLIC_CONTENT_LIMITS.highlights);
    expect(faqItems.length).toBeLessThanOrEqual(COURSE_PUBLIC_CONTENT_LIMITS.faqItems);
    expect(isAllowedCoursePublicContentHref(corporateCta.primaryHref)).toBe(true);
    expect(isAllowedCoursePublicContentHref(corporateCta.secondaryHref)).toBe(true);
  });

  it("não anuncia parcelamento sem juros nem treinamento para empresas", () => {
    expect(sql.replace(/^--.*$/gm, "")).not.toMatch(/12x de|sem juros|in[- ]company|sua equipe\b.*proposta/i);
    expect(corporateCta.primaryHref).not.toContain("in-company");
    expect(corporateCta.secondaryHref).not.toContain("in-company");
  });

  it("mantém o aviso de que o curso não substitui advogado nem convenção coletiva", () => {
    expect(sidebar.guaranteeText).toContain("não substitui advogado nem convenção coletiva");
  });
});

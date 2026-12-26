// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { COURSE_PUBLIC_CONTENT_LIMITS } from "@edge/_shared/course-public-content-validation";
import { describe, expect, it } from "vitest";

type SeedModule = { title: string; description: string; topics: string[]; duration?: string };
type SeedCourse = {
  id: string;
  titulo: string;
  slug: string;
  carga_horaria: number;
  modalidades: string[];
  preco_base: number;
  descricao_curta: string;
  ementa: SeedModule[];
  objetivos: string[];
  publico_alvo: string[];
};
type SeedClass = {
  id: string;
  curso_slug: string;
  instrutor_id: string;
  data_inicio: string;
  data_fim: string;
  carga_horaria: number;
  horario: string;
  preco_turma: number;
  modalidade: string;
  local: string;
};

const sql = readFileSync(resolve(process.cwd(), "supabase/migrations/20261226150100_agenda_cursos_2027.sql"), "utf8");
const readBlock = <T,>(tag: string) => JSON.parse(sql.split(`$${tag}$`)[1]) as T;
const courses = readBlock<SeedCourse[]>("cursos");
const classes = readBlock<SeedClass[]>("turmas");
const classById = (id: string) => classes.find((item) => item.id === `agenda-2027-${id}`);

describe("migration da agenda de cursos 2027", () => {
  it("grava 21 cursos e 42 turmas, sem identificadores repetidos", () => {
    expect(courses).toHaveLength(21);
    expect(classes).toHaveLength(42);
    expect(new Set(courses.map((item) => item.slug)).size).toBe(21);
    expect(new Set(classes.map((item) => item.id)).size).toBe(42);
  });

  it("não informa horas por módulo", () => {
    for (const course of courses) {
      expect(course.ementa.length).toBeGreaterThanOrEqual(3);
      for (const item of course.ementa) {
        expect(item).not.toHaveProperty("duration");
        expect(`${item.title} ${item.description}`).not.toMatch(/\d+\s?(h\b|horas)/i);
        expect(item.topics.length).toBeGreaterThan(0);
      }
    }
  });

  it("mantém datas em 2027, na ordem certa e com carga compatível com os dias", () => {
    for (const item of classes) {
      expect(item.data_inicio).toMatch(/^2027-/);
      const days = (Date.parse(item.data_fim) - Date.parse(item.data_inicio)) / 86_400_000 + 1;
      expect(days).toBeGreaterThanOrEqual(1);
      expect(days).toBeLessThanOrEqual(4);
      expect(item.carga_horaria).toBeLessThanOrEqual(days * 8);
    }
  });

  it("aplica as decisões de 26/12/2026", () => {
    expect(classById("01")?.curso_slug).toBe("reforma-tributaria-nas-contratacoes-publicas");
    expect(classById("18")?.preco_turma).toBe(899.9);
    expect(classById("27")?.preco_turma).toBe(899.9);
    expect(classById("28")).toBeUndefined();
    expect(classById("33-publico")).toMatchObject({ curso_slug: "fgts-digital-para-orgaos-publicos", preco_turma: 990.9 });
    expect(classById("33-privado")).toMatchObject({ curso_slug: "fgts-digital-para-empresas-privadas", preco_turma: 449.9 });
    expect(classById("38")).toMatchObject({ data_inicio: "2027-11-08", data_fim: "2027-11-11", carga_horaria: 32 });
    expect(classById("41")?.horario).toBe("8h30 às 17h30");
  });

  it("anuncia no curso as modalidades e o menor preço das próprias turmas", () => {
    for (const course of courses) {
      const own = classes.filter((item) => item.curso_slug === course.slug);
      const modalities = new Set(
        own.flatMap((item) => (item.modalidade === "Hibrido" ? ["Presencial", "Online"] : [item.modalidade]))
      );

      expect(own.length).toBeGreaterThan(0);
      expect(new Set(course.modalidades)).toEqual(modalities);
      expect(course.preco_base).toBe(Math.min(...own.map((item) => item.preco_turma)));
    }
  });

  it("respeita os limites do conteúdo público nos destaques, que são os objetivos do curso", () => {
    for (const course of courses) {
      const highlights = course.objetivos.map((title) => ({ title, description: "" }));
      // A página mostra no máximo seis cartões.
      expect(highlights.length).toBeGreaterThanOrEqual(3);
      expect(highlights.length).toBeLessThanOrEqual(6);
      expect(Math.max(...course.objetivos.map((item) => item.length))).toBeLessThanOrEqual(
        COURSE_PUBLIC_CONTENT_LIMITS.highlightTitle
      );
      expect(new TextEncoder().encode(JSON.stringify(highlights)).byteLength).toBeLessThanOrEqual(
        COURSE_PUBLIC_CONTENT_LIMITS.totalBytes
      );
    }
  });

  it.each(["src/features/admin/pages/admin-pages-page.tsx", "supabase/functions/_shared/admin-validation.ts"])(
    "deixa o admin salvar de volta os destaques sem descrição: %s",
    (file) => {
      const source = readFileSync(resolve(process.cwd(), file), "utf8");
      const rule = source.split("\n").find((line) => line.includes("COURSE_PUBLIC_CONTENT_LIMITS.highlightDescription"));

      expect(rule).toContain("z.string()");
      expect(rule).not.toContain(".min(");
    }
  );
});

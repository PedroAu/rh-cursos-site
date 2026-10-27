import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { isAllowedCoursePublicContentHref } from "@edge/_shared/course-public-content-validation";

describe("course public content CTA validation", () => {
  it.each([
    "/contato",
    "/in-company#quote-form",
    "https://rhcursos.com.br/contato",
    "https://www.rhcursos.com.br/in-company",
  ])("accepts a safe site destination: %s", (href) => {
    expect(isAllowedCoursePublicContentHref(href)).toBe(true);
  });

  it.each([
    "//evil.example/path",
    "/\\evil.example",
    "/\t/evil.example",
    "https://rhcursos.com.br@evil.example/",
    "https://rhcursos.com.br:8443/contato",
    "https://user:pass@rhcursos.com.br/",
    "https://rhcursos.com.br.evil.example/",
    "https://evil.rhcursos.com.br/",
    "contato",
    "?x",
    "#x",
    "/%5Cevil.example",
    "",
    "http://rhcursos.com.br/contato",
    "https://evil.example/contato",
    "javascript:alert(1)",
    "not-a-url",
  ])("rejects an unsafe destination: %s", (href) => {
    expect(isAllowedCoursePublicContentHref(href)).toBe(false);
  });

  it("keeps database uniqueness and the updated_at trigger required by the write contract", () => {
    const migration = readFileSync(
      resolve(process.cwd(), "supabase/migrations/20260710000000_course_public_content.sql"),
      "utf8"
    );
    expect(migration).toMatch(/constraint\s+curso_public_content_curso_unique\s+unique\s*\(curso_id\)/i);
    expect(migration).toMatch(/before\s+update\s+on\s+public\.curso_public_content[\s\S]*set_updated_at\(\)/i);
  });
});

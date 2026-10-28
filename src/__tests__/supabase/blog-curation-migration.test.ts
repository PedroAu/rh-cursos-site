import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

const migration = readFileSync(
  resolve(process.cwd(), "supabase/migrations/20261027130000_blog_curation_fields.sql"),
  "utf8"
);
const adminResources = readFileSync(
  resolve(process.cwd(), "supabase/functions/admin-resources/index.ts"),
  "utf8"
);

describe("Story 17.11 blog curation migration", () => {
  it("adds bounded, indexed curation fields without destructive DDL", () => {
    expect(migration).toMatch(/add column if not exists destaque boolean not null default false/i);
    expect(migration).toMatch(/add column if not exists ordem_curadoria integer/i);
    expect(migration).toMatch(/ordem_curadoria between 1 and 999/i);
    expect(migration).toMatch(/create index if not exists post_blog_public_curation_idx/i);
    expect(migration).not.toMatch(/^\s*drop\s+(column|table)/im);
  });

  it("persists both fields through the atomic editorial RPC and keeps it service-role only", () => {
    expect(migration).toMatch(/destaque = case when p_payload \? 'destaque'/i);
    expect(migration).toMatch(/ordem_curadoria = case[\s\S]*p_payload \? 'ordem_curadoria'/i);
    expect(migration).toMatch(/revoke execute on function public\.admin_save_blog_post_content[\s\S]*from public, anon, authenticated/i);
    expect(migration).toMatch(/grant execute on function public\.admin_save_blog_post_content[\s\S]*to service_role/i);
  });

  it("includes both curation fields in the explicit admin read projection", () => {
    expect(adminResources).toMatch(/const BLOG_ADMIN_SELECT = "[^"]*destaque,ordem_curadoria"/);
    expect(adminResources).toMatch(/from\("post_blog"\)[\s\S]*select\(BLOG_ADMIN_SELECT\)/);
  });
});

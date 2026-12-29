import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

function readProjectFile(path: string) {
  return readFileSync(resolve(process.cwd(), path), "utf8");
}

function readCompatibilityFlags() {
  const wrangler = readProjectFile("wrangler.jsonc");
  const match = wrangler.match(/"compatibility_flags"\s*:\s*(\[[\s\S]*?\])/);

  expect(match, "compatibility_flags ausente em wrangler.jsonc").not.toBeNull();
  return JSON.parse(match?.[1] ?? "[]") as string[];
}

describe("contrato de cache do Cloudflare Worker", () => {
  it("usa cache incremental KV, fila de revalidação e interceptação", () => {
    const config = readProjectFile("open-next.config.ts");

    expect(config).toContain("kv-incremental-cache");
    expect(config).toContain("withRegionalCache(kvIncrementalCache");
    expect(config).toContain("queue: doQueue");
    expect(config).toContain("enableCacheInterception: true");
    expect(config).not.toMatch(/defineCloudflareConfig\(\s*\)/);
  });

  it("declara todos os bindings exigidos pelo cache no plano Free", () => {
    const wrangler = readProjectFile("wrangler.jsonc");

    expect(wrangler).toContain('"binding": "NEXT_INC_CACHE_KV"');
    expect(wrangler).toContain('"binding": "WORKER_SELF_REFERENCE"');
    expect(wrangler).toContain('"name": "NEXT_CACHE_DO_QUEUE"');
    expect(wrangler).toMatch(/"new_sqlite_classes"\s*:\s*\[\s*"DOQueueHandler"\s*\]/);
    expect(wrangler).not.toContain('"r2_buckets"');
  });

  it("mantém somente a flag de compatibilidade validada para o runtime", () => {
    const flags = readCompatibilityFlags();

    expect(flags).toContain("nodejs_compat");
    expect(flags).not.toContain("global_fetch_strictly_public");
    expect(new Set(flags).size).toBe(flags.length);
  });

  it("mantém uma hora de ISR nas rotas públicas revalidáveis", () => {
    for (const path of [
      "app/page.tsx",
      "app/agenda/page.tsx",
      "app/blog/page.tsx",
      "app/blog/[slug]/page.tsx",
      "app/cursos/page.tsx",
      "app/cursos/[slug]/page.tsx",
      "app/sobre/page.tsx",
      "app/sitemap.ts"
    ]) {
      expect(readProjectFile(path), path).toContain("export const revalidate = 3600;");
    }
  });

  it("mantém detalhes de curso pré-renderizáveis ao ler a query no cliente", () => {
    const coursePage = readProjectFile("app/cursos/[slug]/page.tsx");
    const courseClient = readProjectFile("src/components/page-clients/course-detail-client.tsx");

    expect(coursePage).not.toContain("searchParams:");
    // O hook de next/navigation tira a página inteira do HTML do servidor.
    expect(courseClient).toContain('import { useSearchParams } from "@/lib/router-compat";');
  });

  it("valida o header de cache emitido pelo OpenNext no pós-deploy", () => {
    expect(readProjectFile("scripts/verify-workers-deploy.js")).toContain("x-opennext-cache");
  });
});

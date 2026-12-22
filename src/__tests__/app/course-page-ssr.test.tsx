// @vitest-environment node
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import Page from "../../../app/cursos/[slug]/page";
import {
  publicTestBaselineClasses,
  publicTestBaselineCourses,
  publicTestBaselineInstructors,
} from "@/lib/public-test-baseline";

const course = publicTestBaselineCourses[0]!;

vi.mock("@/lib/public-test-baseline-server", () => ({
  getServerPublicTestBaselineEnabled: async () => false,
}));
vi.mock("@/lib/supabase/rh-cursos-api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/supabase/rh-cursos-api")>()),
  fetchPublicCatalogServerState: async () => ({
    status: "ok",
    catalog: {
      courses: publicTestBaselineCourses,
      classes: publicTestBaselineClasses,
      instructors: publicTestBaselineInstructors,
      coursePublicContents: [],
    },
  }),
  fetchPublicTestimonialsFromSupabaseServer: async () => [],
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
  useParams: () => ({ slug: course.slug }),
  usePathname: () => `/cursos/${course.slug}/`,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  // No prerender de uma rota estática/ISR o hook do Next não tem query para
  // ler: ele lança, e o limite de Suspense mais próximo vai para o HTML só com
  // o fallback. É assim que o conteúdo some para quem não executa JavaScript.
  useSearchParams: () => {
    throw new Error("BAILOUT_TO_CLIENT_SIDE_RENDERING");
  },
}));

describe("página de curso no HTML do servidor", () => {
  it("entrega o H1 e o conteúdo do curso sem depender de JavaScript", async () => {
    const html = renderToString(await Page({ params: Promise.resolve({ slug: course.slug }) }));
    // Os dados estruturados já traziam o nome do curso; só o corpo conta.
    const body = html.replace(/<script\b[\s\S]*?<\/script>/g, "");

    expect(body).toMatch(/<h1[^>]*>[^<]+<\/h1>/);
    expect(body).toContain(course.fullDescription);
    expect(body).toContain("O que você vai aprender");
    expect(body).toContain("Conteúdo programático");
    expect(body).toContain(course.modules[0]!.title);
  });
});

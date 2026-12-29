import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CourseDetailClient } from "@/components/page-clients/course-detail-client";

const mocks = vi.hoisted(() => ({
  router: { push: vi.fn(), replace: vi.fn() },
  nextClassId: "class-1",
}));
const course = {
  id: "course-1", slug: "curso-teste", title: "Curso Teste", pathName: "DP", price: 1290,
  nextClassId: "class-1", modality: "Ao vivo online", durationLabel: "16h", level: "Básico",
  fullDescription: "Descrição", shortDescription: "Resumo", targetAudience: [], benefits: [],
  objectives: [], modules: [], studentsCount: 0, image: "/images/hero-rh-cursos.jpg",
  instructorId: "instructor-1",
};
const trainingClass = {
  id: "class-1", courseId: "course-1", startDate: "2099-09-01", endDate: "2099-09-01",
  time: "09:00 às 17:00", modality: "Ao vivo online", location: "Online", instructorId: "instructor-1",
  totalSeats: 20, filledSeats: 5, availableSeats: 15, status: "Inscrições abertas", price: 1290, notes: "",
};
const secondClass = { ...trainingClass, id: "class-2", startDate: "2099-10-01", endDate: "2099-10-01" };
const attribution = {
  classId: "class-2", utm_campaign: "D2026-05", utm_source: "linkedin",
  utm_medium: "organic_social", utm_content: "L01",
};

// Mantém o useSearchParams do router-compat REAL: ele começa vazio e só lê
// window.location depois de montar, como no navegador após a hidratação.
vi.mock("next/navigation", () => ({
  useRouter: () => mocks.router,
  usePathname: () => "/cursos/curso-teste/",
  useParams: () => ({ slug: "curso-teste" }),
}));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}));
vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => <img alt={alt} src={src} />,
}));
vi.mock("sonner", () => ({ toast: { message: vi.fn() } }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/components/next-page-shell", () => ({
  PublicPageShell: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock("@/lib/app-store", () => ({
  useAppStore: () => ({
    courses: [{ ...course, nextClassId: mocks.nextClassId }], classes: [trainingClass, secondClass], instructors: [],
    coursePublicContents: [], testimonials: [],
  }),
}));

function visit(query: Record<string, string>) {
  window.history.replaceState(null, "", `/cursos/curso-teste/?${new URLSearchParams(query)}`);
  return render(<CourseDetailClient />);
}

function lastCheckoutUrl(spy: typeof mocks.router.push) {
  return new URL(spy.mock.calls.at(-1)?.[0] as string, "https://rhcursos.test");
}

beforeEach(() => {
  mocks.nextClassId = "class-1";
  mocks.router.push.mockReset();
  mocks.router.replace.mockReset();
  window.sessionStorage.clear();
});

describe("query da página de curso", () => {
  it("seleciona a turma de ?classId= e leva a campanha no CTA", async () => {
    visit(attribution);

    const options = screen.getAllByRole("radio");
    await waitFor(() => expect(options[1]).toBeChecked());
    await userEvent.setup().click(screen.getByRole("button", { name: /enviar pré-inscrição/i }));

    const url = lastCheckoutUrl(mocks.router.push);
    for (const [key, value] of Object.entries(attribution)) expect(url.searchParams.get(key)).toBe(value);
    expect(url.searchParams.get("rh_attribution_at")).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(mocks.router.replace).not.toHaveBeenCalled();
  });

  it("redireciona ?checkout=1 uma única vez, já com a turma e a campanha da URL", async () => {
    visit({ ...attribution, checkout: "1" });

    await waitFor(() => expect(mocks.router.replace).toHaveBeenCalled());
    expect(mocks.router.replace).toHaveBeenCalledOnce();
    const url = lastCheckoutUrl(mocks.router.replace);
    expect(url.pathname).toBe("/cursos/curso-teste/checkout");
    for (const [key, value] of Object.entries(attribution)) expect(url.searchParams.get(key)).toBe(value);
  });

  it("mantém a turma escolhida pela pessoa sobre a da URL", async () => {
    visit({ classId: "class-2" });
    const user = userEvent.setup();
    const options = screen.getAllByRole("radio");
    await waitFor(() => expect(options[1]).toBeChecked());

    await user.click(options[0]!);
    await user.click(screen.getByRole("button", { name: /enviar pré-inscrição/i }));

    expect(options[0]).toBeChecked();
    expect(lastCheckoutUrl(mocks.router.push).searchParams.get("classId")).toBe("class-1");
  });

  it("não troca a turma já exibida quando o catálogo é atualizado", () => {
    const { rerender } = visit({});
    mocks.nextClassId = "class-2";

    rerender(<CourseDetailClient />);

    expect(screen.getAllByRole("radio")[0]).toBeChecked();
  });

  it("sem query, seleciona a próxima turma do curso", () => {
    visit({});

    expect(screen.getAllByRole("radio")[0]).toBeChecked();
    expect(mocks.router.replace).not.toHaveBeenCalled();
  });
});

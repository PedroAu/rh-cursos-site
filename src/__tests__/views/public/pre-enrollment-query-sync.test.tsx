import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

import { CourseCheckoutPage } from "@/views/public/CourseCheckout";

const mocks = vi.hoisted(() => ({
  router: { push: vi.fn(), replace: vi.fn() },
  createEnrollment: vi.fn(),
}));
const course = { id: "course-1", slug: "curso-teste", title: "Curso Teste", price: 1290, nextClassId: "class-1" };
const trainingClass = {
  id: "class-1", courseId: "course-1", startDate: "2099-09-01", endDate: "2099-09-01",
  time: "09:00 às 17:00", modality: "Ao vivo online", location: "Online", instructorId: "instructor-1",
  totalSeats: 20, filledSeats: 5, availableSeats: 15, status: "Inscrições abertas", price: 1290, notes: "",
};

// Mantém useSearchParams do router-compat REAL: ele inicia vazio e sincroniza
// window.location somente em useEffect, como no browser após a hidratação.
vi.mock("next/navigation", () => ({
  useRouter: () => mocks.router,
  usePathname: () => "/cursos/curso-teste/checkout",
  useParams: () => ({ slug: "curso-teste" }),
}));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));
vi.mock("@/lib/app-store", () => ({
  useAppStore: () => ({ courses: [course], classes: [trainingClass], createEnrollment: mocks.createEnrollment }),
}));
vi.mock("@/lib/supabase/rh-cursos-api", () => ({
  fetchPublicClassesFromSupabase: async () => [trainingClass],
}));

beforeEach(() => {
  mocks.router.push.mockReset();
  mocks.router.replace.mockReset().mockImplementation((href: string) => window.history.replaceState(null, "", href));
  mocks.createEnrollment.mockReset().mockResolvedValue({ enrollmentId: "receipt-1", classId: "class-1" });
  window.sessionStorage.clear();
});

it("keeps the real initial query intact until router synchronization and sends its attribution", async () => {
  const attribution = {
    classId: "class-1", utm_campaign: "D2026-05", utm_source: "linkedin",
    utm_medium: "organic_social", utm_content: "L01",
  };
  const query = new URLSearchParams(attribution);
  const capturedAt = new Date(Date.now() - 60_000).toISOString();
  query.set("rh_attribution_at", capturedAt);
  window.history.replaceState(null, "", `/cursos/curso-teste/checkout?${query}`);

  render(<CourseCheckoutPage />);
  await waitFor(() => expect(screen.getByRole("button", { name: /enviar pré-inscrição/i })).toBeEnabled());
  expect(mocks.router.replace).not.toHaveBeenCalled();
  expect(new URLSearchParams(window.location.search).toString()).toBe(query.toString());

  fireEvent.change(screen.getByLabelText(/nome completo/i), { target: { value: "Maria Oliveira" } });
  fireEvent.change(screen.getByLabelText(/^cpf/i), { target: { value: "12345678910" } });
  fireEvent.change(screen.getByLabelText(/telefone/i), { target: { value: "61999998888" } });
  fireEvent.change(screen.getByLabelText(/e-mail/i), { target: { value: "maria@example.test" } });
  fireEvent.click(screen.getByLabelText("Autorizo o uso dos dados e o contato sobre esta pré-inscrição"));
  fireEvent.click(screen.getByRole("button", { name: /enviar pré-inscrição/i }));

  await waitFor(() => expect(mocks.createEnrollment).toHaveBeenCalledOnce());
  expect(mocks.createEnrollment.mock.calls[0]?.[0]).toMatchObject({ attribution: { ...attribution, capturedAt } });
});

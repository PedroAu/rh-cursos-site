import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
}));

vi.mock("sonner", () => ({
  Toaster: ({ className }: { className?: string }) => (
    <div data-testid="toaster" className={className} />
  ),
}));

import { AppToaster, usesRhUiV3 } from "@/components/ui/toaster";

const authorizedRoutes = [
  "/", "/cursos", "/cursos/esocial", "/cursos/esocial/checkout", "/inscricao-confirmada",
  "/agenda", "/in-company", "/consultoria", "/falar-com-especialista", "/sobre", "/blog",
  "/blog/novidades-esocial", "/contato", "/login", "/recuperar-senha", "/auth/confirm",
  "/admin", "/admin/cursos", "/admin/turmas", "/admin/alunos", "/admin/leads",
  "/admin/inscricoes", "/admin/instrutores", "/admin/processo", "/admin/blog",
  "/admin/blog/novo", "/admin/blog/artigo-1/editar", "/admin/paginas", "/admin/configuracoes",
  "/aluno", "/instrutor",
];

const excludedOrUnknownRoutes = [
  "/lp/departamento-pessoal-do-zero",
  "/lp/departamento-pessoal-do-zero/checkout",
  "/lp/departamento-pessoal-do-zero/pagamento/sucesso",
  "/lp/departamento-pessoal-do-zero/pagamento/cancelado",
  "/lp/departamento-pessoal-do-zero/pagamento/expirado",
  "/api/admin/cursos",
  "/admin/desconhecido",
  "/administrator",
  "/blogue",
  "/consultoria/qualquer",
  "/cursos-livres",
  "/rota-desconhecida",
];

describe("Toaster RH UI v3 route scope", () => {
  beforeEach(() => {
    mocks.pathname = "/";
  });

  it("covers exactly the 31 authorized entrypoint patterns", () => {
    expect(authorizedRoutes).toHaveLength(31);
    for (const route of authorizedRoutes) expect(usesRhUiV3(route), route).toBe(true);
    for (const route of excludedOrUnknownRoutes) expect(usesRhUiV3(route), route).toBe(false);
  });

  it("marks the single Toaster only on an authorized route", () => {
    const { rerender } = render(<AppToaster />);
    expect(screen.getByTestId("toaster")).toHaveClass("rh-ui-v3-toaster");
    expect(screen.getByTestId("toaster")).toHaveClass("font-open-sans-variable-test");

    mocks.pathname = "/rota-desconhecida";
    rerender(<AppToaster />);
    expect(screen.getByTestId("toaster")).not.toHaveClass("rh-ui-v3-toaster");
    expect(screen.getByTestId("toaster")).not.toHaveClass("font-open-sans-variable-test");
  });
});

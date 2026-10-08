import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createAdminStoreFixture } from "../../../tests/fixtures/admin-store";
import { AdminDashboardPage } from "@/features/admin/dashboard/admin-dashboard-page";

const mocks = vi.hoisted(() => ({
  store: null as ReturnType<typeof createAdminStoreFixture> | null,
}));

vi.mock("@/lib/app-store", () => ({ useAppStore: () => mocks.store }));
vi.mock("@/lib/hooks/useRealTimeMetrics", () => ({
  useRealTimeMetrics: (value: unknown) => value,
}));
vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children, ...props }: { to: string; children: React.ReactNode }) => (
    <a href={to} {...props}>{children}</a>
  ),
}));

describe("AdminDashboardPage — contratos operacionais", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-17T12:00:00.000Z"));
    mocks.store = createAdminStoreFixture();
  });
  afterEach(() => vi.useRealTimers());

  it("omite ações sem contrato e preserva o lead selecionado no destino", () => {
    render(<AdminDashboardPage />);

    expect(screen.queryByRole("button", { name: /Gerar Relatório PDF|Configurar Alertas/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Relatório de Performance" })).not.toBeInTheDocument();

    const openLead = screen.getAllByRole("link", { name: "Abrir →" })[0];
    expect(openLead).toHaveAttribute("href", expect.stringMatching(/^\/admin\/leads\?leadId=/));
  });
});

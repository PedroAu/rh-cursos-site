import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { render, screen, waitFor } from "@/__tests__/utils";
import { InCompanyPage } from "@/views/public/InCompany";
import { SpecialistContactPage } from "@/views/public/SpecialistContact";

const mocks = vi.hoisted(() => ({
  createLead: vi.fn(),
  openQuote: vi.fn()
}));

vi.mock("@/lib/app-store", () => ({
  useAppStore: () => ({ createLead: mocks.createLead })
}));

vi.mock("@/components/in-company/quote-modal", () => ({
  useQuoteModal: () => ({ openQuote: mocks.openQuote })
}));

vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a>
}));

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

describe("serviços e contato", () => {
  beforeEach(() => {
    mocks.createLead.mockReset();
    mocks.openQuote.mockReset();
  });

  it("envia o número real de participantes no payload in-company", async () => {
    const user = userEvent.setup();
    mocks.createLead.mockResolvedValue(undefined);
    render(<InCompanyPage />);

    await user.type(screen.getByLabelText(/Nome completo/i), "Maria Oliveira");
    await user.type(screen.getByLabelText(/E-mail corporativo/i), "maria@empresa.com.br");
    await user.type(screen.getByLabelText(/Organização/i), "Empresa Exemplo");
    await user.type(screen.getByLabelText(/Telefone ou WhatsApp/i), "61999998888");
    await user.click(screen.getByRole("combobox", { name: /Área de interesse/i }));
    await user.click(screen.getByRole("option", { name: "Gestão pública" }));
    await user.type(screen.getByLabelText(/Número estimado de participantes/i), "24");
    await user.click(screen.getByRole("button", { name: /Solicitar proposta: enviar formulário/i }));

    await waitFor(() => expect(mocks.createLead).toHaveBeenCalled());
    expect(mocks.createLead).toHaveBeenCalledWith(expect.objectContaining({ teamSize: 24 }));
    expect(screen.queryByText(/Ricardo Menezes|96%|2 dias úteis|24 horas úteis/i)).not.toBeInTheDocument();
  });

  it("usa um formulário sem pessoa ou promessa inventada no contato especializado", () => {
    render(<SpecialistContactPage />);

    expect(screen.getByRole("form", { name: "Solicitação de contato especializado" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Solicitar contato" })).toHaveAttribute("type", "submit");
    expect(screen.queryByText(/Mariana Silva|anos de experiência|alta performance/i)).not.toBeInTheDocument();
  });
});

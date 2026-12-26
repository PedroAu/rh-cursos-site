import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DepartmentPersonnelZeroCheckout } from "@/features/public/landing-pages/departamento-pessoal-do-zero/department-personnel-zero-checkout";

vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

const reset = vi.fn();
let solve: (token: string) => void = () => {};
const fetchMock = vi.fn();
const renderWidget = vi.fn((_container: HTMLElement, options: Record<string, unknown>) => {
  solve = options.callback as (token: string) => void;
  return "widget-1";
});

function fillAndSubmit() {
  fireEvent.change(screen.getByLabelText(/nome completo/i), { target: { value: "Pessoa de Teste" } });
  fireEvent.change(screen.getByLabelText(/e-mail/i), { target: { value: "pessoa@example.com" } });
  fireEvent.change(screen.getByLabelText(/^cpf/i), { target: { value: "52998224725" } });
  fireEvent.change(screen.getByLabelText(/telefone/i), { target: { value: "11999990000" } });
  fireEvent.click(screen.getByRole("button", { name: /ir para o pagamento seguro/i }));
}

beforeEach(() => {
  reset.mockReset();
  solve = () => {};
  fetchMock.mockReset().mockImplementation(async () =>
    Response.json({ error: "Falha simulada." }, { status: 403 }),
  );
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
  renderWidget.mockClear();
  window.turnstile = {
    render: renderWidget,
    reset,
    remove: vi.fn(),
  };
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  delete window.turnstile;
});

describe("checkout de Departamento Pessoal do Zero com Turnstile", () => {
  it("não envia antes da verificação e, depois, manda o token no cabeçalho", async () => {
    render(<DepartmentPersonnelZeroCheckout interestFreeInstallmentsConfirmed={false} />);

    fillAndSubmit();
    expect(screen.getByRole("alert")).toHaveTextContent("Conclua a verificação de segurança");
    expect(fetchMock).not.toHaveBeenCalled();

    await waitFor(() => expect(renderWidget).toHaveBeenCalled());
    act(() => solve("token-1"));
    fireEvent.click(screen.getByRole("button", { name: /ir para o pagamento seguro/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(new Headers(init.headers).get("x-turnstile-token")).toBe("token-1");
    expect(JSON.parse(String(init.body))).not.toHaveProperty("turnstileToken");
    await waitFor(() => expect(reset).toHaveBeenCalledWith("widget-1"));
    expect(screen.getByRole("alert")).toHaveTextContent("Falha simulada.");
  });
});

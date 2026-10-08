import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ConfirmPage from "../../../../app/auth/confirm/page";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  searchParams: new URLSearchParams()
}));

vi.mock("next/navigation", () => ({ useSearchParams: () => mocks.searchParams }));
vi.mock("@/lib/router-compat", () => ({ useNavigate: () => mocks.navigate }));
vi.mock("@/components/next-page-shell", () => ({
  BarePageShell: ({ children }: { children: React.ReactNode }) => <>{children}</>
}));

describe("confirmação de recuperação", () => {
  beforeEach(() => {
    mocks.navigate.mockReset();
    mocks.searchParams = new URLSearchParams();
    window.history.replaceState(null, "", "/auth/confirm");
  });

  it("remove os tokens do endereço antes de validar a sessão", async () => {
    window.history.replaceState(null, "", "/auth/confirm#access_token=access-secret&refresh_token=refresh-secret");
    global.fetch = vi.fn().mockResolvedValue({ ok: true }) as unknown as typeof fetch;

    render(<ConfirmPage />);

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    expect(window.location.hash).toBe("");
    expect(window.location.pathname).toBe("/auth/confirm");
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/auth/password-recovery/session",
      expect.objectContaining({ body: JSON.stringify({ accessToken: "access-secret", refreshToken: "refresh-secret" }) })
    );
  });

  it("oferece recuperação acionável quando o token é inválido", async () => {
    render(<ConfirmPage />);

    expect(await screen.findByRole("alert")).toHaveTextContent(/inválido ou expirado/i);
    expect(screen.getByRole("button", { name: "Solicitar novo link" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Voltar ao login" })).toBeInTheDocument();
  });

  it("preserva o papel válido ao limpar tokens e concluir a confirmação", async () => {
    mocks.searchParams = new URLSearchParams({ role: "student" });
    window.history.replaceState(null, "", "/auth/confirm?role=student#access_token=access-secret&refresh_token=refresh-secret");
    global.fetch = vi.fn().mockResolvedValue({ ok: true }) as unknown as typeof fetch;

    render(<ConfirmPage />);

    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith("/recuperar-senha?mode=update&role=student"));
    expect(window.location.hash).toBe("");
    expect(window.location.search).toBe("?role=student");
  });

  it("preserva o papel válido nas ações de recuperação de um link inválido", async () => {
    mocks.searchParams = new URLSearchParams({ role: "instructor" });
    window.history.replaceState(null, "", "/auth/confirm?role=instructor");

    render(<ConfirmPage />);

    fireEvent.click(await screen.findByRole("button", { name: "Solicitar novo link" }));
    expect(mocks.navigate).toHaveBeenCalledWith("/recuperar-senha?role=instructor");
    fireEvent.click(screen.getByRole("button", { name: "Voltar ao login" }));
    expect(mocks.navigate).toHaveBeenCalledWith("/login?role=instructor");
  });
});

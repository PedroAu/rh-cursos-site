import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeEach, describe, it, expect, vi } from "vitest";

import type { DashboardRole } from "@/lib/auth";
import { LoginPage } from "@/views/public/Login";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  setSession: vi.fn(),
  toastSuccess: vi.fn(),
  pathname: "/login/aluno" as string,
  searchParams: new URLSearchParams()
}));

vi.mock("@/lib/router-compat", () => ({
  useNavigate: () => mocks.navigate,
  useSearchParams: () => [mocks.searchParams, vi.fn()]
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname
}));

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    // eslint-disable-next-line jsx-a11y/alt-text
    return <img {...(props as Record<string, string>)} />;
  }
}));

vi.mock("@/lib/app-store", () => ({
  useAppStore: () => ({ setSession: mocks.setSession })
}));

vi.mock("sonner", () => ({
  toast: { success: (...args: unknown[]) => mocks.toastSuccess(...args) }
}));

function mockLoginResponse(role: DashboardRole) {
  // REC-204 Fase B: o login SSR não devolve token HMAC nem sessão Supabase.
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      session: { role, email: "user@test.com", name: "User" },
      authMode: "ssr",
      token: null,
      supabaseSession: null
    })
  }) as unknown as typeof fetch;
}

async function submitCredentials() {
  fireEvent.change(screen.getByPlaceholderText("voce@empresa.com.br"), {
    target: { value: "user@test.com" }
  });
  fireEvent.change(screen.getByPlaceholderText("••••••••"), {
    target: { value: "password123" }
  });
  fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
}

describe("LoginPage — destino deriva do papel server-side (REC-305)", () => {
  beforeEach(() => {
    mocks.navigate.mockReset();
    mocks.setSession.mockReset();
    mocks.toastSuccess.mockReset();
    mocks.pathname = "/login/aluno";
    mocks.searchParams = new URLSearchParams();
  });

  it("redireciona o aluno para /aluno quando o servidor devolve role=student", async () => {
    mockLoginResponse("student");
    render(<LoginPage />);
    await submitCredentials();

    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith("/aluno"));
  });

  it("preserva o papel do entrypoint real /login?next=/aluno no pedido de sessão", async () => {
    mocks.pathname = "/login";
    mocks.searchParams = new URLSearchParams({ next: "/aluno" });
    mockLoginResponse("student");
    render(<LoginPage />);
    await submitCredentials();

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    const request = vi.mocked(global.fetch).mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(String(request.body))).toMatchObject({ role: "student" });
    expect(screen.getByText("Portal do aluno")).toBeInTheDocument();
  });

  it("redireciona o instrutor para /instrutor quando o servidor devolve role=instructor", async () => {
    mocks.pathname = "/login/instrutor";
    mockLoginResponse("instructor");
    render(<LoginPage />);
    await submitCredentials();

    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith("/instrutor"));
  });

  it("redireciona o admin para /admin quando o servidor devolve role=admin", async () => {
    mocks.pathname = "/login";
    mockLoginResponse("admin");
    render(<LoginPage />);
    await submitCredentials();

    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith("/admin"));
  });

  it("segue o papel do SERVIDOR, nao o do pathname do portal", async () => {
    // Portal do aluno, porem a resposta HMAC do servidor diz admin:
    // o destino deve derivar da resposta server-side, nao de /login/aluno.
    mocks.pathname = "/login/aluno";
    mockLoginResponse("admin");
    render(<LoginPage />);
    await submitCredentials();

    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith("/admin"));
    expect(mocks.navigate).not.toHaveBeenCalledWith("/aluno");
  });

  it("respeita ?next apenas quando pertence ao namespace do papel server-side", async () => {
    mocks.pathname = "/login/aluno";
    mocks.searchParams = new URLSearchParams({ next: "/aluno/certificados" });
    mockLoginResponse("student");
    render(<LoginPage />);
    await submitCredentials();

    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith("/aluno/certificados"));
  });

  it("ignora ?next fora do namespace do papel e cai no dashboard padrao (sem open redirect)", async () => {
    mocks.pathname = "/login/aluno";
    mocks.searchParams = new URLSearchParams({ next: "/admin/leads" });
    mockLoginResponse("student");
    render(<LoginPage />);
    await submitCredentials();

    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith("/aluno"));
    expect(mocks.navigate).not.toHaveBeenCalledWith("/admin/leads");
  });
});

describe("LoginPage — recuperação de senha real", () => {
  beforeEach(() => {
    mocks.navigate.mockReset();
    mocks.toastSuccess.mockReset();
    mocks.pathname = "/login/aluno";
    mocks.searchParams = new URLSearchParams();
  });

  it("oferece recuperação real e navega para a tela segura", () => {
    render(<LoginPage />);
    fireEvent.click(screen.getByRole("button", { name: /Esqueci minha senha/i }));
    expect(mocks.navigate).toHaveBeenCalledWith("/recuperar-senha?role=student");
  });

  it("não dispara toast de sucesso sem resposta do servidor", () => {
    render(<LoginPage />);
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
  });

  it("mantem o canal de recuperacao real: 'Fale com a coordenacao' navega para /contato", () => {
    render(<LoginPage />);
    fireEvent.click(screen.getByRole("button", { name: /Fale com a coordena/i }));
    expect(mocks.navigate).toHaveBeenCalledWith("/contato");
  });
});

describe("LoginPage — acessibilidade da jornada crítica (REC-308)", () => {
  beforeEach(() => {
    mocks.navigate.mockReset();
    mocks.pathname = "/login";
    mocks.searchParams = new URLSearchParams();
  });

  it("expõe e-mail e senha pelo rótulo associado", () => {
    render(<LoginPage />);
    expect(screen.getByLabelText(/E-mail/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Senha/)).toBeInTheDocument();
  });

  it("marca os campos como inválidos e anuncia o erro quando o envio falha na validação", async () => {
    render(<LoginPage />);
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));

    const emailField = screen.getByLabelText(/E-mail/);
    await waitFor(() => expect(emailField).toHaveAttribute("aria-invalid", "true"));

    const describedBy = emailField.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    const errorNode = document.getElementById(describedBy as string);
    expect(errorNode).toHaveAttribute("role", "alert");
  });

  it("distingue bloqueio por excesso de tentativas de credenciais inválidas", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({ error: "rate_limited" })
    }) as unknown as typeof fetch;
    render(<LoginPage />);
    await submitCredentials();

    expect(await screen.findByRole("alert")).toHaveTextContent(/Muitas tentativas/i);
    expect(screen.queryByText(/E-mail ou senha incorretos/i)).not.toBeInTheDocument();
  });
});

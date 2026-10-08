import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { AdminMobileDrawer } from "@/features/admin-shell/components/admin-mobile-drawer";
import { AdminBottomNavigation } from "@/features/admin-shell/components/admin-bottom-navigation";
import { AdminTopbar } from "@/features/admin-shell/components/admin-topbar";
import { getDashboardNavItems } from "@/features/admin-shell/config/admin-navigation";
import { RhUiScope } from "@/components/providers/rh-ui-scope";
import { DashboardShell } from "@/features/admin-shell/dashboard-shell";

const mocks = vi.hoisted(() => ({
  logout: vi.fn(),
  leads: [] as Array<{ status: string }>,
  pathname: "/admin",
  hash: ""
}));

vi.mock("@/lib/router-compat", () => ({
  Link: ({
    to,
    children,
    onClick,
    ...rest
  }: {
    to: string;
    children: React.ReactNode;
    onClick?: () => void;
  }) => (
    <a href={to} onClick={onClick} {...rest}>
      {children}
    </a>
  ),
  useLocation: () => ({ pathname: mocks.pathname, search: "", hash: mocks.hash, state: null })
}));

vi.mock("@/lib/app-store", () => ({
  useAppStore: () => ({ logout: mocks.logout, leads: mocks.leads })
}));

// Small harness that mirrors DashboardShell wiring: the topbar hamburger and the
// drawer share a single open/close state, exactly as in production.
function MobileNavHarness() {
  const [opened, setOpened] = useState(false);

  return (
    <>
      <AdminTopbar opened={opened} onToggle={() => setOpened((value) => !value)} role="admin" />
      <AdminMobileDrawer opened={opened} onOpenChange={setOpened} role="admin" />
    </>
  );
}

describe("AdminTopbar (REC-306)", () => {
  beforeEach(() => {
    mocks.logout.mockReset();
    mocks.leads = [];
    mocks.pathname = "/admin";
    mocks.hash = "";
  });

  it("expõe o botão de menu com atributos ARIA corretos", () => {
    render(<AdminTopbar opened={false} onToggle={vi.fn()} role="admin" />);

    const toggle = screen.getByRole("button", { name: "Alternar navegação" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", "admin-mobile-drawer");
  });

  it("reflete o estado aberto em aria-expanded e dispara onToggle no clique", () => {
    const onToggle = vi.fn();
    render(<AdminTopbar opened onToggle={onToggle} role="admin" />);

    const toggle = screen.getByRole("button", { name: "Alternar navegação" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(toggle);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it("omite notificações e ajuda sem contrato e informa o contexto ativo", () => {
    render(<AdminTopbar opened={false} onToggle={vi.fn()} role="admin" />);

    expect(screen.queryByRole("button", { name: /Notificações|Ajuda/ })).not.toBeInTheDocument();
    expect(screen.getByText("Administração")).toBeInTheDocument();
    expect(screen.getByText("Visão geral")).toBeInTheDocument();
  });

  it("não renderiza mais o campo de busca global inerte", () => {
    render(<AdminTopbar opened={false} onToggle={vi.fn()} role="admin" />);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});

describe("DashboardShell v3", () => {
  it("expõe skip link e destino principal focável", () => {
    render(<DashboardShell role="admin"><p>Conteúdo administrativo</p></DashboardShell>);

    expect(screen.getByRole("link", { name: "Ir para o conteúdo principal" })).toHaveAttribute("href", "#conteudo-principal");
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "conteudo-principal");
    expect(main).toHaveAttribute("tabindex", "-1");
  });
});

describe("AdminMobileDrawer (REC-306)", () => {
  beforeEach(() => {
    mocks.logout.mockReset();
    mocks.leads = [];
    mocks.pathname = "/admin";
    mocks.hash = "";
  });

  it("permanece fora do DOM quando fechado", () => {
    render(<AdminMobileDrawer opened={false} onOpenChange={vi.fn()} role="admin" />);
    expect(screen.queryByRole("link", { name: /Configurações/i })).not.toBeInTheDocument();
  });

  it("expõe todos os itens de navegação admin, inclusive os ausentes na barra inferior", () => {
    render(<AdminMobileDrawer opened onOpenChange={vi.fn()} role="admin" />);

    expect(screen.getByAltText("RH Cursos")).toBeInTheDocument();

    // Itens que a barra inferior móvel (slice 0..5) não alcança.
    for (const label of ["Inscrições", "Instrutores", "Blog", "Páginas", "Configurações"]) {
      expect(screen.getByRole("link", { name: new RegExp(label, "i") })).toBeInTheDocument();
    }
    // Todos os itens do canvas também ficam disponíveis no drawer.
    expect(screen.getByRole("link", { name: /Visão geral/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Catálogo de cursos/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Pré-inscrições e matrículas" })).toBeInTheDocument();
  });

  it("organiza os itens nos grupos do canvas", () => {
    render(<AdminMobileDrawer opened onOpenChange={vi.fn()} role="admin" />);

    for (const group of ["Visão geral", "Gestão", "Conteúdo", "Sistema"]) {
      expect(screen.getByText(group, { selector: "p" })).toBeInTheDocument();
    }
  });

  it("fecha o menu ao navegar por um item (clique)", () => {
    const onOpenChange = vi.fn();
    render(<AdminMobileDrawer opened onOpenChange={onOpenChange} role="admin" />);

    fireEvent.click(screen.getByRole("link", { name: /Configurações/i }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("executa logout e fecha o menu ao clicar em Sair", () => {
    const onOpenChange = vi.fn();
    render(<AdminMobileDrawer opened onOpenChange={onOpenChange} role="admin" />);

    fireEvent.click(screen.getByRole("button", { name: /Sair/i }));
    expect(mocks.logout).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("exibe o contador de leads novos como badge", () => {
    mocks.leads = [{ status: "Novo" }, { status: "Novo" }, { status: "Contatado" }];
    render(<AdminMobileDrawer opened onOpenChange={vi.fn()} role="admin" />);

    const leadsLink = screen.getByRole("link", { name: /Leads/i });
    expect(leadsLink).toHaveTextContent("2");
  });

  it("monta o drawer no host temático quando usado pelo DashboardShell v3", async () => {
    const { container } = render(
      <RhUiScope>
        <AdminMobileDrawer opened onOpenChange={vi.fn()} role="admin" />
      </RhUiScope>
    );

    const host = container.querySelector('[data-rh-ui-portal-host="v3"]');
    await waitFor(() => {
      expect(host).toContainElement(screen.getByLabelText("Navegação administrativa"));
    });
  });
});

describe("Rótulo unificado de inscrições e matrículas", () => {
  it("compartilha o mesmo texto exato entre navegação desktop e mobile", () => {
    const item = getDashboardNavItems("admin").find((candidate) => candidate.to === "/admin/inscricoes");

    expect(item).toMatchObject({
      label: "Pré-inscrições e matrículas",
      mobileLabel: "Pré-inscrições e matrículas",
    });
  });
});

describe("Navegação por papel e hash", () => {
  it("marca a âncora ativa do portal e usa rótulo adequado ao papel", () => {
    mocks.pathname = "/aluno";
    mocks.hash = "#perfil";
    render(<AdminBottomNavigation role="student" />);

    expect(screen.getByRole("navigation", { name: "Navegação principal do portal do aluno" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Perfil" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Início" })).not.toHaveAttribute("aria-current");
  });

  it("oferece acesso explícito ao menu administrativo completo", () => {
    const onOpenMenu = vi.fn();
    render(<AdminBottomNavigation role="admin" onOpenMenu={onOpenMenu} />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir menu administrativo completo" }));
    expect(onOpenMenu).toHaveBeenCalledTimes(1);
  });
});

describe("Navegação móvel integrada (REC-306)", () => {
  beforeEach(() => {
    mocks.logout.mockReset();
    mocks.leads = [];
    mocks.pathname = "/admin";
    mocks.hash = "";
  });

  it("abre pelo clique no hambúrguer e fecha pela tecla Escape", async () => {
    render(<MobileNavHarness />);

    const toggle = screen.getByRole("button", { name: "Alternar navegação" });
    expect(screen.queryByRole("link", { name: /Configurações/i })).not.toBeInTheDocument();

    fireEvent.click(toggle);
    expect(screen.getByRole("link", { name: /Configurações/i })).toBeInTheDocument();
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(document, { key: "Escape", code: "Escape" });

    await waitFor(() => {
      expect(screen.queryByRole("link", { name: /Configurações/i })).not.toBeInTheDocument();
    });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});

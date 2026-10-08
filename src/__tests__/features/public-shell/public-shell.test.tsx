import type { AnchorHTMLAttributes, ImgHTMLAttributes, ReactNode } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { RhUiScope } from "@/components/providers/rh-ui-scope";
import { PublicFooter } from "@/features/public-shell/components/public-footer";
import { PublicHeader } from "@/features/public-shell/components/public-header";
import { PublicMobileNavigation } from "@/features/public-shell/components/public-mobile-navigation";
import {
  isPublicNavItemActive,
  publicAccessItems,
  publicNavItems,
  publicPrimaryNavItems
} from "@/features/public-shell/config/public-navigation";
import { PublicLayout } from "@/features/public-shell/public-layout";

const navigationState = vi.hoisted(() => ({ pathname: "/" }));
const appStoreState = vi.hoisted(() => ({
  currentSession: null,
  createLead: vi.fn()
}));

vi.mock("next/navigation", () => ({
  usePathname: () => navigationState.pathname
}));

vi.mock("next/image", () => ({
  default: ({ alt = "", ...props }: ImgHTMLAttributes<HTMLImageElement>) => <img alt={alt} {...props} />
}));

vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { children: ReactNode; href: string }) => (
    <a href={href} {...props}>{children}</a>
  )
}));

vi.mock("next/dynamic", () => ({
  default: () => () => null
}));

vi.mock("@/lib/app-store", () => ({
  useAppStore: () => appStoreState
}));

describe("public shell navigation contract", () => {
  beforeEach(() => {
    navigationState.pathname = "/";
    appStoreState.currentSession = null;
  });

  it("derives unique real destinations from one navigation configuration", () => {
    const destinations = [...publicNavItems, ...publicAccessItems].map((item) => item.to);
    expect(new Set(destinations).size).toBe(destinations.length);
    expect(publicPrimaryNavItems.map((item) => item.to)).toEqual([
      "/cursos",
      "/consultoria",
      "/agenda",
      "/in-company",
      "/sobre",
      "/blog"
    ]);
    expect(isPublicNavItemActive("/cursos/curso-exemplo", "/cursos")).toBe(true);
    expect(isPublicNavItemActive("/cursos", "/")).toBe(false);
  });

  it("marks the current desktop destination and exposes 44px targets", () => {
    navigationState.pathname = "/cursos";
    render(<PublicHeader />);

    const navigation = screen.getByRole("navigation", { name: "Navegacao principal" });
    expect(within(navigation).getByRole("link", { name: "Cursos" })).toHaveAttribute("aria-current", "page");
    expect(within(navigation).getByRole("link", { name: "Cursos" })).toHaveClass("min-h-11");
    expect(screen.getByRole("link", { name: "Entrar" })).toHaveClass("h-11");
  });

  it("opens and closes the mobile dialog by keyboard and restores trigger focus", async () => {
    const user = userEvent.setup();
    render(
      <RhUiScope>
        <PublicMobileNavigation />
      </RhUiScope>
    );

    const trigger = screen.getByRole("button", { name: "Abrir menu" });
    await user.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("closes the mobile dialog when the pathname changes", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <RhUiScope>
        <PublicMobileNavigation />
      </RhUiScope>
    );

    await user.click(screen.getByRole("button", { name: "Abrir menu" }));
    navigationState.pathname = "/agenda";
    rerender(
      <RhUiScope>
        <PublicMobileNavigation />
      </RhUiScope>
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("moves focus from the skip link to the main content", async () => {
    const user = userEvent.setup();
    render(<PublicLayout><h1>Conteúdo público</h1></PublicLayout>);

    await user.click(screen.getByRole("link", { name: "Pular para o conteúdo" }));
    await waitFor(() => expect(screen.getByRole("main")).toHaveFocus());
  });

  it("keeps role access links distinct in the footer", () => {
    navigationState.pathname = "/login";
    render(<PublicFooter />);

    expect(screen.getByRole("link", { name: "Área do aluno" })).toHaveAttribute("href", "/aluno");
    expect(screen.getByRole("link", { name: "Área do instrutor" })).toHaveAttribute("href", "/instrutor");
    expect(screen.getByRole("link", { name: "Entrar" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Área do aluno" })).not.toHaveAttribute("aria-current");
  });
});

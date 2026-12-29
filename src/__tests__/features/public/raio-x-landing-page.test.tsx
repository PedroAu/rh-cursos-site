import { existsSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AnalyticsConsent } from "@/components/analytics-consent";
import RaioXPage from "../../../../app/lp/raio-x-do-esocial/raio-x-page";
import Page, { metadata } from "../../../../app/lp/raio-x-do-esocial/page";
import { staticRoutes } from "../../../../app/sitemap";

const { trackEvent } = vi.hoisted(() => ({ trackEvent: vi.fn() }));
vi.mock("@/lib/analytics", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/analytics")>()),
  trackEvent,
  GA_MEASUREMENT_ID: "G-TEST000000",
}));

describe("LP Raio-X do eSocial", () => {
  beforeEach(() => trackEvent.mockClear());
  it("apresenta o diagnóstico e envia todos os contatos ao destino previsto", () => {
    render(<RaioXPage />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Seu eSocial");
    expect(screen.getByRole("heading", { name: /Ainda tem/ })).toBeTruthy();
    const links = screen.getAllByRole("link").filter((link) => link.getAttribute("href")?.startsWith("https://wa.me/"));
    expect(links.length).toBeGreaterThan(3);
    for (const link of links) {
      const url = new URL(link.getAttribute("href")!);
      expect(url.origin + url.pathname).toBe("https://wa.me/5561991129682");
      expect(url.searchParams.get("text")).toBe("Olá! Quero agendar meu Raio-X do eSocial e entender como funciona o diagnóstico.");
    }
  });
  it("mede cada contato por WhatsApp com a posição de origem", () => {
    render(<RaioXPage />);
    const links = screen.getAllByRole("link").filter((link) => link.getAttribute("href")?.startsWith("https://wa.me/"));
    for (const link of links) {
      link.addEventListener("click", (event) => event.preventDefault());
      fireEvent.click(link);
    }
    expect(trackEvent).toHaveBeenCalledTimes(links.length);
    const placements = trackEvent.mock.calls.map(([event, params]) => {
      expect(event).toBe("canal_contato");
      expect(params).toMatchObject({ channel: "whatsapp", origin: "lp_raio_x_do_esocial" });
      return params.placement;
    });
    expect(placements).toEqual(["cabecalho", "hero", "como_funciona", "duvidas", "chamada_final", "rodape", "atalho_flutuante"]);
  });
  it("reabre o aviso de métricas pelo rodapé", () => {
    vi.stubGlobal("localStorage", { getItem: () => "denied", setItem: () => {} });
    render(<><AnalyticsConsent /><RaioXPage /></>);
    expect(screen.queryByRole("complementary", { name: "Preferências de privacidade" })).toBeNull();
    fireEvent.click(document.querySelector(".raiox .footer-preferences")!);
    expect(screen.getByRole("complementary", { name: "Preferências de privacidade" })).toBeTruthy();
    vi.unstubAllGlobals();
  });
  it("fecha o menu com Esc e devolve o foco ao botão", () => {
    render(<RaioXPage />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    expect(screen.getByRole("navigation", { name: "Navegação móvel" })).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("navigation", { name: "Navegação móvel" })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Abrir menu" }));
  });
  it("declara imagem de compartilhamento existente", () => {
    const image = { url: "/images/raio-x-do-esocial/og.jpg", width: 1200, height: 630 };
    expect(metadata.openGraph?.images).toEqual([expect.objectContaining(image)]);
    expect(metadata.twitter?.images).toEqual([expect.objectContaining(image)]);
    expect(existsSync(join(process.cwd(), "public", image.url))).toBe(true);
  });
  it("usa o título de busca e descreve o serviço nos dados estruturados", () => {
    expect(metadata.title).toBe("Raio-X do eSocial | Diagnóstico de divergências no eSocial");

    const { container } = render(<Page />);
    const data = JSON.parse(container.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(data).toMatchObject({
      "@type": "Service",
      name: "Raio-X do eSocial",
      serviceType: "Diagnóstico de divergências no eSocial",
      url: "https://www.rhcursos.com.br/lp/raio-x-do-esocial/",
      image: "https://www.rhcursos.com.br/images/raio-x-do-esocial/og.jpg",
      audience: { "@type": "Audience" },
      provider: { "@type": "Organization", name: "RH Cursos & Soluções" },
    });
    expect(data.description).toBe(metadata.description);
  });

  it("define canonical e descoberta", () => {
    expect(metadata.alternates?.canonical).toBe("/lp/raio-x-do-esocial");
    expect(staticRoutes).toContain("/lp/raio-x-do-esocial");
  });
});

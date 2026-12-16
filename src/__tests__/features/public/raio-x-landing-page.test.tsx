import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import RaioXPage from "../../../../app/lp/raio-x-do-esocial/raio-x-page";
import { metadata } from "../../../../app/lp/raio-x-do-esocial/page";
import { staticRoutes } from "../../../../app/sitemap";

describe("LP Raio-X do eSocial", () => {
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
  it("define canonical e descoberta", () => {
    expect(metadata.alternates?.canonical).toBe("/lp/raio-x-do-esocial");
    expect(staticRoutes).toContain("/lp/raio-x-do-esocial");
  });
});

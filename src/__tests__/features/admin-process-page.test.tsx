import { execFileSync, spawnSync } from "node:child_process";
import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import ProcessRoute from "../../../app/admin/processo/page";
import { getDashboardNavItems } from "@/features/admin-shell/config/admin-navigation";
import { AdminProcessPage } from "@/features/admin/processo/admin-process-page";
import { buildProcessStageHref } from "@/features/admin/processo/processo-rh";

vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => <a href={to} {...props}>{children}</a>,
}));

describe("Processo da RH no admin", () => {
  it("abre uma etapa por searchParams e mantém as decisões como orientação", async () => {
    render(await ProcessRoute({ searchParams: Promise.resolve({ etapa: "confirmar-turma" }) }));

    expect(screen.getByRole("heading", { name: "Confirmar a turma" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Etapa 6: Confirmar a turma" })).toHaveAttribute("aria-current", "step");
    expect(screen.getByText(/Prazo proposto: dez dias úteis/)).toBeInTheDocument();
    expect(screen.getByText(/A etapa selecionada não representa o andamento/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /confirmar/i })).not.toBeInTheDocument();
  });

  it("usa a primeira etapa quando um link contém identificador desconhecido", () => {
    render(<AdminProcessPage query={{ etapa: "inexistente" }} />);
    expect(screen.getByRole("heading", { name: "Identificar demanda" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { current: "step" })).toHaveLength(1);
    expect(within(screen.getByRole("navigation", { name: "Etapas do processo da RH" })).getAllByRole("link")).toHaveLength(8);
  });

  it("constrói links de consulta preservando parâmetros repetidos e trocando somente etapa", () => {
    const href = buildProcessStageHref("encerrar-melhorar", { etapa: ["confirmar-turma", "realizar-aulas"], turma: "a&b", filtro: ["publica", "privada"] });
    const url = new URL(href, "https://rhcursos.test");
    expect(url.pathname).toBe("/admin/processo");
    expect(url.searchParams.getAll("etapa")).toEqual(["encerrar-melhorar"]);
    expect(url.searchParams.get("turma")).toBe("a&b");
    expect(url.searchParams.getAll("filtro")).toEqual(["publica", "privada"]);
  });

  it("expõe o processo somente na navegação admin, sem deslocar atalhos móveis existentes", () => {
    const admin = getDashboardNavItems("admin");
    expect(admin.find((item) => item.to === "/admin/processo")?.label).toBe("Processo da RH");
    expect(admin.slice(0, 5).map((item) => item.to)).toEqual(["/admin", "/admin/cursos", "/admin/turmas", "/admin/alunos", "/admin/leads"]);
    for (const role of ["student", "instructor"] as const) {
      expect(getDashboardNavItems(role).some((item) => item.to === "/admin/processo")).toBe(false);
    }
  });

  it("oferece os mesmos detalhes por CLI e rejeita uma etapa desconhecida", () => {
    const output = execFileSync(process.execPath, ["scripts/processo-rh.mjs", "--json", "--etapa=confirmar-turma"], { encoding: "utf8" });
    const model = JSON.parse(output);
    expect(model.kind).toBe("guia-do-processo");
    expect(model.stages).toHaveLength(1);
    expect(model.stages[0].checkpoint).toContain("Prazo proposto");
    const invalid = spawnSync(process.execPath, ["scripts/processo-rh.mjs", "--etapa=desconhecida"], { encoding: "utf8" });
    expect(invalid.status).toBe(1);
    expect(invalid.stderr).toContain("Uso:");
  });
});

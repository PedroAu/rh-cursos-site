import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ts from "typescript";
import { z, type ZodType } from "zod";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { empresas, publico, type Audience } from "../../../../app/consultoria/compliance-esocial/diagnostico/content";
import { LandingPage } from "../../../../app/consultoria/compliance-esocial/diagnostico/landing-page";
import { calculateEffort, toLeadPayload } from "../../../../app/consultoria/compliance-esocial/diagnostico/lead";
import { QualificationForm } from "../../../../app/consultoria/compliance-esocial/diagnostico/qualification-form";
import { metadata as empresasMetadata } from "../../../../app/consultoria/compliance-esocial/empresas/page";
import { metadata as publicoMetadata } from "../../../../app/consultoria/compliance-esocial/setor-publico/page";
import { staticRoutes } from "../../../../app/sitemap";
import { audienceJsonLd } from "../../../../app/consultoria/compliance-esocial/diagnostico/metadata";

const { invokeFunction, trackEvent } = vi.hoisted(() => ({ invokeFunction: vi.fn(), trackEvent: vi.fn() }));
vi.mock("@/lib/supabase/functions-client", () => ({ invokeFunction }));
vi.mock("@/lib/analytics", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/analytics")>()),
  trackEvent,
}));

// Carrega o schema real da Edge Function trocando o import remoto do zod pelo local.
function loadPublicLeadSchema(): ZodType {
  const load = (file: string): Record<string, unknown> => {
    const source = ts.transpileModule(readFileSync(file, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    const loaded = { exports: {} as Record<string, unknown> };
    const require = (id: string) =>
      id.startsWith("https://esm.sh/zod@") ? { z } : load(path.resolve(path.dirname(file), id));
    vm.runInThisContext(`(function(require,module,exports){${source}\n})`)(require, loaded, loaded.exports);
    return loaded.exports;
  };
  return load(path.resolve(process.cwd(), "supabase/functions/_shared/validation.ts")).publicLeadSchema as ZodType;
}

const contact = {
  name: "Contato Teste",
  email: "teste@example.com",
  phone: "61999998888",
  organization: "Organização Teste",
  role: "Gestor de DP",
};
const context = {
  internal_payroll: "Sim",
  identified_divergence: "Em investigação",
  description: "Divergência em uma rubrica para análise.",
};
const valuesFor = (audience: Audience): Record<string, string> => ({
  ...contact,
  ...context,
  ...(audience.segment === "publico"
    ? { location: "Brasília - DF", organization_type: "Prefeitura" }
    : { employee_range: "Até 50" }),
});

const type = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

function fillContact() {
  type(/Nome completo/, contact.name);
  type(/E-mail profissional/, contact.email);
  type(/Telefone com DDD/, contact.phone);
  type(/Nome da empresa/, contact.organization);
  type(/^Cargo/, contact.role);
  fireEvent.click(screen.getByRole("button", { name: /Continuar para o contexto/ }));
}

function fillContext() {
  type(/Quantidade aproximada/, "Até 50");
  type(/Departamento Pessoal interno/, "Sim");
  type(/divergência identificada/, "Sim");
  type(/Breve descrição/, context.description);
}

const send = () => fireEvent.click(screen.getByRole("button", { name: /Enviar informações/ }));

describe("Páginas de Compliance eSocial por público", () => {
  beforeEach(() => {
    invokeFunction.mockReset();
    trackEvent.mockReset();
  });

  it.each([publico, empresas])("apresenta a página $label com os dois caminhos ligados", (audience) => {
    render(<LandingPage audience={audience} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/conferir primeiro/);
    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(screen.getAllByText("com Dra. Ester Lima").length).toBeGreaterThan(0);
    for (const href of ["/lp/raio-x-do-esocial", "/consultoria", publico.path, empresas.path]) {
      expect(hrefs.some((value) => value?.replace(/\/$/, "") === href)).toBe(true);
    }
  });

  it.each([publico, empresas])("descreve o serviço aos buscadores sem publicar preço ($label)", (audience) => {
    const json = audienceJsonLd(audience);
    const [service, breadcrumb] = JSON.parse(json)["@graph"];
    expect(service["@type"]).toBe("Service");
    expect(breadcrumb.itemListElement.at(-1).item).toContain(audience.path);
    expect(json).not.toMatch(/R\$|"offers"|"price"/);
  });

  it.each([publico, empresas])("gera um lead aceito pelo endpoint do site ($label)", (audience) => {
    const payload = toLeadPayload(audience, valuesFor(audience), "?utm_source=news&outro=1");
    expect(loadPublicLeadSchema().safeParse(payload).success).toBe(true);
    expect(payload.courseInterest).toBe(`Raio-X do eSocial — ${audience.label}`);
    expect(payload.message).toContain("utm_source: news");
    expect(payload.message).not.toContain("outro");
    expect(Object.keys(payload)).not.toContain("trap");
  });

  it("mostra erros em português e não envia enquanto faltar o contexto", () => {
    render(<QualificationForm audience={empresas} />);
    fillContact();
    expect(invokeFunction).not.toHaveBeenCalled();
    send();
    expect(screen.getAllByText("Selecione uma opção.")).toHaveLength(3);
    expect(invokeFunction).not.toHaveBeenCalled();
  });

  it("leva o foco ao título da etapa e marca os campos obrigatórios", () => {
    render(<QualificationForm audience={empresas} />);
    expect(document.activeElement).toBe(document.body);
    expect(screen.getByLabelText(/Nome completo/).getAttribute("aria-required")).toBe("true");
    expect(screen.getByRole("button", { name: /Continuar para o contexto/ }).getAttribute("type")).toBe("submit");
    fillContact();
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Qual é o contexto?" }));
  });

  it("mantém a descrição antes das campanhas na mensagem", () => {
    const { message } = toLeadPayload(empresas, valuesFor(empresas), "?utm_source=news");
    expect(message.indexOf(context.description)).toBeLessThan(message.indexOf("utm_source"));
  });

  it("confirma e mede somente depois que o servidor aceita", async () => {
    invokeFunction.mockResolvedValue({ ok: true, status: 201 });
    render(<QualificationForm audience={empresas} />);
    fillContact();
    fillContext();
    send();
    await screen.findByText("Recebemos suas informações.");
    expect(invokeFunction).toHaveBeenCalledWith("leads", { body: expect.objectContaining({ type: "Consultoria" }) });
    expect(trackEvent).toHaveBeenCalledWith("generate_lead", { origin: "lp_raio_x_empresas" });
  });

  it.each([
    [429, /Muitas tentativas/],
    [500, /os campos foram preservados/],
  ])("em falha %s avisa e preserva os campos", async (status, message) => {
    invokeFunction.mockResolvedValue({ ok: false, status });
    render(<QualificationForm audience={empresas} />);
    fillContact();
    fillContext();
    send();
    await waitFor(() => expect(screen.getByRole("alert").textContent).toMatch(message));
    expect((screen.getByLabelText(/Breve descrição/) as HTMLTextAreaElement).value).toBe(context.description);
    expect(trackEvent).not.toHaveBeenCalled();
  });

  it("calcula o esforço só com valores válidos", () => {
    expect(calculateEffort(2, 1.5, 3, 50)).toEqual({ monthlyHours: 9, monthlyCost: 450, annualCost: 5400 });
    expect(calculateEffort(-1, 1, 1, 1)).toBeNull();
    expect(calculateEffort(1, Infinity, 1, 1)).toBeNull();
  });

  it.each([publico, empresas])("não publica valor, prazo nem inscrição na OAB ($label)", (audience) => {
    const { container } = render(<LandingPage audience={audience} />);
    expect(container.textContent).toContain("Informado após o contato");
    expect(container.textContent).not.toMatch(/R\$\s?\d|OAB|dias úteis/);
    expect(container.querySelector('a[href="mailto:info@rhcursos.com.br"]')).not.toBeNull();
  });

  it("define canonical e descoberta", () => {
    expect(publico.path).toBe("/consultoria/compliance-esocial/setor-publico");
    expect(empresas.path).toBe("/consultoria/compliance-esocial/empresas");
    expect(publicoMetadata.alternates?.canonical).toBe(publico.path);
    expect(empresasMetadata.alternates?.canonical).toBe(empresas.path);
    expect(staticRoutes).toEqual(expect.arrayContaining([publico.path, empresas.path]));
  });
});

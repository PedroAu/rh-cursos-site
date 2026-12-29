import userEvent from "@testing-library/user-event";
import type { AnchorHTMLAttributes } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { render, screen, within } from "@/__tests__/utils";
import { DepartmentPersonnelZeroLandingPage } from "@/features/public/landing-pages/departamento-pessoal-do-zero/department-personnel-zero-landing-page";
import {
  DP_ZERO_CLASSES_ANCHOR,
  DP_ZERO_COURSE_NAME,
  DP_ZERO_CTA_LABEL,
  departmentPersonnelZeroContent,
  departmentPersonnelZeroStructuredData
} from "@/features/public/landing-pages/departamento-pessoal-do-zero/content";
import { dpZeroClasses, weekdayName } from "@/features/public/landing-pages/departamento-pessoal-do-zero/classes";
import { staticRoutes } from "../../../../app/sitemap";
import { metadata } from "../../../../app/lp/departamento-pessoal-do-zero/page";

const mocks = vi.hoisted(() => ({
  trackEvent: vi.fn()
}));

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => <img alt={alt} src={src} />
}));

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    onClick,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} onClick={onClick} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    onClick,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} onClick={onClick} {...props}>
      {children}
    </a>
  )
}));

vi.mock("@/lib/analytics", () => ({
  trackEvent: mocks.trackEvent
}));

describe("DepartmentPersonnelZeroLandingPage", () => {
  it("renderiza a oferta aprovada e a integridade da promessa", () => {
    render(<DepartmentPersonnelZeroLandingPage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Comece no Departamento Pessoal com prática."
      })
    ).toBeInTheDocument();
    expect(screen.getByText(`${DP_ZERO_COURSE_NAME}.`)).toBeInTheDocument();
    expect(screen.getAllByText("40 horas").length).toBeGreaterThan(0);
    expect(screen.getAllByText("R$ 297").length).toBeGreaterThan(0);
    expect(screen.getAllByText("R$ 1.749,90").length).toBeGreaterThan(0);
    expect(screen.getByText("Rota Essencial · 36 horas")).toBeInTheDocument();
    expect(screen.getByText("Projeto final · 4 horas")).toBeInTheDocument();
    expect(screen.getAllByText(/não garante contratação/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/depoimento/i)).not.toBeInTheDocument();
    expect(screen.getByText("Certificado de 40 horas com o miniportfólio completo")).toBeInTheDocument();
    expect(screen.queryByText(/do zero:|gravad|relançamento/i)).not.toBeInTheDocument();
  });

  it("limita a garantia de 7 dias às turmas online", () => {
    render(<DepartmentPersonnelZeroLandingPage />);
    expect(screen.getByText("Vale para as turmas online. Não se aplica às turmas presenciais.")).toBeInTheDocument();
  });

  it("mostra os oito módulos e as sete entregas aprovadas", () => {
    render(<DepartmentPersonnelZeroLandingPage />);

    for (const moduleData of departmentPersonnelZeroContent.modules) {
      expect(screen.getByRole("heading", { name: moduleData.title })).toBeInTheDocument();
    }

    for (const item of departmentPersonnelZeroContent.portfolio) {
      expect(screen.getByText(item)).toBeInTheDocument();
    }
  });

  it("mantém todos os CTAs no mesmo destino e registra analytics sem PII", async () => {
    const user = userEvent.setup();
    render(<DepartmentPersonnelZeroLandingPage />);

    const ctas = screen.getAllByRole("link", { name: DP_ZERO_CTA_LABEL });
    expect(ctas.length).toBeGreaterThanOrEqual(3);
    ctas.forEach((cta) => expect(cta).toHaveAttribute("href", DP_ZERO_CLASSES_ANCHOR));

    await user.click(ctas[0]);

    expect(mocks.trackEvent).toHaveBeenCalledWith("inscricao_cta", {
      course: "departamento-pessoal-do-zero",
      origin: "lp_departamento_pessoal_do_zero"
    });
    expect(mocks.trackEvent.mock.calls[0]?.[1]).not.toHaveProperty("email");
    expect(mocks.trackEvent.mock.calls[0]?.[1]).not.toHaveProperty("name");
  });
});

describe("turmas da formação", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-04T12:00:00Z") });
    window.location.hash = "";
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const cards = () => screen.getAllByRole("link", { name: /tenho interesse/i });

  it("mostra três turmas e abre as treze", async () => {
    const user = userEvent.setup();
    render(<DepartmentPersonnelZeroLandingPage />);

    expect(cards()).toHaveLength(3);
    await user.click(screen.getByRole("button", { name: "Ver todas as datas" }));
    expect(cards()).toHaveLength(13);
    await user.click(screen.getByRole("button", { name: "Ver menos datas" }));
    expect(cards()).toHaveLength(3);
  });

  it("filtra por modalidade e abre tudo pelo link do topo", async () => {
    const user = userEvent.setup();
    render(<DepartmentPersonnelZeroLandingPage />);

    await user.click(within(screen.getByRole("group", { name: "Filtrar turmas" })).getByRole("button", { name: "Presencial" }));
    expect(screen.getByText("Mostrando 3 de 7 turmas")).toBeInTheDocument();
    cards().forEach((card) => expect(card).toHaveAccessibleName(/presencial/));

    await user.click(screen.getByRole("link", { name: "Ver todas as datas de 2027" }));
    expect(screen.getByText("Mostrando 13 de 13 turmas")).toBeInTheDocument();
  });

  it("leva cada turma ao WhatsApp com a data na mensagem", async () => {
    const user = userEvent.setup();
    mocks.trackEvent.mockClear();
    render(<DepartmentPersonnelZeroLandingPage />);

    const url = new URL(cards()[0].getAttribute("href") ?? "");
    expect(url.origin + url.pathname).toBe("https://wa.me/5561991129682");
    expect(url.searchParams.get("text")).toBe(
      "Olá! Tenho interesse na Formação em RH: Departamento Pessoal, turma online que começa em 19/01/2027."
    );
    await user.click(cards()[0]);
    expect(mocks.trackEvent).toHaveBeenCalledWith("canal_contato", expect.objectContaining({ class_start: "2027-01-19" }));
  });

  it("esconde turmas que já começaram", () => {
    vi.setSystemTime(new Date("2027-02-16T12:00:00Z"));
    render(<DepartmentPersonnelZeroLandingPage />);

    expect(screen.getByText("Mostrando 3 de 11 turmas")).toBeInTheDocument();
    expect(cards()[0]).toHaveAccessibleName(/9 de março/);
  });

  it("mostra carga, horário e valor próprios na turma de 24 horas", async () => {
    vi.setSystemTime(new Date("2027-08-21T12:00:00Z"));
    render(<DepartmentPersonnelZeroLandingPage />);

    const card = within(cards()[0].closest("li") as HTMLElement);
    expect(cards()[0]).toHaveAccessibleName(/23 de agosto/);
    for (const text of ["23, 24 e 25 de agosto", "24 horas", "8h30 às 17h30", "R$ 1.449,90", "Brasília/DF"]) {
      expect(card.getByText(text)).toBeInTheDocument();
    }
    expect(within(cards()[1].closest("li") as HTMLElement).queryByText("Carga")).not.toBeInTheDocument();
  });

  it("mantém o calendário aprovado", () => {
    const regular = dpZeroClasses.filter((item) => !item.special);
    expect(regular).toHaveLength(12);
    regular.forEach((item, index) => {
      const online = index % 2 === 0;
      expect(item.mode).toBe(online ? "online" : "presencial");
      expect(item.meetings).toHaveLength(online ? 4 : 10);
      expect(Number(item.meetings[0].slice(5, 7))).toBe(index + 1);
      expect([...item.meetings].sort()).toEqual([...item.meetings]);
      item.meetings.forEach((date) => expect(["sábado", "domingo"]).not.toContain(weekdayName(date)));
    });
  });
});

describe("Formação em RH: Departamento Pessoal SEO", () => {
  it("publica metadata factual e canonical próprio", () => {
    expect(metadata.title).toBe(DP_ZERO_COURSE_NAME);
    expect(metadata.alternates).toMatchObject({ canonical: "/lp/departamento-pessoal-do-zero" });
    expect(metadata.openGraph).toMatchObject({
      url: "/lp/departamento-pessoal-do-zero",
      type: "website"
    });
  });

  it("gera Course e FAQPage sem prova social inventada", () => {
    expect(departmentPersonnelZeroStructuredData.course).toMatchObject({
      "@type": "Course",
      timeRequired: "PT40H",
      offers: [{ price: "297.00", priceCurrency: "BRL" }, { price: "1749.90", priceCurrency: "BRL" }]
    });
    expect(departmentPersonnelZeroStructuredData.faq).toMatchObject({ "@type": "FAQPage" });
    expect(JSON.stringify(departmentPersonnelZeroStructuredData)).not.toContain("aggregateRating");
  });

  it("inclui a rota dedicada no sitemap", () => {
    expect(staticRoutes).toContain("/lp/departamento-pessoal-do-zero");
  });
});

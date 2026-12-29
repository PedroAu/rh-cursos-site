import { z } from "zod";

import type { Audience } from "./content";

// A política de segurança do site bloqueia `eval`; sem isto o Zod testa e gera um alerta no navegador.
z.config({ jitless: true });

// Os limites acompanham `publicLeadSchema` da Edge Function `leads`.
const text = (max: number) =>
  z.string().trim().min(2, "Preencha este campo com pelo menos 2 caracteres.").max(max, `Use até ${max} caracteres.`);
const choice = <const T extends readonly [string, ...string[]]>(options: T) =>
  z.enum(options, { message: "Selecione uma opção." });

export const organizationTypes = ["Prefeitura", "Autarquia municipal", "Outro órgão público"] as const;
export const employeeRanges = ["Até 50", "51 a 200", "201 a 500", "501 a 1.000", "Mais de 1.000"] as const;
export const payrollOptions = ["Sim", "Não", "Parcialmente"] as const;
export const divergenceOptions = ["Sim", "Não", "Em investigação"] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(3, "Informe seu nome completo.").max(100, "Use até 100 caracteres."),
  email: z.string().trim().max(254, "Use até 254 caracteres.").email("Informe um e-mail válido."),
  phone: z.string().trim().regex(/^[+()\d\s.-]{10,25}$/, "Informe um telefone válido com DDD."),
  organization: text(150),
  role: text(150),
});

const context = {
  internal_payroll: choice(payrollOptions),
  identified_divergence: choice(divergenceOptions),
  description: z
    .string()
    .trim()
    .min(15, "Descreva brevemente a necessidade com pelo menos 15 caracteres.")
    .max(1000, "Use até 1.000 caracteres."),
};

export function leadSchemaFor(segment: Audience["segment"]) {
  return segment === "publico"
    ? contactSchema.extend({
        ...context,
        location: text(150),
        organization_type: choice(organizationTypes),
      })
    : contactSchema.extend({ ...context, employee_range: choice(employeeRanges) });
}

const campaignKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

export function campaignLines(search: string) {
  const params = new URLSearchParams(search);
  return campaignKeys.flatMap((key) => {
    const value = params.get(key)?.slice(0, 200);
    return value ? [`${key}: ${value}`] : [];
  });
}

/** Monta o corpo aceito pela Edge Function `leads`; o contexto vai na mensagem. */
export function toLeadPayload(audience: Audience, values: Record<string, string>, search = "") {
  const business = audience.segment === "empresas";
  const data = leadSchemaFor(audience.segment).parse(values) as Record<string, string>;
  const lines = [
    `Cargo: ${data.role}`,
    ...(business
      ? [`Quantidade de empregados: ${data.employee_range}`]
      : [`Município e UF: ${data.location}`, `Tipo de órgão: ${data.organization_type}`]),
    `${business ? "Departamento Pessoal interno" : "Opera a própria folha"}: ${data.internal_payroll}`,
    `Divergência identificada: ${data.identified_divergence}`,
    // O aviso do Telegram corta a mensagem em 500 caracteres: a descrição vem antes das campanhas.
    "",
    data.description,
    ...campaignLines(search),
  ];

  return {
    name: data.name,
    email: data.email,
    phone: data.phone,
    organization: data.organization,
    type: "Consultoria" as const,
    origin: "Consultoria",
    courseInterest: `Raio-X do eSocial — ${audience.label}`,
    message: lines.join("\n"),
  };
}

export function calculateEffort(professionals: number, hours: number, occurrences: number, hourlyCost: number) {
  const values = [professionals, hours, occurrences, hourlyCost];
  if (values.some((value) => !Number.isFinite(value) || value < 0 || value > 100000)) return null;
  const monthlyHours = professionals * hours * occurrences;
  return { monthlyHours, monthlyCost: monthlyHours * hourlyCost, annualCost: monthlyHours * hourlyCost * 12 };
}

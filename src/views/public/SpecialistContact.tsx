"use client";

import { ArrowRight, Send, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAppStore } from "@/lib/app-store";
import type { LeadOrigin } from "@/types";

function formatPhone(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);

  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;

  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function getPhoneDigits(value: string) {
  return value.replace(/\D/g, "");
}

const guarantees = [
  {
    icon: ShieldCheck,
    title: "Contexto registrado",
    description: "O formulário reúne o desafio, o público e o objetivo para orientar o atendimento."
  },
  {
    icon: Users,
    title: "Escopo para equipes",
    description: "A proposta pode considerar o tamanho da equipe, a modalidade e o tema informado."
  }
];

const consultoriaHighlights = [
  "Análise da demanda e das exigências aplicáveis",
  "Escopo definido conforme a necessidade da organização",
  "Definição de próximos passos após a análise da solicitação"
] as const;

const raioXPaths = [
  { href: "/consultoria/compliance-esocial/setor-publico", title: "Prefeituras e autarquias", description: "Raio-X do eSocial para a administração pública." },
  { href: "/consultoria/compliance-esocial/empresas", title: "Empresas privadas", description: "Raio-X do eSocial para empresas com Departamento Pessoal interno." }
] as const;

type SpecialistContactPageProps = {
  leadOrigin?: Extract<LeadOrigin, "Consultoria" | "Especialista">;
};

export function SpecialistContactPage({ leadOrigin = "Especialista" }: SpecialistContactPageProps) {
  const { createLead } = useAppStore();
  const isConsultoriaJourney = leadOrigin === "Consultoria";
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    organization: "",
    interestArea: "",
    message: ""
  });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const update = (key: keyof typeof form, value: string) => {
    setErrors((current) => ({ ...current, [key]: undefined }));
    setSubmitError(null);
    setSubmitSuccess(null);
    if (key === "phone") {
      setForm((current) => ({ ...current, [key]: formatPhone(value) }));
    } else {
      setForm((current) => ({ ...current, [key]: value }));
    }
  };

  const validate = () => {
    const nextErrors: Partial<Record<keyof typeof form, string>> = {};

    if (!form.name.trim() || form.name.trim().length < 3) {
      nextErrors.name = "Nome deve ter no mínimo 3 caracteres.";
    }
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = "Informe um e-mail válido.";
    }
    if (getPhoneDigits(form.phone).length < 10) {
      nextErrors.phone = "Informe um telefone ou WhatsApp válido.";
    }
    if (!form.organization.trim()) {
      nextErrors.organization = "Informe a empresa ou órgão.";
    }
    if (!form.interestArea) {
      nextErrors.interestArea = "Selecione a área de interesse.";
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = "Mensagem deve ter no mínimo 10 caracteres.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
    }
    return Object.keys(nextErrors).length === 0;
  };

  const submit = async () => {
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await createLead({
        name: form.name,
        email: form.email,
        phone: form.phone,
        type: "Consultoria",
        organization: form.organization,
        courseInterest: form.interestArea,
        trainingTheme: form.interestArea,
        origin: leadOrigin,
        message: form.message
      });
      toast.success("Solicitação registrada para atendimento especializado.");
      setForm({ name: "", email: "", phone: "", organization: "", interestArea: "", message: "" });
      setErrors({});
      setSubmitError(null);
      setSubmitSuccess(
        "Solicitação registrada. A equipe usará os canais informados para continuar o atendimento."
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Não foi possível enviar sua solicitação.";
      setSubmitError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <section className="bg-tk-brand-hover py-20 text-white">
        <div className="ea-container">
          <div className="max-w-3xl space-y-6">
            <span className="inline-flex rounded bg-tk-brand px-3 py-1.5 text-label font-bold uppercase tracking-[0.05em] text-white">
              {isConsultoriaJourney ? "Consultoria para órgãos e empresas" : "Atendimento para sua equipe"}
            </span>
            <h1 className="font-tk-display text-display-large font-bold leading-tight tracking-[var(--tk-tracking-display)] text-white md:text-display-hero">
              {isConsultoriaJourney ? "Apoio técnico em eSocial, DP e folha." : "Fale com um especialista da RH Cursos."}
            </h1>
            <p className="max-w-2xl font-tk-serif text-subheading leading-relaxed text-white/80 md:text-subheading-large">
              {isConsultoriaJourney
                ? "Descreva a situação que sua equipe precisa resolver. O atendimento inicial orienta a avaliação da demanda e a definição do escopo."
                : "Conte sua demanda para orientar o atendimento inicial sobre cursos, treinamento para equipes ou consultoria."}
            </p>
            {isConsultoriaJourney ? (
              <div className="flex flex-wrap gap-3">
                {consultoriaHighlights.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white/85"
                  >
                    {item}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {isConsultoriaJourney ? (
        <section className="page-section pb-0" aria-labelledby="raio-x-consultoria">
          <div className="ea-container space-y-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-label font-bold uppercase tracking-[0.08em] text-tk-brand">Compliance eSocial com Dra. Ester Lima</p>
              <h2 id="raio-x-consultoria" className="font-tk-display text-display-large font-bold leading-tight tracking-[var(--tk-tracking-display)] text-tk-ink">
                Tem uma divergência entre a folha e o eSocial?
              </h2>
              <p className="font-tk-serif text-subheading leading-relaxed text-tk-ink-muted">
                Comece pelo Raio-X do eSocial, o diagnóstico com escopo delimitado, na versão do seu tipo de organização.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {raioXPaths.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between gap-4 rounded-lg border border-outline-variant bg-surface-container-lowest p-6 shadow-card hover:border-tk-brand"
                >
                  <span className="space-y-1">
                    <span className="block font-tk-display text-xl font-bold text-tk-ink">{item.title}</span>
                    <span className="block text-sm leading-6 text-tk-ink-muted">{item.description}</span>
                  </span>
                  <ArrowRight className="h-5 w-5 shrink-0 text-tk-brand" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="page-section">
        <div className="ea-container grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <div className="space-y-6 lg:sticky lg:top-24">
            <div className="space-y-4">
              <p className="text-label font-bold uppercase tracking-[0.08em] text-tk-brand">Atendimento inicial</p>
              <h2 className="font-tk-display text-display-large font-bold leading-tight tracking-[var(--tk-tracking-display)] text-tk-ink">
                Apresente a necessidade da sua equipe.
              </h2>
              <p className="max-w-2xl font-tk-serif text-subheading leading-relaxed text-tk-ink-muted">
                Informe o tema, o público e o objetivo para avaliar uma demanda de
                {isConsultoriaJourney
                  ? " apoio técnico aos processos e às exigências aplicáveis."
                  : " capacitação ou consultoria para sua organização."}
              </p>
            </div>

            <div className="grid gap-4">
              {guarantees.map((item) => {
                const Icon = item.icon;

                return (
                  <Card key={item.title} className="border-outline-variant bg-surface-container-lowest shadow-card">
                    <CardContent className="flex items-start gap-4 p-6">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-tk-brand/10 text-tk-brand">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-tk-display text-xl font-bold tracking-[var(--tk-tracking-display)] text-tk-ink">
                          {item.title}
                        </h3>
                        <p className="text-sm leading-6 text-tk-ink-muted">{item.description}</p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <Card className="overflow-hidden border-outline-variant bg-tk-brand-hover text-white">
              <CardContent className="space-y-3 p-6">
                <p className="text-label font-bold uppercase tracking-[0.08em] text-white/70">Atendimento</p>
                <p className="font-tk-display text-xl font-bold text-white">A solicitação começa pelo contexto.</p>
                <p className="text-sm leading-6 text-white/80">
                  Informe o cenário atual e o resultado esperado para que a equipe avalie o próximo passo.
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-outline-variant bg-surface-container-lowest shadow-card" data-testid="ui-specialist-form">
            <CardContent className="p-8 md:p-10">
              <form
                noValidate
                aria-label="Solicitação de contato especializado"
                className="grid gap-6"
                onSubmit={(event) => {
                  event.preventDefault();
                  void submit();
                }}
              >
              <div className="space-y-2">
                <p className="text-label font-bold uppercase tracking-[0.08em] text-tk-brand">Formulário</p>
                <h2 className="font-tk-display text-h2-compact font-bold tracking-[var(--tk-tracking-display)] text-tk-ink">
                  Solicite o contato
                </h2>
                <p className="text-sm leading-7 text-tk-ink-muted">
                  Preencha os dados e o tema; retornaremos com orientação objetiva.
                </p>
              </div>
              {submitError ? (
                <div role="alert" className="rounded-lg border border-tk-error/25 bg-tk-error/10 px-4 py-3 text-sm text-tk-error">
                  {submitError}
                </div>
              ) : null}
              {submitSuccess ? (
                <div aria-live="polite" className="rounded-lg border border-tk-success/25 bg-tk-success/10 px-4 py-3 text-sm text-tk-success">
                  {submitSuccess}
                </div>
              ) : null}
              <FormField error={errors.name} label="Nome completo" required>
                {({ fieldId, ariaDescribedBy, ariaInvalid }) => (
                  <Input
                    id={fieldId}
                    placeholder="Ex.: Maria Oliveira"
                    value={form.name}
                    aria-describedby={ariaDescribedBy}
                    aria-invalid={ariaInvalid}
                    onChange={(event) => update("name", event.target.value)}
                  />
                )}
              </FormField>
              <FormField error={errors.email} label="E-mail corporativo" required>
                {({ fieldId, ariaDescribedBy, ariaInvalid }) => (
                  <Input
                    id={fieldId}
                    type="email"
                    placeholder="voce@empresa.com.br"
                    value={form.email}
                    aria-describedby={ariaDescribedBy}
                    aria-invalid={ariaInvalid}
                    onChange={(event) => update("email", event.target.value)}
                  />
                )}
              </FormField>
              <FormField error={errors.phone} label="WhatsApp" required>
                {({ fieldId, ariaDescribedBy, ariaInvalid }) => (
                  <Input
                    id={fieldId}
                    type="tel"
                    inputMode="tel"
                    placeholder="(61) 99999-9999"
                    value={form.phone}
                    aria-describedby={ariaDescribedBy}
                    aria-invalid={ariaInvalid}
                    onChange={(event) => update("phone", event.target.value)}
                  />
                )}
              </FormField>
              <FormField error={errors.organization} label="Empresa ou órgão" required>
                {({ fieldId, ariaDescribedBy, ariaInvalid }) => (
                  <Input
                    id={fieldId}
                    placeholder="Ex.: Secretaria de Gestão"
                    value={form.organization}
                    aria-describedby={ariaDescribedBy}
                    aria-invalid={ariaInvalid}
                    onChange={(event) => update("organization", event.target.value)}
                  />
                )}
              </FormField>
              <FormField error={errors.interestArea} label="Área de interesse" required>
                {({ fieldId, ariaDescribedBy, ariaInvalid }) => (
                  <Select value={form.interestArea} onValueChange={(value) => update("interestArea", value)}>
                    <SelectTrigger id={fieldId} aria-describedby={ariaDescribedBy} aria-invalid={ariaInvalid}>
                      <SelectValue placeholder="Selecione uma área" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Recursos Humanos (RH)">Recursos Humanos (RH)</SelectItem>
                      <SelectItem value="Licitações e Contratos">Licitações e Contratos</SelectItem>
                      <SelectItem value="Gestão Pública">Gestão Pública</SelectItem>
                      <SelectItem value="Treinamento In Company">Treinamento In Company</SelectItem>
                      <SelectItem value="Outros Assuntos">Outros Assuntos</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </FormField>
              <FormField error={errors.message} label="Como podemos ajudar?" required>
                {({ fieldId, ariaDescribedBy, ariaInvalid }) => (
                  <Textarea
                    id={fieldId}
                    placeholder="Descreva o desafio, o contexto da equipe e o tipo de apoio desejado."
                    value={form.message}
                    aria-describedby={ariaDescribedBy}
                    aria-invalid={ariaInvalid}
                    onChange={(event) => update("message", event.target.value)}
                  />
                )}
              </FormField>
              <Button
                type="submit"
                size="lg"
                loading={isSubmitting}
                className="justify-center bg-tk-brand-hover hover:bg-tk-accent-soft hover:text-tk-accent-strong"
              >
                <Send className="h-4 w-4" />
                Solicitar contato
              </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}

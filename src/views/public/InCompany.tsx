"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ClipboardCheck,
  Send,
  Target,
  Users
} from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { Resolver } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@/lib/router-compat";
import { useAppStore } from "@/lib/app-store";
import { cn } from "@/lib/utils";
import { useQuoteModal } from "@/components/in-company/quote-modal";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inCompanySchema = z.object({
  name: z.string().trim().min(1, "Preencha o nome completo."),
  email: z
    .string()
    .trim()
    .min(1, "Informe um e-mail corporativo válido.")
    .refine((value) => emailRegex.test(value), "Informe um e-mail corporativo válido."),
  company: z.string().trim().min(1, "Preencha o nome da organização."),
  phone: z.string().trim().refine((value) => getPhoneDigits(value).length >= 10, "Informe um telefone ou WhatsApp válido."),
  groupSize: z
    .string()
    .trim()
    .regex(/^\d+$/, "Informe o número estimado de participantes.")
    .refine((value) => Number(value) >= 1 && Number(value) <= 10000, "Informe um valor entre 1 e 10.000."),
  modality: z.string().trim().min(1, "Selecione a área de interesse."),
  trainingObjective: z.string().trim(),
  trainingTheme: z.string().trim(),
  mainChallenges: z.string().trim(),
  message: z.string().trim().max(1000, "A mensagem deve ter no máximo 1000 caracteres.")
});

type InCompanyFormValues = z.infer<typeof inCompanySchema>;

const defaultValues: InCompanyFormValues = {
  name: "",
  email: "",
  company: "",
  phone: "",
  groupSize: "",
  modality: "",
  trainingObjective: "",
  trainingTheme: "",
  mainChallenges: "",
  message: ""
};

const interestAreaOptions = [
  "Licitações e contratos",
  "LGPD e privacidade",
  "Compliance e integridade",
  "Gestão pública",
  "Outro tema"
] as const;

const heroPoints = [
  {
    description: "O conteúdo e os exemplos são definidos a partir do objetivo e do contexto informado pela organização.",
    icon: ClipboardCheck,
    title: "Conteúdo com o seu caso"
  },
  {
    description: "Datas e formato alinhados à disponibilidade da equipe.",
    icon: CalendarDays,
    title: "No seu calendário"
  },
  {
    description: "Conteúdo para os profissionais e as áreas definidos no escopo da capacitação.",
    icon: Users,
    title: "Para a sua equipe"
  }
];

const benefits = [
  {
    description: "O briefing registra o nível da equipe e os pontos críticos antes da definição do conteúdo.",
    icon: Target,
    title: "Briefing inicial"
  },
  {
    description: "Escopo, formato e materiais são descritos na proposta para validação da organização.",
    icon: ClipboardCheck,
    title: "Escopo documentado"
  },
  {
    description: "Datas, modalidade e condições comerciais são alinhadas antes da contratação.",
    icon: CalendarDays,
    title: "Condições alinhadas"
  }
];

const steps = [
  {
    description: "Entendemos o objetivo, o perfil da equipe e as normas aplicáveis.",
    number: "1",
    title: "Conversa inicial"
  },
  {
    description: "Escopo, carga horária, formato e investimento em uma proposta clara.",
    number: "2",
    title: "Proposta sob medida"
  },
  {
    description: "Turma conduzida por especialista, presencial ou online ao vivo.",
    number: "3",
    title: "Realização"
  },
  {
    description: "A organização valida a entrega prevista e os próximos passos descritos na proposta.",
    number: "4",
    title: "Encerramento"
  }
];

const themes = [
  "Nova Lei de Licitações (14.133/21)",
  "LGPD e proteção de dados",
  "Gestão e fiscalização de contratos",
  "Compliance e integridade",
  "Pregão eletrônico",
  "Governança e gestão de riscos",
  "Planejamento orçamentário",
  "Prevenção à fraude e corrupção"
];

const checklistItems = ["Dados usados para preparar o atendimento", "Escopo sujeito a validação", "Retorno pelos canais informados"] as const;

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

function SectionEyebrow({ children, tone = "accent" }: { children: string; tone?: "accent" | "brand" }) {
  return (
    <Badge
      tone={tone === "accent" ? "accent" : "neutral"}
      className={cn(
        "px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em]",
        tone === "brand" && "border-transparent bg-tk-brand text-tk-surface"
      )}
    >
      {children}
    </Badge>
  );
}

export function InCompanyPage() {
  const { createLead } = useAppStore();
  const { openQuote } = useQuoteModal();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset
  } = useForm<InCompanyFormValues>({
    defaultValues,
    resolver: zodResolver(inCompanySchema) as Resolver<InCompanyFormValues>
  });

  const clearFeedback = () => {
    setSubmitError(null);
    setSubmitSuccess(null);
  };

  const submit = handleSubmit(async (values) => {
    clearFeedback();

    try {
      await createLead({
        courseInterest: "Treinamento In-Company",
        email: values.email,
        message:
          [
            values.trainingObjective.trim() ? `Objetivo do treinamento: ${values.trainingObjective.trim()}.` : "",
            values.trainingTheme.trim() ? `Tema a ser abordado: ${values.trainingTheme.trim()}.` : "",
            values.mainChallenges.trim() ? `Desafios principais: ${values.mainChallenges.trim()}.` : "",
            values.message.trim(),
            !values.message.trim() &&
            !values.trainingObjective.trim() &&
            !values.trainingTheme.trim() &&
            !values.mainChallenges.trim()
              ? `Empresa: ${values.company}. Telefone/WhatsApp: ${values.phone}. Tamanho da equipe: ${values.groupSize} pessoa(s). Área de interesse: ${values.modality}.`
              : ""
          ]
            .filter(Boolean)
            .join(" ") ||
          `Empresa: ${values.company}. Telefone/WhatsApp: ${values.phone}. Tamanho da equipe: ${values.groupSize} pessoa(s). Área de interesse: ${values.modality}.`,
        name: values.name,
        organization: values.company,
        origin: "Site",
        phone: values.phone,
        preferredModality: "In company",
        teamSize: Number(values.groupSize),
        trainingTheme: values.modality,
        type: "InCompany"
      });

      reset(defaultValues);
      toast.success("Proposta registrada para atendimento consultivo.");
      setSubmitSuccess("Recebemos os seus dados. A equipe usará os canais informados para continuar o atendimento.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Não foi possível enviar a proposta.";
      setSubmitError(message);
      toast.error(message);
    }
  });

  return (
    <div className="bg-white text-tk-ink">
      <section className="border-b border-outline-variant bg-[image:var(--tk-gradient-soft)]">
        <div className="mx-auto w-[min(var(--tk-container),calc(100%-24px))] py-14 md:w-[min(var(--tk-container),calc(100%-40px))] md:py-16">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14">
            <div>
              <SectionEyebrow>Treinamento in-company · Para organizações</SectionEyebrow>
              <h1 className="mt-5 max-w-[11ch] font-tk-display text-[2.85rem] font-bold leading-[0.98] tracking-[var(--tk-tracking-display)] text-tk-ink md:text-[3.75rem]">
                Capacite sua equipe nos desafios da organização
              </h1>
              <p className="mt-5 max-w-[48ch] font-tk-serif text-[1.22rem] font-normal leading-[1.45] text-tk-ink-muted">
                Conte o tema, o perfil dos participantes e o objetivo. A proposta apresenta conteúdo, carga horária,
                modalidade e condições.
              </p>

              <div className="mt-8 flex flex-col flex-wrap gap-3 sm:flex-row">
                <Button
                  type="button"
                  size="lg"
                  className="min-w-[220px]"
                  onClick={() => {
                    document.getElementById("formulario-in-company")?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  Solicitar proposta
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button asChild variant="outline" size="lg" className="min-w-[220px]">
                  <a href="#temas-in-company">Ver temas disponíveis</a>
                </Button>
                <Button type="button" variant="secondary" size="lg" className="min-w-[220px]" onClick={() => openQuote()}>
                  Solicitar orçamento
                </Button>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {["Conteúdo definido em proposta", "Presencial ou online ao vivo", "Calendário alinhado com a equipe"].map((item) => (
                  <div
                    key={item}
                    className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-white px-4 py-2 text-sm font-medium text-tk-ink-muted"
                  >
                    <span className="h-2 w-2 rounded-full bg-tk-success" aria-hidden />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <Card variant="elevated" className="border-outline-variant bg-tk-surface">
              <CardContent className="p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-rh-gray">Por que in-company</p>
                <div className="mt-5 space-y-5">
                  {heroPoints.map((item, index) => {
                    const Icon = item.icon;

                    return (
                      <div key={item.title} className={cn(index < heroPoints.length - 1 && "border-b border-tk-line pb-5")}>
                        <div className="flex items-start gap-4">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-tk-icon bg-tk-accent-soft text-tk-brand">
                            <Icon className="h-5 w-5" />
                          </div>
                          <div>
                            <h2 className="font-tk-display text-base font-semibold tracking-[var(--tk-tracking-display)] text-tk-ink">{item.title}</h2>
                            <p className="mt-1 text-sm leading-6 text-tk-ink-muted">{item.description}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto w-[min(var(--tk-container),calc(100%-24px))] md:w-[min(var(--tk-container),calc(100%-40px))]">
          <div className="max-w-[620px]">
            <SectionEyebrow>Feito para a sua operação</SectionEyebrow>
            <h2 className="mt-5 max-w-[13ch] font-tk-display text-[2.4rem] font-bold leading-[1.06] tracking-[var(--tk-tracking-display)] text-tk-ink md:text-[3rem]">
              Conteúdo definido com a sua organização
            </h2>
            <p className="mt-4 max-w-[40ch] font-tk-serif text-[1.16rem] font-normal leading-[1.45] text-tk-ink-muted">
              O planejamento considera o objetivo da capacitação, as exigências aplicáveis e a rotina da equipe.
              O escopo e as condições são apresentados para validação antes da contratação.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {benefits.map((item) => {
              const Icon = item.icon;

              return (
                <Card
                  key={item.title}
                  variant="elevated"
                  className="border-outline-variant bg-tk-surface"
                >
                  <CardContent className="space-y-4 p-8">
                    <div className="flex h-12 w-12 items-center justify-center rounded-tk-field-lg bg-tk-accent-soft text-tk-brand">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-tk-display text-[1.55rem] font-bold leading-[1.18] tracking-[var(--tk-tracking-display)] text-tk-ink">
                      {item.title}
                    </h3>
                    <p className="text-[15px] leading-7 text-tk-ink-muted">{item.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="mx-auto w-[min(var(--tk-container),calc(100%-24px))] md:w-[min(var(--tk-container),calc(100%-40px))]">
          <h2 className="font-tk-display text-[2rem] font-bold leading-[1.08] tracking-[var(--tk-tracking-display)] text-tk-ink">
            Como montamos o seu programa
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-2 xl:grid-cols-4">
            {steps.map((item) => (
              <div key={item.number} className="pt-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-tk-brand font-tk-display text-lg font-bold text-white">
                  {item.number}
                </div>
                <h3 className="mt-4 font-tk-display text-[1.38rem] font-bold tracking-[var(--tk-tracking-display)] text-tk-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-tk-ink-muted">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="temas-in-company" className="border-y border-rh-paper-line bg-rh-paper-a py-20">
        <div className="mx-auto grid w-[min(var(--tk-container),calc(100%-24px))] gap-14 md:w-[min(var(--tk-container),calc(100%-40px))] lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <SectionEyebrow tone="brand">Temas disponíveis</SectionEyebrow>
            <h2 className="mt-5 max-w-[12ch] font-tk-display text-[2.4rem] font-bold leading-[1.06] tracking-[var(--tk-tracking-display)] text-tk-ink md:text-[3rem]">
              Temas que podem compor o programa da sua organização
            </h2>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {themes.map((theme) => (
                <div
                  key={theme}
                  className="flex items-center gap-3 rounded-tk-glass border border-outline-variant bg-white px-4 py-3 text-[15px] text-tk-ink"
                >
                  <span className="h-2 w-2 rounded-full bg-tk-brand" aria-hidden />
                  <span>{theme}</span>
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm text-tk-ink-muted">
              Não encontrou o seu tema?{" "}
              <Link to="/falar-com-especialista" className="font-semibold text-tk-brand">
                Fale com um especialista →
              </Link>
            </p>
          </div>

          <Card variant="elevated" className="border-outline-variant bg-tk-surface">
            <CardContent className="flex h-full flex-col justify-between p-8">
              <h3 className="font-tk-display text-[2rem] font-bold leading-[1.06] tracking-[var(--tk-tracking-display)] text-tk-ink">
                Precisa de outro recorte?
              </h3>
              <p className="mt-5 text-sm leading-7 text-tk-ink-muted">
                Descreva o tema, o público e o objetivo. A equipe avalia a demanda antes de formalizar escopo, materiais e calendário.
              </p>
              <Button asChild className="mt-8 w-fit">
                <Link to="/falar-com-especialista">Falar com a equipe</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="pb-20">
        <div className="mx-auto w-[min(var(--tk-container),calc(100%-24px))] md:w-[min(var(--tk-container),calc(100%-40px))]">
          <Card
            id="formulario-in-company"
            variant="elevated"
            className="overflow-hidden border-outline-variant bg-tk-surface"
            data-testid="ui-incompany-form"
          >
            <CardContent className="grid p-0 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="bg-tk-brand p-8 text-white md:p-10">
                <h2 className="max-w-[10ch] font-tk-display text-[2.25rem] font-bold leading-[1.08] tracking-[var(--tk-tracking-display)] text-white">
                  Solicite uma proposta para sua equipe
                </h2>
                <p className="mt-4 max-w-[26ch] font-tk-serif text-[1.08rem] font-normal leading-[1.55] text-white/86">
                  Informe o tema, o público e o objetivo do treinamento para orientar o atendimento.
                </p>
                <div className="mt-8 space-y-4">
                  {checklistItems.map((item) => (
                    <div key={item} className="flex items-center gap-3 text-sm">
                      <div className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-white/15">
                        <Check className="h-4 w-4" />
                      </div>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-8 md:p-10">
                {submitError ? (
                  <div role="alert" className="mb-6 rounded-lg border border-tk-error/25 bg-tk-error/10 px-4 py-3 text-sm text-tk-error">
                    {submitError}
                  </div>
                ) : null}

                {submitSuccess ? (
                  <div aria-live="polite" className="rounded-lg border border-tk-success/25 bg-tk-success/10 px-4 py-3 text-sm text-tk-success">
                    {submitSuccess}
                  </div>
                ) : null}

                {submitSuccess ? null : (
                  <form noValidate className="grid gap-5" onSubmit={submit}>
                    <div className="grid gap-5 md:grid-cols-2">
                      <FormField error={errors.name?.message} label="Nome completo" required>
                        {({ ariaDescribedBy, ariaInvalid, fieldId }) => (
                          <Input
                            id={fieldId}
                            autoComplete="name"
                            placeholder="Seu nome"
                            aria-describedby={ariaDescribedBy}
                            aria-invalid={ariaInvalid}
                            {...register("name", { onChange: clearFeedback })}
                          />
                        )}
                      </FormField>

                      <FormField error={errors.email?.message} label="E-mail corporativo" required>
                        {({ ariaDescribedBy, ariaInvalid, fieldId }) => (
                          <Input
                            id={fieldId}
                            type="email"
                            autoComplete="email"
                            placeholder="voce@organizacao.gov.br"
                            aria-describedby={ariaDescribedBy}
                            aria-invalid={ariaInvalid}
                            {...register("email", { onChange: clearFeedback })}
                          />
                        )}
                      </FormField>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                      <FormField error={errors.company?.message} label="Organização" required>
                        {({ ariaDescribedBy, ariaInvalid, fieldId }) => (
                          <Input
                            id={fieldId}
                            autoComplete="organization"
                            placeholder="Nome da organização"
                            aria-describedby={ariaDescribedBy}
                            aria-invalid={ariaInvalid}
                            {...register("company", { onChange: clearFeedback })}
                          />
                        )}
                      </FormField>

                      <Controller
                        control={control}
                        name="phone"
                        render={({ field }) => (
                          <FormField error={errors.phone?.message} label="Telefone ou WhatsApp" required>
                            {({ ariaDescribedBy, ariaInvalid, fieldId }) => (
                              <Input
                                id={fieldId}
                                autoComplete="tel"
                                inputMode="tel"
                                placeholder="(00) 00000-0000"
                                value={field.value}
                                aria-describedby={ariaDescribedBy}
                                aria-invalid={ariaInvalid}
                                onChange={(event) => {
                                  clearFeedback();
                                  field.onChange(formatPhone(event.target.value));
                                }}
                              />
                            )}
                          </FormField>
                        )}
                      />
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                      <Controller
                        control={control}
                        name="modality"
                        render={({ field }) => (
                          <FormField error={errors.modality?.message} label="Área de interesse" required>
                            {({ ariaDescribedBy, ariaInvalid, fieldId, labelId }) => (
                              <Select
                                value={field.value}
                                onValueChange={(value) => {
                                  clearFeedback();
                                  field.onChange(value);
                                }}
                              >
                                <SelectTrigger
                                  id={fieldId}
                                  aria-describedby={ariaDescribedBy}
                                  aria-invalid={ariaInvalid}
                                  aria-labelledby={labelId}
                                >
                                  <SelectValue placeholder="Selecione uma área" />
                                </SelectTrigger>
                                <SelectContent>
                                  {interestAreaOptions.map((option) => (
                                    <SelectItem key={option} value={option}>
                                      {option}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          </FormField>
                        )}
                      />

                      <FormField error={errors.groupSize?.message} label="Número estimado de participantes" required>
                        {({ ariaDescribedBy, ariaInvalid, fieldId }) => (
                          <Input
                            id={fieldId}
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={10000}
                            placeholder="Ex.: 24"
                            aria-describedby={ariaDescribedBy}
                            aria-invalid={ariaInvalid}
                            {...register("groupSize", { onChange: clearFeedback })}
                          />
                        )}
                      </FormField>
                    </div>

                    <FormField error={errors.message?.message} label="Mensagem">
                      {({ ariaDescribedBy, ariaInvalid, fieldId }) => (
                        <Textarea
                          id={fieldId}
                          rows={5}
                          placeholder="Conte o objetivo do treinamento e o contexto da sua equipe"
                          aria-describedby={ariaDescribedBy}
                          aria-invalid={ariaInvalid}
                          {...register("message", { onChange: clearFeedback })}
                        />
                      )}
                    </FormField>

                    <FormField label="Objetivo do treinamento">
                      {({ ariaDescribedBy, ariaInvalid, fieldId }) => (
                        <Textarea
                          id={fieldId}
                          rows={3}
                          placeholder="Ex.: atualizar a equipe para nova legislação."
                          aria-describedby={ariaDescribedBy}
                          aria-invalid={ariaInvalid}
                          {...register("trainingObjective", { onChange: clearFeedback })}
                        />
                      )}
                    </FormField>

                    <FormField label="Tema a ser abordado">
                      {({ ariaDescribedBy, ariaInvalid, fieldId }) => (
                        <Textarea
                          id={fieldId}
                          rows={3}
                          placeholder="Ex.: eSocial e departamento pessoal."
                          aria-describedby={ariaDescribedBy}
                          aria-invalid={ariaInvalid}
                          {...register("trainingTheme", { onChange: clearFeedback })}
                        />
                      )}
                    </FormField>

                    <FormField label="Desafios principais">
                      {({ ariaDescribedBy, ariaInvalid, fieldId }) => (
                        <Textarea
                          id={fieldId}
                          rows={3}
                          placeholder="Ex.: reduzir retrabalho e padronizar execução."
                          aria-describedby={ariaDescribedBy}
                          aria-invalid={ariaInvalid}
                          {...register("mainChallenges", { onChange: clearFeedback })}
                        />
                      )}
                    </FormField>

                    <Button
                      type="submit"
                      size="lg"
                      loading={isSubmitting}
                      className="w-full"
                      aria-label={isSubmitting ? "Enviando..." : "Solicitar proposta: enviar formulário"}
                    >
                      <Send className="h-4 w-4" />
                      {isSubmitting ? "Enviando..." : "Solicitar proposta"}
                    </Button>

                    <p className="text-caption text-tk-ink-muted">
                      Ao enviar, você concorda em ser contatado pela equipe da RH Cursos.
                    </p>
                  </form>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

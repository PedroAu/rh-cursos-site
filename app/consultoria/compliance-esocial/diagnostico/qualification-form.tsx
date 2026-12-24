"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, LoaderCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { trackEvent } from "@/lib/analytics";
import { invokeFunction } from "@/lib/supabase/functions-client";

import { BASE_PATH, type Audience } from "./content";
import {
  contactSchema,
  divergenceOptions,
  employeeRanges,
  leadSchemaFor,
  organizationTypes,
  payrollOptions,
  toLeadPayload,
} from "./lead";

const SEND_ERROR = "Não foi possível receber suas informações. Tente novamente; os campos foram preservados.";
const RATE_ERROR = "Muitas tentativas. Aguarde alguns minutos e tente novamente.";

export function QualificationForm({ audience }: { audience: Audience }) {
  const business = audience.segment === "empresas";
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(1);
  const [ready, setReady] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [trap, setTrap] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [sendError, setSendError] = useState("");
  useEffect(() => setReady(true), []);

  // Quem usa teclado ou leitor de tela é levado ao título quando o conteúdo do formulário troca.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    headingRef.current?.focus();
  }, [step, status]);

  function goTo(next: number) {
    moveFocus.current = true;
    setStep(next);
  }

  const set = (name: string, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setSendError("");
  };

  function validate(schema: typeof contactSchema | ReturnType<typeof leadSchemaFor>) {
    const data = Object.fromEntries(Object.keys(schema.shape).map((key) => [key, values[key] ?? ""]));
    const result = schema.safeParse(data);
    if (result.success) return true;
    const next: Record<string, string> = {};
    for (const issue of result.error.issues) next[String(issue.path[0])] ??= issue.message;
    setErrors(next);
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
    return false;
  }

  function advance() {
    if (validate(contactSchema)) goTo(2);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    // No primeiro passo, o botão e o Enter avançam em vez de enviar o contato incompleto.
    if (step === 1) return advance();
    if (status === "sending" || !validate(leadSchemaFor(audience.segment))) return;
    if (trap) return setSendError("Não foi possível validar a solicitação. Recarregue a página e tente novamente.");

    setStatus("sending");
    setSendError("");
    try {
      const response = await invokeFunction("leads", {
        body: toLeadPayload(audience, values, window.location.search),
      });
      if (!response.ok) {
        setSendError(response.status === 429 ? RATE_ERROR : SEND_ERROR);
        setStatus("idle");
        return;
      }
      trackEvent("generate_lead", { origin: `lp_raio_x_${audience.segment}` });
      moveFocus.current = true;
      setStatus("sent");
    } catch {
      setSendError(SEND_ERROR);
      setStatus("idle");
    }
  }

  const describe = (name: string) => (errors[name] ? `${name}-error` : undefined);
  const errorText = (name: string) =>
    errors[name] ? <span className="field-error" id={`${name}-error`}>{errors[name]}</span> : null;

  function field(name: string, label: string, type = "text", autoComplete = "off") {
    return (
      <div className="field">
        <label htmlFor={name}>{label} <span aria-hidden="true">*</span></label>
        <input
          id={name}
          name={name}
          aria-label={label}
          aria-required="true"
          type={type}
          autoComplete={autoComplete}
          maxLength={name === "email" ? 254 : name === "name" ? 100 : name === "phone" ? 25 : 150}
          value={values[name] ?? ""}
          onChange={(event) => set(name, event.target.value)}
          aria-invalid={Boolean(errors[name])}
          aria-describedby={describe(name)}
        />
        {errorText(name)}
      </div>
    );
  }

  function select(name: string, label: string, options: readonly string[]) {
    return (
      <div className="field">
        <label htmlFor={name}>{label} <span aria-hidden="true">*</span></label>
        <select
          id={name}
          name={name}
          aria-label={label}
          aria-required="true"
          className="form-select"
          value={values[name] ?? ""}
          onChange={(event) => set(name, event.target.value)}
          aria-invalid={Boolean(errors[name])}
          aria-describedby={describe(name)}
        >
          <option value="" disabled>Selecione uma opção</option>
          {options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
        {errorText(name)}
      </div>
    );
  }

  if (status === "sent") {
    return (
      <div className="form-success" role="status">
        <CheckCircle2 size={42} />
        <h3 ref={headingRef} tabIndex={-1}>Recebemos suas informações.</h3>
        <p>Nossa equipe verificará a compatibilidade do caso com o escopo do Raio-X e entrará em contato para orientar os próximos passos.</p>
        <span>Solicitação recebida, sem compromisso de contratação.</span>
      </div>
    );
  }

  return (
    <form ref={formRef} className="qualification-form" noValidate onSubmit={submit} aria-label="Avaliação de enquadramento">
      <div className="form-progress"><span>AVALIAÇÃO DE ENQUADRAMENTO</span><span>Etapa {step} de 2</span></div>
      <div className="progress-track"><span style={{ width: step === 1 ? "50%" : "100%" }} /></div>
      {step === 1 ? (
        <>
          <h3 ref={headingRef} tabIndex={-1}>Vamos conhecer você.</h3>
          <p>Informe seus dados profissionais para contato.</p>
          <div className="form-grid">
            {field("name", "Nome completo", "text", "name")}
            {field("email", "E-mail profissional", "email", "email")}
            {field("phone", "Telefone com DDD", "tel", "tel")}
            {field("organization", business ? "Nome da empresa" : "Nome do órgão", "text", "organization")}
            {field("role", business ? "Cargo" : "Cargo ou função")}
          </div>
          <button key="next" className="button primary form-next" type="submit" disabled={!ready}>
            Continuar para o contexto <ArrowRight size={18} />
          </button>
        </>
      ) : (
        <>
          <h3 ref={headingRef} tabIndex={-1}>Qual é o contexto?</h3>
          <p>Não inclua dados pessoais de empregados ou servidores.</p>
          <div className="form-grid">
            {business ? (
              select("employee_range", "Quantidade aproximada de empregados", employeeRanges)
            ) : (
              <>
                {field("location", "Município e UF")}
                {select("organization_type", "Tipo de órgão", organizationTypes)}
              </>
            )}
            {select("internal_payroll", business ? "Existe Departamento Pessoal interno?" : "O órgão opera a própria folha?", payrollOptions)}
            {select("identified_divergence", "Existe uma divergência identificada?", divergenceOptions)}
          </div>
          <div className="field">
            <label htmlFor="description">Breve descrição da necessidade <span aria-hidden="true">*</span></label>
            <textarea
              id="description"
              aria-label="Breve descrição da necessidade"
              aria-required="true"
              rows={4}
              maxLength={1000}
              value={values.description ?? ""}
              onChange={(event) => set("description", event.target.value)}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={describe("description")}
            />
            {errorText("description")}
            <small>Até 1.000 caracteres. Não envie documentos de folha ou informações sensíveis.</small>
          </div>
          <div className="form-actions">
            <button type="button" className="back-button" onClick={() => goTo(1)} disabled={status === "sending"}>
              <ArrowLeft size={16} />Voltar
            </button>
            <button key="send" type="submit" className="button primary" disabled={status === "sending"}>
              {status === "sending" ? (
                <><LoaderCircle className="spin" size={18} />Enviando informações</>
              ) : (
                <>Enviar informações para avaliação<ArrowRight size={18} /></>
              )}
            </button>
          </div>
        </>
      )}
      <div className="trap" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" aria-label="Website" tabIndex={-1} autoComplete="off" value={trap} onChange={(event) => setTrap(event.target.value)} />
      </div>
      {sendError ? <p className="field-error" role="alert">{sendError}</p> : null}
      <p className="form-privacy">
        <ShieldCheck size={16} />Seus dados serão utilizados para atender esta solicitação.{" "}
        <Link href={`${BASE_PATH}/privacidade`}>Aviso de privacidade</Link>.
      </p>
    </form>
  );
}

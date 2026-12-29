"use client";

import { useState } from "react";

import { calculateEffort } from "./lead";

const labels = [
  "Número de profissionais envolvidos",
  "Horas por profissional em cada ocorrência",
  "Ocorrências por mês",
  "Custo estimado por hora (R$)",
];
const currency = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function EffortCalculator() {
  const [values, setValues] = useState(["", "", "", ""]);
  const result = values.every((value) => value !== "")
    ? calculateEffort(...(values.map(Number) as [number, number, number, number]))
    : null;

  return (
    <section className="section calculator-section">
      <div className="wrap">
        <span className="kicker">ESFORÇO OPERACIONAL</span>
        <div className="split">
          <div>
            <h2>Quanto esforço sua equipe dedica a conferir a mesma divergência?</h2>
            <p>Dimensione a rotina com os seus próprios números. O cálculo não estima o resultado do diagnóstico.</p>
          </div>
          <div className="calculator">
            <div className="form-grid">
              {labels.map((label, index) => (
                <div className="field" key={label}>
                  <label htmlFor={`calc-${index}`}>{label}</label>
                  <input
                    id={`calc-${index}`}
                    aria-label={label}
                    type="number"
                    min="0"
                    max="100000"
                    step={index === 0 || index === 2 ? "1" : "0.25"}
                    placeholder="Informe um valor"
                    value={values[index]}
                    onChange={(event) => setValues((current) => current.map((item, position) => (position === index ? event.target.value : item)))}
                  />
                </div>
              ))}
            </div>
            <div className="calc-results" aria-live="polite">
              <div><span>Horas mensais</span><strong>{result ? `${result.monthlyHours.toLocaleString("pt-BR")} h` : "—"}</strong></div>
              <div><span>Custo mensal</span><strong>{result ? currency(result.monthlyCost) : "—"}</strong></div>
              <div><span>Custo anual</span><strong>{result ? currency(result.annualCost) : "—"}</strong></div>
            </div>
            <small>Estimativa baseada exclusivamente nas informações fornecidas. Não representa economia garantida ou resultado do Raio-X.</small>
          </div>
        </div>
      </div>
    </section>
  );
}

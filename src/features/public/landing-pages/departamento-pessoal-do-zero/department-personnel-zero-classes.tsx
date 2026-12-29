"use client";

import { useEffect, useRef, useState } from "react";

import {
  classWhatsappUrl,
  dpZeroClasses,
  dpZeroModes,
  formatMeetings,
  monthName,
  shortDate,
  todayInBrasilia,
  weekdayName,
  type DpZeroClassMode
} from "@/features/public/landing-pages/departamento-pessoal-do-zero/classes";
import { DP_ZERO_SLUG } from "@/features/public/landing-pages/departamento-pessoal-do-zero/content";
import { trackEvent } from "@/lib/analytics";

const INITIAL_COUNT = 3;
const ALL_CLASSES_HASH = "#todas-as-datas";
const filters = [
  { value: "todas", label: "Todas" },
  { value: "online", label: "Online" },
  { value: "presencial", label: "Presencial" }
] as const;
const focusRing = "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#3156f5]";

export function DepartmentPersonnelZeroClasses() {
  const [filter, setFilter] = useState<"todas" | DpZeroClassMode>("todas");
  const [showAll, setShowAll] = useState(false);
  // A página é estática: a data de hoje só é conhecida no navegador.
  const [today, setToday] = useState("");
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setToday(todayInBrasilia());
    const openFromHash = () => {
      if (window.location.hash !== ALL_CLASSES_HASH) return;
      setFilter("todas");
      setShowAll(true);
    };
    // Cobre também o segundo clique no link, quando o endereço não muda.
    const openFromClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest(`a[href="${ALL_CLASSES_HASH}"]`)) {
        setFilter("todas");
        setShowAll(true);
      }
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    document.addEventListener("click", openFromClick);
    return () => {
      window.removeEventListener("hashchange", openFromHash);
      document.removeEventListener("click", openFromClick);
    };
  }, []);

  const available = dpZeroClasses.filter(
    (item) => item.meetings[0] >= today && (filter === "todas" || item.mode === filter)
  );
  const visible = showAll ? available : available.slice(0, INITIAL_COUNT);

  return (
    <section id="turmas" ref={sectionRef} className="bg-[#ffd34e] py-16 text-[#111820] md:py-24">
      <div id="todas-as-datas" className="container scroll-mt-8">
        <p className="inline-flex bg-[#111820] px-3 py-2 text-xs font-black uppercase tracking-[0.12em] text-white">
          Turmas de 2027
        </p>
        <h2 className="mt-5 !font-sans text-4xl font-black leading-[0.9] tracking-[-0.055em] sm:text-6xl">
          Escolha sua data.
        </h2>
        <p className="mt-6 max-w-[52ch] text-lg font-bold leading-8">
          Uma turma por mês, à noite: online nos meses ímpares e presencial em Brasília nos meses pares. Em agosto, há também uma turma diurna de 24 horas em Brasília.
        </p>

        <div role="group" aria-label="Filtrar turmas" className="mt-8 flex flex-wrap gap-3">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
              className={`min-h-12 border-[3px] border-[#111820] px-5 font-black ${focusRing} ${
                filter === item.value ? "bg-[#111820] text-white" : "bg-[#fff7ea] text-[#111820]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="mt-4 font-bold">
          {available.length > 0
            ? `Mostrando ${visible.length} de ${available.length} turmas`
            : "Não há turmas com data aberta nesta opção."}
        </p>

        <ul className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => {
            const start = item.meetings[0];
            const mode = dpZeroModes[item.mode];
            const online = item.mode === "online";
            const details = [
              [online ? "Oficinas ao vivo" : "Aulas", formatMeetings(item.meetings)],
              ...(item.special ? [["Carga", `${item.special.hours} horas`]] : []),
              ["Horário", item.special?.schedule ?? mode.schedule],
              online ? ["Entrega do projeto", `até ${shortDate(item.endsOn, true)}`] : ["Local", "Brasília/DF"],
              ["Valor", item.special?.price ?? mode.price]
            ];

            return (
              <li key={start} className="flex flex-col border-[3px] border-[#111820] bg-[#fff7ea] p-6 shadow-[7px_7px_0_#111820]">
                <p className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <span
                    className={`px-2.5 py-1.5 font-black uppercase tracking-[0.08em] ${
                      online ? "bg-[#3156f5] text-white" : "bg-[#ff685b] text-[#111820]"
                    }`}
                  >
                    {mode.label}
                  </span>
                  <span>
                    {!item.enrollmentOpensOn || today >= item.enrollmentOpensOn
                      ? "Consulte as vagas"
                      : `Matrículas a partir de ${shortDate(item.enrollmentOpensOn)}`}
                  </span>
                </p>
                <h3 className="my-5 flex items-center gap-3.5 !font-sans text-[#111820]">
                  <span className="text-6xl font-black leading-none tracking-[-0.06em]">{start.slice(-2)}</span>{" "}
                  <span className="text-2xl font-black leading-tight tracking-[-0.025em]">
                    <span className="block first-letter:uppercase">{monthName(start)}</span>{" "}
                    <span className="block text-sm font-semibold tracking-normal text-[#314255]">
                      começa na {weekdayName(start)}
                    </span>
                  </span>
                </h3>
                <dl className="mb-6 border-t-2 border-[#111820]">
                  {details.map(([term, value]) => (
                    <div key={term} className="grid grid-cols-[7rem_1fr] gap-3 border-b border-[#111820]/20 py-2.5 leading-6">
                      <dt className="font-extrabold">{term}</dt>
                      <dd className={term === "Valor" ? "font-black" : "text-[#314255]"}>{value}</dd>
                    </div>
                  ))}
                </dl>
                <a
                  href={classWhatsappUrl(item)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("canal_contato", {
                      channel: "whatsapp",
                      course: DP_ZERO_SLUG,
                      origin: "lp_departamento_pessoal_do_zero",
                      class_mode: item.mode,
                      class_start: start
                    })
                  }
                  className={`mt-auto flex min-h-12 items-center justify-center bg-[#111820] px-4 font-black text-white hover:bg-[#3156f5] ${focusRing}`}
                >
                  Tenho interesse
                  <span className="sr-only">
                    {` na turma ${mode.label.toLowerCase()} de ${Number(start.slice(-2))} de ${monthName(start)}, pelo WhatsApp`}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>

        {available.length > INITIAL_COUNT ? (
          <button
            type="button"
            aria-expanded={showAll}
            onClick={() => {
              if (showAll) sectionRef.current?.scrollIntoView();
              setShowAll(!showAll);
            }}
            className={`mx-auto mt-10 block min-h-12 border-[3px] border-[#111820] bg-[#3156f5] px-8 font-black text-white shadow-[6px_6px_0_#111820] ${focusRing}`}
          >
            {showAll ? "Ver menos datas" : "Ver todas as datas"}
          </button>
        ) : null}
        <p className="mt-8 text-sm font-semibold">
          Horário de Brasília. As datas podem mudar se a turma não alcançar o número mínimo de alunos.
        </p>
      </div>
    </section>
  );
}

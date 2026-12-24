"use client";

import {
  ArrowRight, ArrowUpRight, Check, CheckCheck, ChevronDown, CircleHelp, Clock3, FileText, GitBranch,
  Layers3, LockKeyhole, Menu, Network, ScanLine, Search, ShieldCheck, Users, X,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { preload } from "react-dom";

import { excluded, faqsFor, included, offer, stages, type Audience } from "./content";
import { EffortCalculator } from "./effort-calculator";
import { QualificationForm } from "./qualification-form";
import { DiagnosticPanel, ReportDocument } from "./report";
import { Brand, Footer } from "./site-frame";

const painIcons = [Clock3, GitBranch, Users, CircleHelp];

const processSteps = [
  { Icon: FileText, title: "Origem", text: "O dado e a rotina que deram início à informação." },
  { Icon: Layers3, title: "Folha de pagamento", text: "O tratamento da rubrica e o processamento." },
  { Icon: Network, title: "eSocial", text: "Os registros pertinentes à amostra." },
  { Icon: Search, title: "Diagnóstico", text: "Evidências conectadas e ações priorizadas." },
];

const deliverables = [
  ["Mapa do fluxo da informação", "A conexão entre origem, folha e registros do eSocial."],
  ["Relatório técnico com evidências", "Achados documentados e pontos pendentes de validação."],
  ["Plano de ação priorizado", "Prioridades, responsáveis sugeridos e critérios de conclusão."],
  ["Reunião de devolutiva", "Leitura técnica dos achados e orientação dos próximos passos."],
] as const;

const menuItems = [
  ["Como funciona", "como-funciona"],
  ["O que você recebe", "entregaveis"],
  ["Especialista", "especialista"],
  ["Perguntas frequentes", "perguntas"],
] as const;

function Cta({ children }: { children: ReactNode }) {
  return <a className="button primary" href="#avaliacao">{children}<ArrowRight size={18} /></a>;
}

export function LandingPage({ audience: c }: { audience: Audience }) {
  const business = c.segment === "empresas";
  // Sem a pré-carga, a troca de fonte dos títulos empurra o início da página.
  preload("/fonts/raio-x/manrope.ttf", { as: "font", type: "font/ttf", crossOrigin: "anonymous" });
  const [menuOpen, setMenuOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const reportRef = useRef<HTMLDialogElement>(null);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <div className={business ? "rxd business" : "rxd"} data-ready={ready}>
      <a className="skip-link" href="#conteudo">Ir para o conteúdo</a>
      <header className="header">
        <div className="wrap header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Navegação principal">
            {menuItems.map(([label, id]) => <a key={id} href={`#${id}`}>{label}</a>)}
          </nav>
          <a className="header-cta" href="#avaliacao">{c.headerCta}<ArrowUpRight size={16} /></a>
          <button
            ref={menuButtonRef}
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
            disabled={!ready}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
        {menuOpen ? (
          <nav className="mobile-nav" aria-label="Navegação móvel">
            {[...menuItems, [c.headerCta, "avaliacao"] as const].map(([label, id]) => (
              <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{label}<ArrowRight size={16} /></a>
            ))}
          </nav>
        ) : null}
      </header>

      <main id="conteudo">
        <section className="hero">
          <div className="wrap">
            <div className="segment-line"><span><span className="dot" />{c.label}</span><span>RH CURSOS & SOLUÇÕES / RAIO-X DO ESOCIAL</span></div>
            <div className="hero-grid">
              <div className="hero-copy">
                <span className="kicker">{c.eyebrow}</span>
                <h1>
                  {business
                    ? <>O valor da folha <span>não bate</span> com o eSocial? Saiba o que sua equipe deve conferir primeiro.</>
                    : <><span>Inconsistências</span> entre a folha e o eSocial? Saiba o que seu órgão deve conferir primeiro.</>}
                </h1>
                <p>{c.intro}</p>
                <Cta>{c.cta}</Cta>
                <small className="hero-micro">{c.micro}</small>
                <div className="hero-attributes">
                  <span><Network size={16} />Diagnóstico remoto</span>
                  <span><ScanLine size={16} />Escopo técnico definido</span>
                  <span><FileText size={16} />Evidências documentadas</span>
                </div>
              </div>
              <DiagnosticPanel business={business} />
            </div>
            <div className="hero-baseline"><span>DA ORIGEM DA INFORMAÇÃO À DECISÃO FUNDAMENTADA.</span><a href="#como-funciona">Explore o diagnóstico <ArrowRight size={16} /></a></div>
          </div>
        </section>

        <section className="credibility" aria-label="Trajetória profissional">
          <div className="wrap credibility-grid">
            <div><strong>29<span>+</span></strong><p>Anos de atuação{" "}<br />profissional</p></div>
            <div><strong>19<span>+</span></strong><p>Anos como palestrante{" "}<br />e instrutora corporativa</p></div>
            <div><ShieldCheck /><p>{business ? "Legislação trabalhista" : "Capacitação de gestores"}{" "}<br />{business ? "e previdenciária" : "e servidores públicos"}</p></div>
            <div><Layers3 /><p>eSocial, folha e{" "}<br />Departamento Pessoal</p></div>
          </div>
        </section>

        <section className="section pains">
          <div className="wrap">
            <div className="section-heading">
              <span className="kicker">01 / O PONTO DE PARTIDA</span>
              <div className="split"><h2>{c.painTitle}</h2><p>{c.painIntro}</p></div>
            </div>
            <div className="pain-grid">
              {c.pains.map(([title, text], index) => {
                const Icon = painIcons[index] ?? CircleHelp;
                return (
                  <article key={title}>
                    <Icon size={25} />
                    <div><h3>{title}</h3><p>{text}</p></div>
                    <span className="item-number">0{index + 1}</span>
                  </article>
                );
              })}
            </div>
            <div className="editorial-quote"><span /><p>{c.transition}</p></div>
          </div>
        </section>

        <section className="section solution" id="como-funciona">
          <div className="wrap">
            <span className="kicker">02 / COMO FUNCIONA</span>
            <h2>{c.solutionTitle}</h2>
            <p className="section-intro">O Raio-X examina a amostra pactuada, relaciona os registros disponíveis e documenta os achados para orientar a definição das primeiras providências.</p>
            <div className="process-flow">
              {processSteps.map(({ Icon, title, text }, index) => (
                <div key={title} className={index === 3 ? "process-node highlighted" : "process-node"}>
                  <div className="process-icon"><Icon size={24} /><span>0{index + 1}</span></div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  {index < 3 ? <ArrowRight className="process-arrow" size={20} /> : null}
                </div>
              ))}
            </div>
            <div className="execution-line">
              {["Definição do caso", "Levantamento dos insumos", "Investigação e revisão técnica", "Relatório e devolutiva"].map((title, index) => (
                <span key={title}><b>0{index + 1}</b>{title}</span>
              ))}
            </div>
          </div>
        </section>

        {business ? <EffortCalculator /> : null}

        <section className="section deliverables" id="entregaveis">
          <div className="wrap split deliverable-grid">
            <div>
              <span className="kicker">03 / O QUE VOCÊ RECEBE</span>
              <h2>{c.deliverTitle}</h2>
              <div className="deliverable-list">
                {deliverables.map(([title, text], index) => (
                  <div key={title}><span>0{index + 1}</span><div><h3>{title}</h3><p>{text}</p></div></div>
                ))}
              </div>
              <button type="button" className="text-button" onClick={() => reportRef.current?.showModal()}>
                Ampliar modelo do relatório <ArrowUpRight size={18} />
              </button>
              <dialog ref={reportRef} className="report-modal" aria-labelledby="report-modal-title">
                <div className="report-modal-head">
                  <div>
                    <h3 id="report-modal-title">Modelo ilustrativo do diagnóstico</h3>
                    <p>Documento fictício. Não é um relatório de cliente nem um software comercial.</p>
                  </div>
                  <button type="button" aria-label="Fechar" onClick={() => reportRef.current?.close()}><X size={18} /></button>
                </div>
                <ReportDocument />
              </dialog>
            </div>
            <div className="report-stage">
              <ReportDocument />
              <span className="report-stage-note"><LockKeyhole size={14} />Dados inteiramente fictícios · modelo ilustrativo</span>
            </div>
          </div>
        </section>

        <section className="section example">
          <div className="wrap">
            <span className="kicker">04 / A INVESTIGAÇÃO NA PRÁTICA</span>
            <div className="example-heading"><h2>{c.exampleTitle}</h2><span className="outline-tag">EXEMPLO HIPOTÉTICO</span></div>
            <div className="case-line">
              {c.example.map((text, index) => (
                <article key={text}><span className="case-number">0{index + 1}</span><h3>{["Situação", "Investigação", "Entrega"][index]}</h3><p>{text}</p></article>
              ))}
            </div>
          </div>
        </section>

        <section className="section authority" id="especialista">
          <div className="wrap authority-grid">
            <div className="portrait-wrap">
              <img src="/images/raio-x-do-esocial/ester.webp" width={1024} height={1280} loading="lazy" alt="Retrato profissional de Ester Lima Pereira" />
              <div className="portrait-caption"><strong>Dra. Ester Lima Pereira</strong><span>ADVOGADA</span></div>
            </div>
            <div className="authority-copy">
              <span className="kicker">05 / QUEM CONDUZ A ANÁLISE</span>
              <h2>{c.authorityTitle}</h2>
              <p>Advogada com mais de 29 anos de atuação profissional e mais de 19 anos de experiência como palestrante e instrutora corporativa.</p>
              <p>Sua trajetória inclui capacitação de gestores, servidores públicos e profissionais de Departamento Pessoal em eSocial, folha de pagamento, legislação trabalhista e previdenciária.</p>
              <div className="education">
                <div><span>FORMAÇÃO</span><strong>Direito · UniCEUB</strong><p>Centro Universitário de Brasília</p></div>
                <div><span>PÓS-GRADUAÇÃO</span><strong>Prática de Direito Empresarial Avançada</strong><p>Damásio Educacional</p></div>
              </div>
              <div className="authority-note"><ShieldCheck size={22} /><p>Conhecimento jurídico e experiência em capacitação aplicados à investigação da rotina de folha.</p></div>
            </div>
          </div>
        </section>

        <section className="section offer" id="investimento">
          <div className="wrap">
            <span className="kicker">06 / ESCOPO E INVESTIMENTO</span>
            <h2>{c.offerTitle}</h2>
            <div className="offer-grid">
              <div className="price-panel">
                <span>RAIO-X DO ESOCIAL</span>
                <div className="price">{offer.investment}</div>
                <p>Por diagnóstico remoto,{" "}<br />conforme escopo pactuado.</p>
                <div className="price-divider" />
                <h3>Um caso concreto.{" "}<br />Uma análise delimitada.</h3>
                <p>Indicado para organizações que já possuem uma divergência e acesso aos registros necessários para sua investigação.</p>
                <Cta>Quero explicar o meu caso</Cta>
                <small>{business ? "A solicitação não constitui contratação." : "A solicitação não constitui contratação. A eventual aquisição dependerá do procedimento administrativo e das exigências legais aplicáveis."}</small>
              </div>
              <div className="scope-panel">
                <h3>O que está incluído</h3>
                <ul className="included-list">{included.map((item) => <li key={item}><Check size={17} />{item}</li>)}</ul>
                <h4>Não está incluído automaticamente</h4>
                <ul className="excluded-list">{excluded.map((item) => <li key={item}>— {item}</li>)}</ul>
              </div>
            </div>
          </div>
        </section>

        <section className="section method">
          <div className="wrap">
            <span className="kicker">07 / MÉTODO DRA. ESTER LIMA</span>
            <div className="split"><h2>Do diagnóstico à medição da mudança.</h2><p>O Raio-X pode ser contratado de forma independente. As etapas seguintes integram um projeto completo, com orçamento próprio.</p></div>
            <div className="method-line">
              {stages.map(([name, verb, text], index) => (
                <article className={index === 0 ? "method-stage selected" : "method-stage"} key={name}>
                  <span className="stage-index">0{index + 1}</span>
                  <span className="stage-verb">{verb}</span>
                  <h3>{name}</h3>
                  <p>{text}</p>
                  <small>{index === 0 ? "OFERTA DESTA PÁGINA" : "CONTRATAÇÃO POSTERIOR"}</small>
                </article>
              ))}
            </div>
            <p className="method-note">As quatro etapas posteriores não estão incluídas no diagnóstico.</p>
          </div>
        </section>

        <section className="section faq" id="perguntas">
          <div className="wrap faq-grid">
            <div>
              <span className="kicker">08 / PERGUNTAS FREQUENTES</span>
              <h2>Clareza antes{" "}<br />do próximo passo.</h2>
              <p>Entenda o recorte, os insumos e as condições do diagnóstico.</p>
              <a className="text-button" href="#avaliacao">Falar sobre minha necessidade <ArrowRight size={18} /></a>
            </div>
            <div className="faq-list">
              {faqsFor(c).map(([question, answer]) => (
                <details key={question} name="faq" className="faq-item">
                  <summary className="faq-trigger"><span>{question}</span><ChevronDown size={18} /></summary>
                  <p className="faq-answer">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section qualification" id="avaliacao">
          <div className="wrap form-section-grid">
            <div>
              <span className="kicker">09 / AVALIAÇÃO DE ENQUADRAMENTO</span>
              <h2>{c.formTitle}</h2>
              <p>Informe brevemente o contexto para que nossa equipe verifique a compatibilidade com o escopo do Raio-X.</p>
              <div className="form-benefits">
                <span><CheckCheck size={21} />Avaliação inicial, sem compromisso</span>
                <span><ShieldCheck size={21} />Sem documentos ou dados sensíveis</span>
                <span><Users size={21} />Análise da necessidade pela equipe</span>
              </div>
              <p className="qualification-note">O envio não constitui contratação e não determina aprovação automática do caso.</p>
            </div>
            <QualificationForm audience={c} />
          </div>
        </section>

        <section className="final-cta">
          <div className="wrap">
            <span className="kicker">DA ORIGEM À DECISÃO.</span>
            <h2>{c.finalTitle}</h2>
            <p>{c.finalIntro}</p>
            <Cta>{c.finalCta}</Cta>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Crosshair, FileSearch, FileText, Fingerprint, Menu, MessageCircle, Monitor, ScanLine, ShieldCheck, X } from "lucide-react";

import { ANALYTICS_PREFERENCES_EVENT, GA_MEASUREMENT_ID, trackEvent } from "@/lib/analytics";

const whatsapp = "https://wa.me/5561991129682?text=" + encodeURIComponent("Olá! Quero agendar meu Raio-X do eSocial e entender como funciona o diagnóstico.");
type ContactPlacement = "cabecalho" | "hero" | "como_funciona" | "duvidas" | "chamada_final" | "rodape" | "atalho_flutuante";
function trackWhatsapp(placement: ContactPlacement) {
  trackEvent("canal_contato", { channel: "whatsapp", origin: "lp_raio_x_do_esocial", placement });
}
function Booking({ placement, light = false, compact = false }: { placement: ContactPlacement; light?: boolean; compact?: boolean }) {
  return <a href={whatsapp} onClick={() => trackWhatsapp(placement)} target="_blank" rel="noopener noreferrer" className={`booking ${light ? "booking-light" : ""} ${compact ? "booking-compact" : ""}`}><MessageCircle size={18} strokeWidth={1.6} />Agendar meu Raio-X<ArrowUpRight size={17} /></a>;
}
function Label({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <div className={`section-label ${light ? "label-light" : ""}`}><span />{children}</div>;
}
const faqs = [
  ["O Raio-X é para a minha organização?", "Sim. O serviço atende equipes de RH e Departamento Pessoal de prefeituras, autarquias e empresas com DP interno que precisam identificar a origem de uma divergência no eSocial."],
  ["O atendimento é presencial ou remoto?", "O Raio-X é realizado de forma remota. A triagem, a análise dos registros e a devolutiva são organizadas com a sua equipe, sem necessidade de deslocamento."],
  ["O problema será identificado?", "Sim. A proposta do Raio-X é identificar o problema da divergência definida na triagem, rastreando a informação da origem até o eSocial. Você recebe o diagnóstico, as evidências em registros e um plano de ação."],
  ["Vocês fazem os ajustes e as retificações?", "Não. O Raio-X entrega o diagnóstico e o plano de ação. A execução dos ajustes, das retificações e dos envios fica com a equipe do cliente. Identificar a origem não é o mesmo que executar a correção."],
  ["O que preciso apresentar para o exame?", "Na triagem, alinhamos a divergência prioritária e os registros necessários à análise. Conforme o caso, podem ser solicitadas informações de cadastro, folha e eventos do eSocial relacionados ao problema."],
  ["Qual é o investimento e o prazo?", "O investimento e a programação do atendimento são alinhados diretamente pelo WhatsApp, conforme o escopo definido na triagem. Fale com a RH Cursos & Soluções para entender as condições do seu Raio-X."],
];

export default function RaioXPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  const [faqVisible, setFaqVisible] = useState(false);
  const [ctaVisible, setCtaVisible] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setCtaVisible(visible.size > 0);
    });
    root.querySelectorAll('a[href^="https://wa.me/"]:not(.floating-whatsapp)').forEach((link) => observer.observe(link));
    return () => observer.disconnect();
  }, []);
  useEffect(() => { setReady(true); }, []);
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
  useEffect(() => {
    const section = document.getElementById("duvidas");
    if (!section || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setFaqVisible(entry.isIntersecting));
    observer.observe(section);
    return () => observer.disconnect();
  }, []);
  return <div ref={rootRef} className="raiox" data-faq-visible={faqVisible} data-cta-visible={ctaVisible}><div className="site" data-ready={ready}>
    <header className="header">
      <a className="brand" href="#inicio" aria-label="RH Cursos & Soluções — início"><img className="brand-logo" src="/images/brand/logo-horizontal.png" width={781} height={186} alt="" /></a>
      <nav className="desktop-nav" aria-label="Navegação principal"><a href="#diagnostico">O diagnóstico</a><a href="#como-funciona">Como funciona</a><a href="#especialista">A especialista</a><a href="#duvidas">Dúvidas</a></nav>
      <div className="header-actions"><Booking placement="cabecalho" compact /><button ref={menuButtonRef} className="menu-button" aria-label={menuOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button></div>
      {menuOpen && <nav className="mobile-nav" aria-label="Navegação móvel">{[["O diagnóstico", "diagnostico"], ["Como funciona", "como-funciona"], ["A especialista", "especialista"], ["Dúvidas", "duvidas"]].map(([title, id]) => <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{title}<ArrowUpRight size={16} /></a>)}</nav>}
    </header>
    <main>
      <section className="hero section-wrap" id="inicio">
        <div className="hero-copy"><Label>DIAGNÓSTICO ESPECIALIZADO EM ESOCIAL</Label><h1>Seu eSocial<br />dói todo mês.<br /><span>Antes de tratar,<br />faça o Raio-X.</span></h1><p className="hero-description">Evento rejeitado. Divergência que volta. Aquele<br className="desktop-break" /> “já corrigimos isso” que nunca resolve.</p><p className="hero-sub">Pare de tratar o sintoma. Encontre a origem.</p><Booking placement="hero" /><div className="hero-meta"><span><Monitor size={14} />100% remoto</span><span><ShieldCheck size={14} />Diagnóstico com evidências</span></div></div>
        <div className="exam-panel"><div className="exam-top"><span><ScanLine size={16} />RAIO-X DO ESOCIAL</span><span className="exam-tag">ANÁLISE DA ORIGEM</span></div><div className="exam-image"><img src="/images/raio-x-do-esocial/folha.webp" width={1536} height={1024} fetchPriority="high" alt="Folha de pagamento radiografada em azul, com uma divergência destacada em dourado" /><div className="image-caption"><span className="cross-mark">+</span><span>O problema tem uma origem.<br /><strong>Vamos torná-la visível.</strong></span></div><span className="image-index">RX / 001</span></div><div className="exam-chain"><div><span className="chain-dot" />Cadastro</div><span className="chain-line" /><div className="fracture"><Crosshair size={18} />Folha<span className="fracture-caption">ORIGEM DA DIVERGÊNCIA</span></div><span className="chain-line" /><div><span className="chain-dot" />eSocial</div></div><div className="exam-bottom"><span>ILUSTRAÇÃO CONCEITUAL</span><span>DA ORIGEM AO ENVIO <ArrowRight size={12} /></span></div></div>
      </section>
      <div className="audience-strip"><span>CLAREZA PARA QUEM CUIDA DO DP</span><div><a href="/consultoria/compliance-esocial/setor-publico/">Prefeituras <span>+</span> Autarquias</a> <span>+</span> <a href="/consultoria/compliance-esocial/empresas/">Empresas com DP interno</a></div></div>
      <section className="section-wrap pain-section" id="diagnostico"><div className="section-heading"><Label>01 / A DOR QUE SE REPETE</Label><h2>Corrigir no escuro<br />não é resolver.</h2><p>É como tomar analgésico para um osso quebrado.<br />A dor passa por um momento. Mas a fratura continua lá.</p></div><div className="pain-grid">{[
        ["01", "O evento é rejeitado.", "A equipe ajusta o envio, tenta de novo e encontra outra rejeição. O ciclo recomeça."],
        ["02", "A divergência volta.", "O fechamento chega e o mesmo problema reaparece. A correção não alcançou a origem."],
        ["03", "“Já corrigimos isso.”", "Cadastro, folha e eSocial contam histórias diferentes. E ninguém sabe onde elas se desencontraram."],
      ].map(([num, title, text]) => <article className="pain-card" key={num}><span className="card-number">{num}<span> / SINTOMA</span></span><h3>{title}</h3><p>{text}</p></article>)}</div><div className="pain-note"><Crosshair size={20} /><p>Você não precisa de mais uma tentativa. <strong>Precisa enxergar o problema.</strong></p></div></section>
      <section className="origin-section"><div className="section-wrap origin-inner"><div><Label light>02 / O QUE O RAIO-X ENXERGA</Label><h2>A causa raramente<br />começa no eSocial.<br /><span>Ela vem antes.</span></h2><p>O eSocial recebe a informação. Mas a divergência pode nascer no cadastro ou na folha — muito antes do envio.</p><p>O Raio-X percorre esse caminho para mostrar <strong>onde a informação deixou de fazer sentido.</strong></p></div><div className="origin-path">{[{ Icon: Fingerprint, name: "Cadastro", text: "A informação na origem", tag: "01" }, { Icon: FileText, name: "Folha", text: "O dado que é processado", tag: "02" }, { Icon: ScanLine, name: "eSocial", text: "O reflexo no envio", tag: "03" }].map(({ Icon, name, text, tag }) => <div className="path-item" key={name}><span className="path-icon"><Icon size={25} strokeWidth={1.4} /></span><div><h3>{name}</h3><p>{text}</p></div><span className="path-number">{tag}</span></div>)}<div className="path-result"><Crosshair size={18} />Da divergência à causa. Sem adivinhação.</div></div></div></section>
      <section className="section-wrap process-section" id="como-funciona"><div className="section-heading"><Label>03 / COMO É FEITO O EXAME</Label><h2>Três etapas. Um caminho<br />para a clareza.</h2><p>Uma análise técnica, com revisão e devolutiva.<br />Tudo remoto, junto da sua equipe.</p></div><div className="process-grid">{[{ Icon: MessageCircle, num: "01", title: "Triagem", tag: "ENTENDER A DOR", text: "Abrimos a consulta, entendemos o cenário e definimos a divergência prioritária que será investigada." }, { Icon: ScanLine, num: "02", title: "Imagem", tag: "RASTREAR A ORIGEM", text: "Analisamos e revisamos os registros, acompanhando a informação do cadastro à folha e ao eSocial." }, { Icon: FileSearch, num: "03", title: "Laudo", tag: "DAR DIREÇÃO", text: "Apresentamos o diagnóstico na devolutiva, com relatório, evidências e um plano de ação para sua equipe." }].map(({ Icon, num, title, tag, text }) => <article className="process-card" key={num}><div className="process-top"><Icon size={29} strokeWidth={1.3} /><span>{num}</span></div><h3>{title}</h3><span className="process-tag">{tag}</span><p>{text}</p></article>)}</div><div className="section-cta"><Booking placement="como_funciona" /><span>O primeiro passo é entender a sua divergência.</span></div></section>
      <section className="report-section"><div className="section-wrap report-inner"><div className="report-paper"><div className="paper-top"><span>RH CURSOS & SOLUÇÕES</span><ScanLine size={22} /></div><div className="paper-label">RELATÓRIO DE DIAGNÓSTICO</div><h3>Raio-X do eSocial</h3><div className="paper-rule" />{[["01", "Origem identificada", "Onde a divergência começa."], ["02", "Evidências em registros", "O caminho que comprova o diagnóstico."], ["03", "Plano de ação", "A direção para executar os ajustes."]].map(([num, title, text]) => <div className="paper-item" key={num}><span>{num}</span><div><strong>{title}</strong><p>{text}</p></div><Check size={17} /></div>)}<div className="paper-footer"><ShieldCheck size={17} />CLAREZA ANTES DA CORREÇÃO</div><div className="paper-stamp">DIAGNÓSTICO<br /><strong>COM EVIDÊNCIAS</strong></div></div><div className="report-copy"><Label>04 / O LAUDO QUE VOCÊ RECEBE</Label><h2>Não é um palpite.<br />É um diagnóstico<br /><span>com direção.</span></h2><p>Você sai do “onde será que está o erro?” com um relatório que responde ao que realmente importa.</p><ul><li><Check /><div><strong>Onde está o problema</strong><p>A origem da divergência, identificada com clareza.</p></div></li><li><Check /><div><strong>A prova em registro</strong><p>Evidências que sustentam a análise, não suposições.</p></div></li><li><Check /><div><strong>O que fazer a partir daqui</strong><p>Um plano de ação para orientar a sua equipe.</p></div></li></ul><div className="guarantee"><ShieldCheck size={22} /><p><strong>O problema será identificado.</strong><br />Esse é o compromisso do Raio-X.</p></div></div></div></section>
      <section className="section-wrap specialist-section" id="especialista"><div className="specialist-photo"><div className="portrait-frame"><img src="/images/raio-x-do-esocial/ester.webp" width={1024} height={1280} loading="lazy" alt="Retrato profissional de Ester Lima Pereira" /><div className="portrait-cross top-cross" aria-hidden="true">+</div><div className="portrait-cross bottom-cross" aria-hidden="true">+</div></div></div><div className="specialist-copy"><Label>05 / QUEM ASSINA O LAUDO</Label><h2>O exame precisa<br />de quem sabe ler.</h2><h3>Ester Lima Pereira</h3><span className="specialist-title">ADVOGADA · CONSULTORA TRABALHISTA E PREVIDENCIÁRIA</span><p>Ester Lima Pereira é advogada, consultora trabalhista e previdenciária, com mais de 29 anos de atuação profissional e mais de 19 anos como palestrante e instrutora corporativa.</p><p>Especialista em Direito do Trabalho e Previdenciário e em Direito Empresarial, atua com eSocial, auditoria de folha de pagamento, compliance trabalhista e rotinas de Departamento Pessoal.</p><p>Diretora da RH Cursos e Soluções, capacita gestores, servidores públicos e profissionais de RH/DP, unindo profundidade técnica a uma linguagem clara e aplicada à rotina de órgãos públicos e empresas privadas.</p><div className="specialist-credentials"><div><strong>29+</strong><span>anos de atuação</span></div><div><strong>19+</strong><span>anos como instrutora</span></div></div><div className="specialist-brand"><img className="brand-logo" src="/images/brand/logo-horizontal.png" width={781} height={186} alt="RH Cursos & Soluções" /></div></div></section>
      <section className="scope-section"><div className="section-wrap scope-inner"><div><Label>06 / LIMITES CLAROS, DESDE O INÍCIO</Label><h2>Primeiro o diagnóstico.<br />Depois, o tratamento.</h2><p>O Raio-X mostra onde está a fratura e o caminho para agir.<br />A execução fica com quem conhece a operação: sua equipe.</p></div><div className="scope-cards"><div><ScanLine size={23} /><h3>O Raio-X entrega</h3><p>Diagnóstico, evidências<br />e plano de ação.</p></div><div><Check size={23} /><h3>Sua equipe executa</h3><p>Ajustes, retificações<br />e novos envios.</p></div></div></div></section>
      <section className="section-wrap faq-section" id="duvidas"><div><Label>07 / ANTES DA CONSULTA</Label><h2>Ainda tem<br />alguma dúvida?</h2><p>Clareza também começa<br />antes de contratar.</p><a className="text-link" href={whatsapp} onClick={() => trackWhatsapp("duvidas")} target="_blank" rel="noopener noreferrer">Vamos conversar <ArrowUpRight size={17} /></a></div><div className="faq-list">{faqs.map(([question, answer], index) => <details key={question} className="faq-item"><summary><span className="faq-num">0{index + 1}</span><span>{question}</span><ChevronDown size={19} /></summary><p>{answer}</p></details>)}</div></section>
      <section className="final-section"><div className="section-wrap final-inner"><Label light>CHEGA DE TRATAR NO ESCURO</Label><h2>O próximo fechamento <br />não precisa trazer <br /><span>a mesma dúvida.</span></h2><p>Antes de mais uma correção, enxergue a origem.<br />Agende seu Raio-X do eSocial.</p><Booking placement="chamada_final" light /><div className="final-meta"><Monitor size={15} />Atendimento remoto<span>·</span><span>RH/DP público e privado</span></div><div className="final-watermark" aria-hidden="true"><ScanLine /></div></div></section>
    </main>
    <footer className="footer section-wrap"><a className="brand" href="#inicio" aria-label="RH Cursos & Soluções — voltar ao início"><img className="brand-logo" src="/images/brand/logo-horizontal.png" width={781} height={186} alt="" /></a><p>Clareza para decidir. Direção para agir.</p><div><a href={whatsapp} onClick={() => trackWhatsapp("rodape")} target="_blank" rel="noopener noreferrer">(61) 99112-9682 <ArrowUpRight size={13} /></a><span>© {new Date().getFullYear()} RH Cursos & Soluções</span>{GA_MEASUREMENT_ID && <button type="button" className="footer-preferences" onClick={(event) => { event.currentTarget.focus(); window.dispatchEvent(new Event(ANALYTICS_PREFERENCES_EVENT)); }}>Preferências de métricas</button>}</div></footer>
    <a className="floating-whatsapp" href={whatsapp} onClick={() => trackWhatsapp("atalho_flutuante")} target="_blank" rel="noopener noreferrer" aria-label="Conversar pelo WhatsApp"><MessageCircle size={25} strokeWidth={1.7} /></a>
  </div></div>;
}

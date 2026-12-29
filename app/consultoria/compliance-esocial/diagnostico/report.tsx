import { AlertCircle, ArrowRight, Database, FileCheck2, Fingerprint, ListChecks } from "lucide-react";

const flow = [
  { Icon: Database, name: "Origem", description: "Informação inicial" },
  { Icon: FileCheck2, name: "Folha", description: "Rubrica e processamento" },
  { Icon: ListChecks, name: "eSocial", description: "Registros pertinentes" },
];

export function DiagnosticPanel({ business }: { business: boolean }) {
  return (
    <div className="diagnostic-panel">
      <div className="panel-top"><span className="tiny-label">RAIO-X DO ESOCIAL</span><span className="panel-mark">RAIO-X / 01</span></div>
      <div className="panel-heading">
        <div><span className="kicker">INTELIGÊNCIA DOCUMENTADA</span><h2>O caminho da informação.</h2></div>
        <Fingerprint size={30} />
      </div>
      <div className="panel-flow">
        {flow.map(({ Icon, name, description }, index) => (
          <div className="panel-node" key={name}>
            <Icon size={22} />
            <strong>{name}</strong>
            <small>{description}</small>
            {index < 2 ? <ArrowRight className="node-arrow" size={16} /> : null}
          </div>
        ))}
      </div>
      <div className="divergence">
        <AlertCircle size={19} />
        <div>
          <strong>Ponto de divergência identificado</strong>
          <span>{business ? "Tratamento da rubrica × registro do evento" : "Origem da rubrica × processamento da folha"}</span>
        </div>
        <span className="evidence-code">EV-02</span>
      </div>
      <div className="evidence-row"><span>EVIDÊNCIAS RELACIONADAS</span><span>EV-01 → EV-02 → EV-03</span></div>
      <div className="mini-plan">
        <div><span className="tiny-label">PLANO DE AÇÃO</span><strong>Da análise à próxima decisão.</strong></div>
        <span className="status-tag">Prioridades sugeridas</span>
        <p><span>01</span> Validar o critério aplicado à rubrica</p>
        <p><span>02</span> Definir a primeira providência com a equipe</p>
      </div>
      <div className="panel-bottom"><span className="dot" />Escopo definido. Evidências conectadas.</div>
      <p className="illustrative">Representação ilustrativa do diagnóstico. Dados fictícios.</p>
    </div>
  );
}

const columns = ["Achado / evidência", "Prioridade sugerida", "Responsável sugerido", "Prazo proposto", "Critério de conclusão"];

export function ReportDocument() {
  return (
    <div className="report-document">
      <div className="report-brand"><span>RH CURSOS{" "}<br /><strong>& SOLUÇÕES</strong></span><span>MODELO ILUSTRATIVO</span></div>
      <div className="report-title">
        <span>DIAGNÓSTICO TÉCNICO · CASO FICTÍCIO 001</span>
        <h3>Raio-X do eSocial</h3>
        <p>Da origem da informação à decisão fundamentada.</p>
      </div>
      <h4>01 / Resumo executivo</h4>
      <p>Investigação de uma divergência prioritária na amostra pactuada. Os achados abaixo não representam um caso real.</p>
      <div className="document-flow">Origem <ArrowRight size={16} /> Folha <ArrowRight size={16} /> eSocial</div>
      <h4>02 / Quadro de achados</h4>
      <div className="finding">
        <span>ACH-01</span>
        <strong>Critério da rubrica requer validação</strong>
        <p>Evidência EV-02: diferença ilustrativa entre o registro de origem e o relatório de folha.</p>
      </div>
      <h4>03 / Plano de ação priorizado</h4>
      <div className="table-scroll" tabIndex={0} role="group" aria-label="Plano de ação do exemplo">
        <table>
          <thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
          <tbody><tr><td>ACH-01 / EV-02</td><td>Primeira análise</td><td>Equipe de folha</td><td>A pactuar</td><td>Critério validado e documentado</td></tr></tbody>
        </table>
      </div>
      <p className="document-note">Pendente de validação: confirmar o critério com o responsável pela rotina. Responsáveis e prazos são propostas, não compromissos assumidos.</p>
      <div className="report-footer">RH Cursos & Soluções <span>01 / 01</span></div>
    </div>
  );
}

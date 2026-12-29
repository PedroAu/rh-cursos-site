import type { Metadata } from "next";
import Link from "next/link";

import { BASE_PATH, CONSULTANCY_NAME, offer, RAIO_X_PATH } from "../diagnostico/content";
import { Brand, Footer } from "../diagnostico/site-frame";
import "../diagnostico/diagnostico.css";

export const metadata: Metadata = {
  title: `Termos de uso | ${CONSULTANCY_NAME}`,
  description: `Condições de uso das páginas e limites das ofertas de ${CONSULTANCY_NAME}.`,
  alternates: { canonical: `${BASE_PATH}/termos` },
};

export default function TermosPage() {
  return (
    <div className="rxd">
      <main>
        <article className="legal">
          <Link href={RAIO_X_PATH} aria-label="Voltar ao Raio-X do eSocial"><Brand /></Link>
          <h1>Termos de uso</h1>
          <p>As páginas apresentam informações comerciais sobre a consultoria {CONSULTANCY_NAME}, da RH Cursos &amp; Soluções. O Raio-X do eSocial é o diagnóstico de entrada do Método Dra. Ester Lima.</p>
          <h2>Informação e avaliação inicial</h2>
          <p>O conteúdo e os exemplos não constituem parecer jurídico ou diagnóstico de um caso concreto. O envio do formulário não constitui contratação nem aprovação automática do enquadramento. Para órgãos públicos, a eventual aquisição depende do procedimento administrativo e das exigências legais aplicáveis.</p>
          <h2>Escopo da oferta</h2>
          <p>O diagnóstico é remoto, e o investimento é informado após o contato. O escopo pactuado abrange: uma divergência prioritária, um declarante, uma competência encerrada, uma rotina de conferência, até duas rubricas e até três situações no total. Inclui abertura, análise e revisão técnica, devolutiva, relatório, mapa do fluxo, achados vinculados a evidências e plano de ação priorizado.</p>
          <h2>Limitações</h2>
          <p>Não estão incluídos automaticamente auditoria integral da folha, revisão de todas as competências, correção ou transmissão de eventos, operação dos sistemas do cliente e implantação integral de procedimentos. Não há garantia de eliminação de passivos, recuperação financeira ou ausência de multas e autuações. As etapas posteriores do método têm orçamento próprio.</p>
          <h2>Exemplos e simulador</h2>
          <p>Os documentos, identificadores e casos apresentados são fictícios e ilustrativos. O simulador usa somente os valores informados e não representa economia garantida ou resultado do Raio-X.</p>
          <h2>Uso responsável</h2>
          <p>Não envie dados pessoais de empregados ou servidores, informações sensíveis ou documentos de folha no formulário comercial. As condições de contratação e de acesso aos insumos serão combinadas posteriormente.</p>
          <h2>Contato</h2>
          <p><a href={`mailto:${offer.email}`}>{offer.email}</a></p>
          <Link href={RAIO_X_PATH}>Voltar à página do diagnóstico</Link>
        </article>
      </main>
      <Footer />
    </div>
  );
}

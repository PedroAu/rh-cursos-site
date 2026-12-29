import type { Metadata } from "next";
import Link from "next/link";

import { company } from "@/lib/company";

import { BASE_PATH, CONSULTANCY_NAME, offer, RAIO_X_PATH } from "../diagnostico/content";
import { Brand, Footer } from "../diagnostico/site-frame";
import "../diagnostico/diagnostico.css";

export const metadata: Metadata = {
  title: `Política de privacidade | ${CONSULTANCY_NAME}`,
  description: `Como são tratadas as solicitações enviadas pelas páginas de ${CONSULTANCY_NAME}.`,
  alternates: { canonical: `${BASE_PATH}/privacidade` },
};

export default function PrivacidadePage() {
  return (
    <div className="rxd">
      <main>
        <article className="legal">
          <Link href={RAIO_X_PATH} aria-label="Voltar ao Raio-X do eSocial"><Brand /></Link>
          <h1>Política de privacidade</h1>
          <p>Esta página descreve o tratamento das informações enviadas pelas páginas de {CONSULTANCY_NAME}. O responsável é {company.legalName}, CNPJ {company.cnpj}, {company.address.full}.</p>
          <h2>Solicitações comerciais</h2>
          <p>Coletamos nome, e-mail profissional, telefone, organização, cargo e o contexto da necessidade. Conforme a página, também coletamos município e UF, tipo de órgão ou faixa de empregados e informações sobre a operação da folha ou do Departamento Pessoal. Esses dados são usados para avaliar a compatibilidade do caso e atender a solicitação.</p>
          <p>Registramos também a versão da página (setor público ou empresas) e, quando existirem no endereço, os parâmetros de campanha. O formulário não solicita CPF, documentos de folha ou dados pessoais de empregados e servidores. Não inclua informações sensíveis na descrição.</p>
          <h2>Onde os dados ficam e quem recebe</h2>
          <p>A solicitação é gravada no banco de dados do site, com acesso restrito à equipe da RH Cursos. Um aviso com os dados de contato e um resumo do contexto informado é enviado à equipe pelo Telegram. O endereço IP é usado para limitar envios repetidos.</p>
          <h2>Estatísticas de visita</h2>
          <p>As métricas do site só são coletadas com o seu consentimento. Nomes, e-mails, telefones e descrições não são enviados a essas métricas.</p>
          <h2>Documentos para o diagnóstico</h2>
          <p>Uma eventual coleta de documentos técnicos ocorre depois, por canal e em condições previamente combinados. Priorizam-se materiais agregados ou desidentificados.</p>
          <h2>Seus direitos e contato</h2>
          <p>Não há exclusão automática das solicitações. Para pedir acesso, correção ou exclusão dos seus dados, escreva para <a href={`mailto:${offer.email}`}>{offer.email}</a>.</p>
          <Link href={RAIO_X_PATH}>Voltar à página do diagnóstico</Link>
        </article>
      </main>
      <Footer />
    </div>
  );
}

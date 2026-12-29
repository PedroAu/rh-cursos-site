import type { Metadata } from "next";
import { organizationJsonLd, SITE_URL } from "@/lib/seo";
import RaioXPage from "./raio-x-page";
import "./raio-x.css";

const description = "Identifique a origem das divergências do eSocial com o Raio-X da RH Cursos & Soluções. Diagnóstico remoto, evidências e plano de ação para o seu RH/DP.";
const shareImage = {
  url: "/images/raio-x-do-esocial/og.jpg",
  width: 1200,
  height: 630,
  alt: "Raio-X do eSocial — RH Cursos & Soluções. Antes de tratar, faça o Raio-X."
};
export const metadata: Metadata = {
  title: "Raio-X do eSocial | Diagnóstico de divergências no eSocial",
  description,
  alternates: { canonical: "/lp/raio-x-do-esocial" },
  openGraph: { title: "Seu eSocial dói todo mês. Antes de tratar, faça o Raio-X.", description, url: "/lp/raio-x-do-esocial", type: "website", images: [shareImage] },
  twitter: { card: "summary_large_image", images: [shareImage] }
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Raio-X do eSocial",
  serviceType: "Diagnóstico de divergências no eSocial",
  description,
  url: `${SITE_URL}/lp/raio-x-do-esocial/`,
  image: `${SITE_URL}${shareImage.url}`,
  provider: { "@type": "Organization", name: organizationJsonLd.name, url: organizationJsonLd.url },
  audience: { "@type": "Audience", audienceType: "Equipes de RH e Departamento Pessoal de prefeituras, autarquias e empresas com DP interno" }
};

export default function Page() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd).replace(/</g, "\\u003c") }} />
    <RaioXPage />
  </>;
}

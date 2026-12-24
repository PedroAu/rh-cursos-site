import type { Metadata } from "next";

import { organizationJsonLd, SITE_URL } from "@/lib/seo";

import { CONSULTANCY_NAME, type Audience } from "./content";

const image = { url: "/images/raio-x-do-esocial/og.jpg", width: 1200, height: 630, alt: "Raio-X do eSocial — RH Cursos & Soluções." };

export function audienceMetadata({ path, seoTitle, seoDescription }: Audience): Metadata {
  return {
    title: seoTitle,
    description: seoDescription,
    alternates: { canonical: path },
    openGraph: { title: seoTitle, description: seoDescription, url: path, type: "website", images: [image] },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

/** Serviço e trilha de navegação para os buscadores. Sem preço: ele não é publicado. */
export function audienceJsonLd({ path, label, seoDescription }: Audience): string {
  const url = `${SITE_URL}${path}/`;
  const trail = [["Início", `${SITE_URL}/`], ["Consultoria", `${SITE_URL}/consultoria/`], [`${CONSULTANCY_NAME}: ${label}`, url]];
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: `Raio-X do eSocial: ${label}`,
        serviceType: "Diagnóstico de folha de pagamento e eSocial",
        description: seoDescription,
        url,
        areaServed: { "@type": "Country", name: "Brasil" },
        provider: { "@type": "Organization", name: organizationJsonLd.name, url: organizationJsonLd.url },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: trail.map(([name, item], index) => ({ "@type": "ListItem", position: index + 1, name, item })),
      },
    ],
  }).replace(/</g, "\\u003c");
}

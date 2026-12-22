import type { Metadata } from "next";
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
  title: "Raio-X do eSocial | RH Cursos & Soluções",
  description,
  alternates: { canonical: "/lp/raio-x-do-esocial" },
  openGraph: { title: "Seu eSocial dói todo mês. Antes de tratar, faça o Raio-X.", description, url: "/lp/raio-x-do-esocial", type: "website", images: [shareImage] },
  twitter: { card: "summary_large_image", images: [shareImage] }
};

export default function Page() { return <RaioXPage />; }

import type { Metadata } from "next";
import RaioXPage from "./raio-x-page";
import "./raio-x.css";

const description = "Identifique a origem das divergências do eSocial com o Raio-X da RH Cursos & Soluções. Diagnóstico remoto, evidências e plano de ação para o seu RH/DP.";
export const metadata: Metadata = {
  title: "Raio-X do eSocial | RH Cursos & Soluções",
  description,
  alternates: { canonical: "/lp/raio-x-do-esocial" },
  openGraph: { title: "Seu eSocial dói todo mês. Antes de tratar, faça o Raio-X.", description, url: "/lp/raio-x-do-esocial", type: "website" },
  twitter: { card: "summary_large_image" }
};

export default function Page() { return <RaioXPage />; }

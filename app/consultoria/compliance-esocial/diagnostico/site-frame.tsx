"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { GA_MEASUREMENT_ID, openAnalyticsPreferences } from "@/lib/analytics";
import { company } from "@/lib/company";

import { BASE_PATH, empresas, offer, publico, RAIO_X_PATH } from "./content";

export function Brand() {
  return (
    <div className="brand">
      <img src="/images/brand/logo-horizontal.png" alt="RH Cursos & Soluções" width={781} height={186} />
      <strong>Compliance eSocial <small>com Dra. Ester Lima</small></strong>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <Brand />
          <div>
            <span>Contato profissional</span>
            <a href={`mailto:${offer.email}`}>{offer.email}</a>
            <a href={company.links.whatsapp} target="_blank" rel="noopener noreferrer">{company.phones.whatsapp}</a>
          </div>
          <div>
            <span>Conheça as páginas</span>
            <Link href={publico.path}>{publico.label} <ArrowUpRight size={14} /></Link>
            <Link href={empresas.path}>{empresas.label} <ArrowUpRight size={14} /></Link>
            <Link href={RAIO_X_PATH}>Visão geral do Raio-X <ArrowUpRight size={14} /></Link>
            <Link href="/consultoria">Consultoria RH Cursos <ArrowUpRight size={14} /></Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {company.legalName} · CNPJ {company.cnpj}</span>
          <div>
            <Link href={`${BASE_PATH}/privacidade`}>Política de privacidade</Link>
            <Link href={`${BASE_PATH}/termos`}>Termos de uso</Link>
            {GA_MEASUREMENT_ID ? (
              <button type="button" onClick={(event) => openAnalyticsPreferences(event.currentTarget)}>Preferências de métricas</button>
            ) : null}
          </div>
        </div>
      </div>
    </footer>
  );
}

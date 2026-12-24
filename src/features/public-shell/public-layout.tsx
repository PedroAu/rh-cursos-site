"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

import { PublicFooter } from "@/features/public-shell/components/public-footer";
import { PublicHeader } from "@/features/public-shell/components/public-header";
import { QuoteModalProvider } from "@/components/in-company/quote-modal";
import { RhUiScope } from "@/components/providers/rh-ui-scope";
import { Outlet } from "@/lib/router-compat";

// Atalho opcional, aberto somente por Ctrl/Cmd+K. Carregá-lo sob demanda evita
// enviar dialog, busca e ícones adicionais no carregamento inicial público.
const CommandPalette = dynamic(
  () => import("@/components/common/command-palette").then((module) => module.CommandPalette),
  { ssr: false }
);

export function PublicLayout({ children }: { children?: ReactNode }) {
  return (
    <RhUiScope className="min-h-screen bg-background">
      <a
        className="skip-link"
        href="#main-content"
        onClick={() => {
          requestAnimationFrame(() => document.getElementById("main-content")?.focus());
        }}
      >
        Pular para o conteúdo
      </a>

      <QuoteModalProvider>
        <PublicHeader />

        <main id="main-content" tabIndex={-1} className="scroll-mt-24 outline-hidden">
          {children ?? <Outlet />}
        </main>

        <PublicFooter />
        <CommandPalette />
      </QuoteModalProvider>
    </RhUiScope>
  );
}

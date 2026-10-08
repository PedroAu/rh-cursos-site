"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Toaster } from "sonner";

import { openSans } from "@/design-tokens/fonts";
import { cn } from "@/lib/utils";

const RH_UI_V3_EXACT_ROUTES = new Set([
  "/",
  "/agenda",
  "/aluno",
  "/admin",
  "/admin/alunos",
  "/admin/blog",
  "/admin/blog/novo",
  "/admin/configuracoes",
  "/admin/cursos",
  "/admin/inscricoes",
  "/admin/instrutores",
  "/admin/leads",
  "/admin/paginas",
  "/admin/processo",
  "/admin/turmas",
  "/auth/confirm",
  "/blog",
  "/contato",
  "/consultoria",
  "/cursos",
  "/falar-com-especialista",
  "/in-company",
  "/inscricao-confirmada",
  "/instrutor",
  "/login",
  "/recuperar-senha",
  "/sobre",
]);

const RH_UI_V3_DYNAMIC_ROUTES = [
  /^\/blog\/[^/]+\/?$/,
  /^\/cursos\/[^/]+(?:\/checkout)?\/?$/,
  /^\/admin\/blog\/[^/]+\/editar\/?$/,
];

export function usesRhUiV3(pathname: string | null | undefined) {
  if (!pathname) return false;
  if (RH_UI_V3_EXACT_ROUTES.has(pathname)) return true;

  return RH_UI_V3_DYNAMIC_ROUTES.some((pattern) => pattern.test(pathname));
}

function RouteAwareToaster() {
  const pathname = usePathname();
  const usesV3 = usesRhUiV3(pathname);

  return (
    <Toaster
      className={cn(usesV3 && openSans.variable, usesV3 && "rh-ui-v3-toaster")}
      richColors
      position="top-right"
      toastOptions={{
        className: "rounded-2xl"
      }}
    />
  );
}

export function AppToaster() {
  return (
    <Suspense fallback={null}>
      <RouteAwareToaster />
    </Suspense>
  );
}

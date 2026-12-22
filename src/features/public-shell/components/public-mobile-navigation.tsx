"use client";

import Image from "next/image";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Menu, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { useDisclosure } from "@/hooks/use-disclosure";
import {
  isPublicNavItemActive,
  publicNavItems
} from "@/features/public-shell/config/public-navigation";
import { useAppStore } from "@/lib/app-store";
import { company } from "@/lib/company";
import { getDefaultDashboardPath } from "@/lib/session-routing";
import { cn } from "@/lib/utils";

export function PublicMobileNavigation() {
  const [opened, { open, close }] = useDisclosure(false);
  const { currentSession } = useAppStore();
  const pathname = usePathname() ?? "/";

  useEffect(() => {
    close();
  }, [close, pathname]);

  return (
    <Dialog
      open={opened}
      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          open();
          return;
        }
        close();
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label="Abrir menu"
          aria-expanded={opened}
          onClick={open}
          className="inline-flex h-11 w-11 items-center justify-center rounded-tk-button border border-(--tk-black-8) bg-tk-surface text-tk-brand transition hover:bg-(--tk-black-5) focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tk-focus focus-visible:ring-offset-2"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </DialogTrigger>

      <DialogContent className="left-auto right-0 top-0 h-dvh max-h-dvh w-[min(24rem,100vw)] translate-x-0 translate-y-0 rounded-none border-l border-rh-paper-line bg-rh-paper-a p-0">
        <DialogHeader className="border-b border-rh-paper-line px-6 py-5 pr-16">
          <DialogTitle className="sr-only">Menu principal</DialogTitle>
          <DialogDescription className="sr-only">
            Navegação móvel principal do site RH Cursos.
          </DialogDescription>
          <Image
            src="/images/brand/logo-horizontal.png"
            alt={company.logo.alt}
            width={781}
            height={186}
            className="h-auto w-[205px] max-w-full"
          />
        </DialogHeader>

        <div className="grid gap-2 px-6 py-5">
          {publicNavItems.map((item) => {
            const active = isPublicNavItemActive(pathname, item.to);

            return (
              <NextLink
                key={item.to}
                href={item.to}
                aria-current={active ? "page" : undefined}
                onClick={close}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-tk-button border border-tk-line bg-tk-surface px-4 py-3 text-[15px] font-medium leading-[1.4] text-tk-ink transition hover:border-tk-brand hover:text-tk-brand focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tk-focus focus-visible:ring-offset-2",
                  active && "border-tk-brand bg-tk-accent-soft text-tk-accent-strong"
                )}
              >
                {item.label}
              </NextLink>
            );
          })}
        </div>

        <div className="grid gap-3 border-t border-rh-paper-line px-6 py-5">
          <Button asChild onClick={close}>
            <NextLink href="/falar-com-especialista">
              Fale com um especialista
            </NextLink>
          </Button>

          <Button
            asChild
            variant="secondary"
            className="border-rh-paper-line bg-white text-tk-brand hover:bg-rh-paper-b"
            onClick={close}
          >
            <NextLink href="/agenda">Ver agenda de cursos</NextLink>
          </Button>

          <Button
            asChild
            variant="ghost"
            className="text-tk-ink hover:bg-white/70"
            onClick={close}
          >
            <NextLink href={currentSession ? getDefaultDashboardPath(currentSession.role) : "/login"}>
              <UserRound className="h-4 w-4" aria-hidden="true" />
              {currentSession ? "Ir para o painel" : "Entrar"}
            </NextLink>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import Image from "next/image";
import NextLink from "next/link";
import { usePathname } from "next/navigation";

import {
  isPublicNavItemActive,
  publicAccessItems,
  publicFooterColumns
} from "@/features/public-shell/config/public-navigation";
import { company } from "@/lib/company";
import { cn } from "@/lib/utils";

const socialLinks = [
  { label: "LinkedIn", href: company.links.linkedin },
  { label: "Instagram", href: company.links.instagram },
  { label: "Facebook", href: company.links.facebook },
  { label: "YouTube", href: company.links.youtube }
] as const;

export function PublicFooter() {
  const pathname = usePathname() ?? "/";
  const footerColumns = [
    ...publicFooterColumns,
    { title: "Acesso" as const, items: publicAccessItems }
  ];

  return (
    <footer className="border-t border-tk-line bg-tk-surface-2 px-6 py-14 md:px-10 md:pb-10">
      <div className="mx-auto w-[min(var(--tk-container),calc(100%-24px))] md:w-[min(var(--tk-container),calc(100%-40px))]">
        <div className="grid gap-10 border-b border-tk-line pb-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <NextLink
              href="/"
              aria-label="RH Cursos & Soluções"
              className="inline-flex rounded-tk-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tk-focus focus-visible:ring-offset-2"
            >
              <Image
                src="/images/brand/logo-horizontal.png"
                alt="RH Cursos & Soluções"
                width={781}
                height={186}
                className="h-12 w-auto"
              />
            </NextLink>
            <p className="mt-5 max-w-[34ch] text-[16px] leading-loose text-tk-ink-muted">
              Formação em eSocial, DP e folha, com cursos e apoio técnico para órgãos públicos e empresas.
            </p>
          </div>

          {footerColumns.map((column) => (
            <div key={column.title}>
              <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-tk-ink-muted">
                {column.title}
              </p>
              <div className="grid gap-2.5">
                {column.items.map((item) => {
                  const active = isPublicNavItemActive(pathname, item.to);

                  return (
                    <NextLink
                      key={item.to + item.label}
                      href={item.to}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-flex min-h-11 items-center text-[16px] leading-[1.55] text-tk-ink transition hover:text-tk-brand focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tk-focus focus-visible:ring-offset-2",
                        active && "font-semibold text-tk-brand"
                      )}
                    >
                      {item.desktopLabel ?? item.label}
                    </NextLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <nav className="flex flex-wrap gap-x-5 gap-y-2 pt-6" aria-label="Perfis oficiais da RH Cursos & Soluções">
          {socialLinks.map((socialLink) => (
            <a
              key={socialLink.href}
              href={socialLink.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center text-[14px] font-medium text-tk-ink transition hover:text-tk-brand focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tk-focus focus-visible:ring-offset-2"
            >
              {socialLink.label}
            </a>
          ))}
        </nav>

        <p className="pt-6 text-[12px] leading-[1.4] text-tk-ink-muted">
          © 2026 RH Cursos & Soluções. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  );
}

"use client";

import type { ReactNode } from "react";

import type { DashboardRole } from "@/lib/auth";
import { AdminBottomNavigation } from "@/features/admin-shell/components/admin-bottom-navigation";
import { AdminMobileDrawer } from "@/features/admin-shell/components/admin-mobile-drawer";
import { AdminSidebar } from "@/features/admin-shell/components/admin-sidebar";
import { AdminTopbar } from "@/features/admin-shell/components/admin-topbar";
import { RhUiScope } from "@/components/providers/rh-ui-scope";
import { useDisclosure } from "@/hooks/use-disclosure";
import { Outlet } from "@/lib/router-compat";
import styles from "./dashboard-shell.module.css";

export function DashboardShell({ role, children }: { role: DashboardRole; children?: ReactNode }) {
  const [mobileOpened, { toggle: toggleMobile, open: openMobile, close: closeMobile }] = useDisclosure(false);

  return (
    <RhUiScope className={styles.shell}>
      <a
        href="#conteudo-principal"
        className="fixed left-4 top-3 z-[200] -translate-y-24 rounded-tk-button bg-tk-brand px-4 py-3 font-semibold text-white shadow-lg transition focus:translate-y-0"
      >
        Ir para o conteúdo principal
      </a>
      <div className="min-h-screen bg-tk-surface-2 text-tk-ink">
        <AdminSidebar role={role} />
        <AdminTopbar opened={mobileOpened} onToggle={toggleMobile} role={role} />
        <AdminMobileDrawer
          opened={mobileOpened}
          onOpenChange={(open) => (open ? openMobile() : closeMobile())}
          role={role}
        />

        <main id="conteudo-principal" tabIndex={-1} className="pb-[88px] pt-[72px] lg:pb-0 lg:pl-[248px]">
          <div className="px-4 py-6 lg:px-8">{children ?? <Outlet />}</div>
        </main>
      </div>

      <AdminBottomNavigation role={role} onOpenMenu={openMobile} menuOpened={mobileOpened} />
    </RhUiScope>
  );
}

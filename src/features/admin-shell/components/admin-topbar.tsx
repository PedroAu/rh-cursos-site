"use client";

import { Menu } from "lucide-react";

import type { DashboardRole } from "@/lib/auth";
import { ADMIN_MOBILE_DRAWER_ID } from "@/features/admin-shell/components/admin-mobile-drawer";
import { Button } from "@/components/ui/button";
import {
  getDashboardContextLabel,
  getDashboardNavItems,
  isDashboardNavItemActive,
} from "@/features/admin-shell/config/admin-navigation";
import { useLocation } from "@/lib/router-compat";
import { getDefaultDashboardPath } from "@/lib/session-routing";

export function AdminTopbar({
  opened,
  onToggle,
  role,
}: {
  opened: boolean;
  onToggle: () => void;
  role: DashboardRole;
}) {
  const location = useLocation();
  const homePath = getDefaultDashboardPath(role);
  const activeItem = getDashboardNavItems(role).find((item) =>
    isDashboardNavItemActive(item.to, location.pathname, location.hash ?? "", homePath)
  );

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-[72px] items-center gap-3 border-b border-tk-line bg-tk-surface/96 px-4 backdrop-blur-md sm:px-5 lg:left-[248px] lg:px-6">
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggle}
        aria-expanded={opened}
        aria-controls={ADMIN_MOBILE_DRAWER_ID}
        aria-label="Alternar navegação"
        className="rounded-full lg:hidden"
      >
        <Menu size={20} />
      </Button>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-tk-ink-muted">
          {getDashboardContextLabel(role)}
        </p>
        <p className="truncate text-base font-bold text-tk-ink">{activeItem?.label ?? "Área autenticada"}</p>
      </div>
    </header>
  );
}

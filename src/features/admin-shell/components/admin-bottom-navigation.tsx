"use client";

import type { DashboardRole } from "@/lib/auth";
import { Menu } from "lucide-react";
import { getDashboardNavigationLabel, getDashboardNavItems, isDashboardNavItemActive } from "@/features/admin-shell/config/admin-navigation";
import { Link, useLocation } from "@/lib/router-compat";
import { getDefaultDashboardPath } from "@/lib/session-routing";
import { cn } from "@/lib/utils";

export function AdminBottomNavigation({
  role,
  onOpenMenu,
  menuOpened = false,
}: {
  role: DashboardRole;
  onOpenMenu?: () => void;
  menuOpened?: boolean;
}) {
  const location = useLocation();
  const navItems = getDashboardNavItems(role);
  const mobileNavItems = role === "admin" ? navItems.slice(0, 4) : navItems;
  const overflowItems = role === "admin" ? navItems.slice(4) : [];
  const homePath = getDefaultDashboardPath(role);
  const overflowActive = overflowItems.some((item) =>
    isDashboardNavItemActive(item.to, location.pathname, location.hash ?? "", homePath)
  );

  return (
    <nav
      aria-label={getDashboardNavigationLabel(role)}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-tk-line bg-tk-surface px-2 pt-2 shadow-lg lg:hidden"
      style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 0.4rem)" }}
    >
      <div className={cn("grid gap-1.5", role === "admin" ? "grid-cols-5" : "grid-cols-3")}>
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = isDashboardNavItemActive(
            item.to,
            location.pathname,
            location.hash ?? "",
            homePath
          );

          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl",
                isActive ? "bg-tk-accent-soft text-tk-brand" : "text-tk-ink-muted"
              )}
            >
              <Icon size={17} />
              <span className="text-[0.68rem] font-bold">{item.mobileLabel}</span>
            </Link>
          );
        })}
        {role === "admin" ? (
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Abrir menu administrativo completo"
            aria-expanded={menuOpened}
            aria-controls="admin-mobile-drawer"
            className={cn(
              "flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl",
              overflowActive ? "bg-tk-accent-soft text-tk-brand" : "text-tk-ink-muted"
            )}
          >
            <Menu size={17} />
            <span className="text-[0.68rem] font-bold">Menu</span>
          </button>
        ) : null}
      </div>
    </nav>
  );
}

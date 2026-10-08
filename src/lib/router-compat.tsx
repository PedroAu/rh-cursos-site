"use client";

import NextLink from "next/link";
import { useParams as useNextParams, usePathname, useRouter } from "next/navigation";
import { createElement, useCallback, useEffect, useState, type AnchorHTMLAttributes, type ReactNode } from "react";

const NAVIGATION_STATE_STORAGE_KEY = "__router_compat_navigation_state__";

export function clearNavigationState() {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(NAVIGATION_STATE_STORAGE_KEY);
  }
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className"> & {
  to: string;
  href?: string;
  children?: ReactNode;
  end?: boolean;
  prefetch?: boolean;
  className?: string | ((props: { isActive: boolean }) => string);
  state?: unknown;
};

const AUTHENTICATED_SURFACE_PREFIXES = ["/admin", "/aluno", "/instrutor"] as const;

function isAuthenticatedSurface(pathname: string) {
  return AUTHENTICATED_SURFACE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function Link({ to, href, className, children, prefetch, ...props }: LinkProps) {
  const pathname = usePathname();
  const resolvedClassName = typeof className === "function" ? undefined : className;
  const resolvedPrefetch = prefetch ?? !isAuthenticatedSurface(pathname);

  return (
    <NextLink href={href ?? to} prefetch={resolvedPrefetch} className={resolvedClassName} {...props}>
      {children}
    </NextLink>
  );
}

export function NavLink({ to, href, className, children, end, prefetch, ...props }: LinkProps) {
  const pathname = usePathname();
  const target = href ?? to;
  const isActive = end ? pathname === target : pathname === target || pathname.startsWith(`${target}/`);
  const resolvedClassName = typeof className === "function" ? className({ isActive }) : className;
  const resolvedPrefetch = prefetch ?? !isAuthenticatedSurface(pathname);

  return (
    <NextLink href={target} prefetch={resolvedPrefetch} className={resolvedClassName} {...props}>
      {children}
    </NextLink>
  );
}

export function Outlet() {
  return null;
}

export function Navigate({ to, replace }: { to: string; replace?: boolean }) {
  const router = useRouter();

  if (typeof window !== "undefined") {
    if (replace) {
      router.replace(to);
    } else {
      router.push(to);
    }
  }

  return null;
}

export function useNavigate() {
  const router = useRouter();

  return (to: string, options?: { replace?: boolean; state?: unknown }) => {
    if (options?.state && typeof window !== "undefined") {
      window.sessionStorage.setItem(
        NAVIGATION_STATE_STORAGE_KEY,
        JSON.stringify({
          to,
          state: options.state
        })
      );
    }

    if (options?.replace) {
      router.replace(to);
    } else {
      router.push(to);
    }
  };
}

export function useLocation() {
  const pathname = usePathname();
  const [params] = useSearchParams();
  const search = params.toString() ? `?${params.toString()}` : "";
  const [hash, setHash] = useState(() => (typeof window === "undefined" ? "" : window.location.hash));
  let state = typeof window !== "undefined" ? window.history.state : null;

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  if (typeof window !== "undefined") {
    const storedValue = window.sessionStorage.getItem(NAVIGATION_STATE_STORAGE_KEY);

    if (storedValue) {
      try {
        const parsed = JSON.parse(storedValue) as { to?: string; state?: unknown };
        const currentPath = `${pathname}${search}`;

        if (parsed.to === currentPath || parsed.to === pathname) {
          state = parsed.state ?? null;
        }
      } catch {
        // Mantém o state atual caso o payload armazenado esteja inválido.
      }
    }
  }

  return { pathname, search, hash, state };
}

export function useParams() {
  return useNextParams<Record<string, string | string[]>>();
}

export function useSearchParams(): [URLSearchParams, (next: URLSearchParams | Record<string, string>) => void] {
  const router = useRouter();
  const pathname = usePathname();
  const [current, setCurrent] = useState(() => new URLSearchParams());

  useEffect(() => {
    const syncFromLocation = () => setCurrent(new URLSearchParams(window.location.search));
    syncFromLocation();
    window.addEventListener("popstate", syncFromLocation);
    return () => window.removeEventListener("popstate", syncFromLocation);
  }, [pathname]);

  const setParams = useCallback((next: URLSearchParams | Record<string, string>) => {
    const normalized = next instanceof URLSearchParams ? next : new URLSearchParams(next);
    const query = normalized.toString();
    setCurrent(normalized);
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [pathname, router]);

  return [current, setParams];
}

export function BrowserRouter({ children }: { children: ReactNode }) {
  return createElement("div", null, children);
}

export function Routes({ children }: { children: ReactNode }) {
  return createElement("div", null, children);
}

export function Route() {
  return null;
}

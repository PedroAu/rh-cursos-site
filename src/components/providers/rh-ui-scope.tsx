"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";

import { openSans } from "@/design-tokens/fonts";
import { cn } from "@/lib/utils";

type RhUiPortalContextValue = {
  container: HTMLDivElement | null;
};

const RhUiPortalContext = createContext<RhUiPortalContextValue | undefined>(undefined);

export function useRhUiPortal() {
  return useContext(RhUiPortalContext);
}

export function RhUiPortal({ children }: { children: (container: HTMLElement | undefined) => ReactNode }) {
  const portal = useRhUiPortal();

  if (portal && !portal.container) {
    return null;
  }

  return <>{children(portal?.container ?? undefined)}</>;
}

export function RhUiScope({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const registerPortalHost = useCallback((node: HTMLDivElement | null) => setContainer(node), []);
  const portalValue = useMemo(() => ({ container }), [container]);

  return (
    <RhUiPortalContext.Provider value={portalValue}>
      <div data-rh-ui="v3" className={cn(openSans.variable, className)} {...props}>
        {children}
        <div ref={registerPortalHost} data-rh-ui-portal-host="v3" />
      </div>
    </RhUiPortalContext.Provider>
  );
}

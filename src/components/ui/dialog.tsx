"use client";

import React from "react";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";

import { RhUiPortal } from "@/components/providers/rh-ui-scope";
import { cn } from "@/lib/utils";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

/**
 * Hook to manage focus restoration when a dialog closes.
 * Stores a reference to the trigger element and restores focus on dialog close.
 *
 * Usage:
 * ```tsx
 * const triggerRef = useDialogFocus();
 * <Dialog open={open} onOpenChange={setOpen}>
 *   <DialogTrigger ref={triggerRef} asChild>
 *     <button>Open Dialog</button>
 *   </DialogTrigger>
 *   <DialogContent triggerRef={triggerRef} />
 * </Dialog>
 * ```
 */
export function useDialogFocus() {
  const triggerRef = React.useRef<HTMLElement>(null);
  return triggerRef;
}

export function DialogContent({
  className,
  children,
  initialFocusRef,
  onOpenAutoFocus,
  onCloseAutoFocus,
  triggerRef,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  triggerRef?: React.RefObject<HTMLElement | null>;
}) {
  return (
    <RhUiPortal>
      {(container) => (
        <DialogPrimitive.Portal container={container}>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-tk-brand-hover/45" />
          <DialogPrimitive.Content
            className={cn(
              "fixed left-1/2 top-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[min(92vw,760px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border bg-white p-6 shadow-card focus:outline-hidden",
              className
            )}
            onOpenAutoFocus={(event) => {
              onOpenAutoFocus?.(event);
              if (event.defaultPrevented) return;
              if (initialFocusRef?.current) {
                event.preventDefault();
                initialFocusRef.current.focus();
              }
            }}
            onCloseAutoFocus={(event) => {
              onCloseAutoFocus?.(event);
              if (event.defaultPrevented) return;
              if (triggerRef?.current) {
                event.preventDefault();
                triggerRef.current.focus();
              }
            }}
            {...props}
          >
            {children}
            <DialogPrimitive.Close
              aria-label="Fechar"
              data-rh-component="dialog-close"
              className="absolute right-5 top-5 rounded-full p-2 text-muted-foreground hover:bg-muted"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      )}
    </RhUiPortal>
  );
}

export function DialogHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mb-4 flex flex-col gap-2", className)} {...props} />;
}

export function DialogTitle({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title className={cn("text-xl font-semibold", className)} {...props} />;
}

export function DialogDescription({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn("text-sm leading-6 text-muted-foreground", className)}
      {...props}
    />
  );
}

export function DialogFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-3 sm:flex-row sm:justify-end", className)} {...props} />;
}

import type * as React from "react";

import * as TabsPrimitive from "@radix-ui/react-tabs";

import { cn } from "@/lib/utils";

export const Tabs = TabsPrimitive.Root;
export const TabsContent = TabsPrimitive.Content;

type TabsAppearance = "segmented" | "underline";

export function TabsList({
  className,
  appearance = "segmented",
  ...props
}: React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> & { appearance?: TabsAppearance }) {
  return (
    <TabsPrimitive.List
      className={cn(
        "inline-flex w-full flex-wrap",
        appearance === "segmented" && "gap-2 rounded-lg bg-muted p-2",
        appearance === "underline" && "gap-6 border-b border-tk-line bg-transparent p-0",
        className
      )}
      data-rh-tabs={appearance}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  appearance = "segmented",
  ...props
}: React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> & { appearance?: TabsAppearance }) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "px-4 py-2 text-sm font-semibold text-muted-foreground transition",
        appearance === "segmented" &&
          "rounded-xl data-[state=active]:bg-white data-[state=active]:text-tk-brand data-[state=active]:shadow-xs",
        appearance === "underline" &&
          "-mb-px min-h-11 rounded-none border-b-2 border-transparent px-1 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tk-focus focus-visible:ring-offset-2 data-[state=active]:border-tk-brand data-[state=active]:text-tk-brand",
        className
      )}
      data-rh-tabs-trigger={appearance}
      {...props}
    />
  );
}

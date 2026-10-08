import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div data-rh-component="skeleton" className={cn("animate-pulse rounded-lg bg-muted", className)} />;
}

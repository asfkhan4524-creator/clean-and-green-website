"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Icon3D, type Icon3DTheme, type Icon3DSize } from "@/components/shared/Icon3D";

export function Spinner({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center py-10", className)} role="status" aria-label="Loading">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function EmptyState({
  icon: Icon, title, hint, theme = "mint",
}: { icon?: React.ElementType; title: string; hint?: string; theme?: Icon3DTheme }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      {Icon && (
        <div className="mb-3 rounded-2xl bg-gradient-to-b from-white to-secondary/70 p-3 shadow-[0_10px_24px_-12px_rgba(6,59,43,0.35)] ring-1 ring-border/60">
          <Icon3D icon={Icon} theme={theme} size="lg" />
        </div>
      )}
      <p className="font-display text-[0.95rem] font-bold text-foreground">{title}</p>
      {hint && <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function SectionTitle({ eyebrow, title, description, className }: { eyebrow?: string; title: string; description?: string; className?: string }) {
  return (
    <div className={cn("mx-auto max-w-2xl text-center", className)}>
      {eyebrow && (
        <span className="t-eyebrow inline-flex items-center rounded-full border border-primary/20 bg-secondary px-3.5 py-1.5 text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
          {eyebrow}
        </span>
      )}
      <h2 className="t-h2 mt-4 text-balance text-foreground">{title}</h2>
      {description && <p className="t-lead mx-auto mt-3.5 max-w-xl text-muted-foreground">{description}</p>}
    </div>
  );
}

export function StatCard({
  label, value, icon: Icon, hint, accent = false, theme = "emerald", iconSize = "sm", className,
}: {
  label: string;
  value: string | number;
  icon?: React.ElementType;
  hint?: string;
  accent?: boolean;
  theme?: Icon3DTheme;
  iconSize?: Icon3DSize;
  className?: string;
}) {
  return (
    <div className={cn(
      "card-hover rounded-xl border bg-card p-4 sm:p-5",
      accent && "border-primary/25 bg-gradient-to-br from-secondary/70 to-card",
      className
    )}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{label}</p>
        {Icon && (
          <div className="rounded-lg bg-gradient-to-b from-white/60 to-transparent p-0.5">
            <Icon3D icon={Icon} theme={theme} size={iconSize} />
          </div>
        )}
      </div>
      <p className="font-display mt-2 text-2xl font-extrabold tabular-nums tracking-[-0.02em] text-foreground sm:text-[1.9rem]">{value}</p>
      {hint && <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  );
}

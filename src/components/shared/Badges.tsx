"use client";

import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, STATUS_COLORS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <Badge variant="outline" className={cn("font-semibold", STATUS_COLORS[status] ?? "bg-muted text-muted-foreground border-border", className)}>
      {STATUS_LABELS[status] ?? status}
    </Badge>
  );
}

export function CampaignStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    PLANNED: "bg-sky-50 text-sky-800 border-sky-200",
    ACTIVE: "bg-emerald-50 text-emerald-800 border-emerald-200",
    COMPLETED: "bg-slate-100 text-slate-700 border-slate-200",
    CANCELLED: "bg-red-50 text-red-800 border-red-200",
  };
  const label: Record<string, string> = {
    PLANNED: "Planned", ACTIVE: "Active", COMPLETED: "Completed", CANCELLED: "Cancelled",
  };
  return (
    <Badge variant="outline" className={cn("font-semibold", map[status])}>
      {label[status] ?? status}
    </Badge>
  );
}

export function RoleBadge({ role }: { role: string }) {
  const map: Record<string, string> = {
    SUPER_ADMIN: "bg-[#063B2B] text-[#F7FAF7] border-transparent",
    DISTRICT_ADMIN: "bg-emerald-100 text-emerald-900 border-emerald-200",
    COORDINATOR: "bg-amber-100 text-amber-900 border-amber-200",
    VOLUNTEER: "bg-slate-100 text-slate-700 border-slate-200",
  };
  const label: Record<string, string> = {
    SUPER_ADMIN: "Super Admin", DISTRICT_ADMIN: "District Admin", COORDINATOR: "Coordinator", VOLUNTEER: "Volunteer",
  };
  return (
    <Badge variant="outline" className={cn("font-semibold", map[role])}>
      {label[role] ?? role}
    </Badge>
  );
}

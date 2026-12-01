"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, ScrollText, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, qs, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { Spinner, EmptyState } from "@/components/shared/Primitives";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface AuditLog {
  id: string;
  actorName: string;
  action: string;
  entity: string;
  entityId: string | null;
  details: string | null;
  ip: string | null;
  createdAt: string;
}

interface LogsResp { total: number; page: number; pageSize: number; logs: AuditLog[] }

function AuditLogsView() {
  const { user } = useAppStore();
  const isSuper = user?.role === "SUPER_ADMIN";

  const [data, setData] = useState<LogsResp | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [actionDraft, setActionDraft] = useState("");
  const [action, setAction] = useState("");
  const [from, setFrom] = useState("");
  const [tick, setTick] = useState(0);

  const pageSize = 25;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / pageSize)) : 1;

  useEffect(() => {
    const t = setTimeout(() => {
      setAction(actionDraft.trim().toUpperCase());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [actionDraft]);

  const load = useCallback(async () => {
    if (!isSuper) return;
    setLoading(true);
    try {
      const res = await api.get<LogsResp>(`/api/audit-logs${qs({
        page,
        pageSize,
        action: action || undefined,
        from: from || undefined,
      })}`);
      setData(res);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not load audit logs");
    } finally {
      setLoading(false);
    }
  }, [isSuper, page, action, from]);

  useEffect(() => {
    load();
  }, [load, tick]);

  if (!isSuper) {
    return (
      <div className="space-y-6">
        <h1 className="t-page text-foreground">Audit Logs</h1>
        <EmptyState
          icon={ShieldAlert}
          title="Audit logs are restricted to the Super Admin"
          hint="Every administrative action is recorded here for accountability."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-page text-foreground">Audit Logs</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {data ? `${data.total.toLocaleString()} entr${data.total === 1 ? "y" : "ies"}` : "Records"} — every administrative action, in order
          </p>
        </div>
        <Button variant="outline" size="sm" className="rounded-full" onClick={() => setTick((t) => t + 1)} aria-label="Refresh audit logs">
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="rounded-xl border bg-card p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Label htmlFor="audit-action" className="mb-1.5 block text-xs font-semibold text-foreground/80">Action contains</Label>
            <Input
              id="audit-action"
              value={actionDraft}
              onChange={(e) => setActionDraft(e.target.value)}
              placeholder="e.g. VERIFY, USER_UPDATED, SETTINGS"
            />
          </div>
          <div>
            <Label htmlFor="audit-from" className="mb-1.5 block text-xs font-semibold text-foreground/80">From date</Label>
            <Input id="audit-from" type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} />
          </div>
        </div>
      </div>

      {loading && !data ? (
        <Spinner />
      ) : !data || data.logs.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title={action || from ? "No log entries match these filters" : "No audit entries yet"}
          hint={action || from ? "Try a broader action keyword or clear the date filter." : "Administrative actions (verifications, user changes, settings updates) will be recorded here."}
        />
      ) : (
        <div className="rounded-xl border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b bg-secondary/50 text-[11px] uppercase tracking-wide text-muted-foreground">
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Time</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Actor</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Action</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Entity</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Details</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">IP</th>
                </tr>
              </thead>
              <tbody>
                {data.logs.map((l, i) => (
                  <tr key={l.id} className={cn("border-b border-border/60 last:border-0", i % 2 === 1 && "bg-secondary/20")}>
                    <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-foreground/75">
                      {new Date(l.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td className="px-4 py-3 font-semibold text-foreground/90">{l.actorName}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-md bg-secondary px-2 py-0.5 font-mono text-[11px] font-bold text-primary">{l.action}</span>
                    </td>
                    <td className="px-4 py-3 text-foreground/75">
                      {l.entity}
                      {l.entityId && <span className="ms-1.5 font-mono text-[10px] text-muted-foreground">{l.entityId.slice(0, 8)}</span>}
                    </td>
                    <td className="max-w-xs px-4 py-3">
                      <p className="line-clamp-2 text-xs text-foreground/75" title={l.details ?? ""}>{l.details ?? "—"}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-muted-foreground">{l.ip ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t px-4 py-3">
            <p className="text-xs text-muted-foreground">
              Page {data.page} of {totalPages} • {data.total.toLocaleString()} entries
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="rounded-full" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button variant="outline" size="sm" className="rounded-full" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export { AuditLogsView };
export default AuditLogsView;

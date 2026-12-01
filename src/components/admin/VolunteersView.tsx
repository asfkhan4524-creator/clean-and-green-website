"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, qs, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { Spinner, EmptyState } from "@/components/shared/Primitives";
import { useGeography } from "@/components/shared/GeographySelect";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface VolunteerItem {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  role: string;
  status: string;
  volunteerCode: string | null;
  village: string | null;
  category: string | null;
  createdAt: string;
  verifiedActivities: number;
  district?: { id: string; name: string } | null;
}

interface UsersResp { total: number; page: number; pageSize: number; items: VolunteerItem[] }

const STATUS_DOTS: Record<string, string> = {
  PENDING: "bg-amber-500",
  ACTIVE: "bg-emerald-600",
  SUSPENDED: "bg-red-500",
  INACTIVE: "bg-slate-400",
};

const STATUS_TEXT: Record<string, string> = {
  PENDING: "Pending",
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
  INACTIVE: "Inactive",
};

function VolunteersView() {
  const { user } = useAppStore();
  const { geo } = useGeography();
  const isAdmin = user?.role === "SUPER_ADMIN" || user?.role === "DISTRICT_ADMIN";
  const isCoordinator = user?.role === "COORDINATOR";

  const [data, setData] = useState<UsersResp | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [districtFilter, setDistrictFilter] = useState("ALL");
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const pageSize = 15;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / pageSize)) : 1;

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchDraft.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchDraft]);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await api.get<UsersResp>(`/api/users${qs({
        page,
        pageSize,
        scope: "volunteers",
        status: statusFilter,
        districtId: isAdmin ? districtFilter : undefined,
        search: search || undefined,
      })}`);
      setData(res);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not load volunteers");
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin, page, statusFilter, districtFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  async function patchUser(id: string, body: Record<string, unknown>, successMsg: string, name: string) {
    setBusyId(id);
    try {
      await api.patch(`/api/users/${id}`, body);
      toast.success(successMsg);
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : `Could not update ${name}`);
    } finally {
      setBusyId(null);
    }
  }

  const items = data?.items ?? [];
  const counts = {
    pending: items.filter((v) => v.status === "PENDING").length,
    active: items.filter((v) => v.status === "ACTIVE").length,
    suspended: items.filter((v) => v.status === "SUSPENDED").length,
    inactive: items.filter((v) => v.status === "INACTIVE").length,
  };

  const scopeNote = isCoordinator
    ? `Showing volunteers in your assigned locality (${[user?.assignedDistrict?.name, user?.assignedTehsil?.name, user?.assignedUc?.name].filter(Boolean).join(" / ") || "district"})`
    : isAdmin
      ? "All registered volunteers in your jurisdiction"
      : "";

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="t-page text-foreground">Volunteer Management</h1>
        <p className="mt-1 text-sm text-muted-foreground">{scopeNote}</p>
      </div>

      {/* Quick stats */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold">
          On this page: {items.length}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
          <span className="h-2 w-2 rounded-full bg-amber-500" /> Pending: {counts.pending}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
          <span className="h-2 w-2 rounded-full bg-emerald-600" /> Active: {counts.active}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-800">
          <span className="h-2 w-2 rounded-full bg-red-500" /> Suspended: {counts.suspended}
        </span>
        {counts.inactive > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
            <span className="h-2 w-2 rounded-full bg-slate-400" /> Inactive: {counts.inactive}
          </span>
        )}
      </div>

      {/* Filters */}
      <div className="rounded-xl border bg-card p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="vol-search" className="mb-1.5 block text-xs font-semibold text-foreground/80">Search</Label>
            <div className="relative">
              <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="vol-search"
                placeholder="Name, email, phone or code"
                className="ps-9"
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
              />
            </div>
          </div>
          <div>
            <Label className="mb-1.5 block text-xs font-semibold text-foreground/80">Status</Label>
            <Select
              value={statusFilter}
              onValueChange={(v) => {
                setStatusFilter(v);
                setPage(1);
              }}
            >
              <SelectTrigger aria-label="Status filter" className="w-full">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {["ALL", "PENDING", "ACTIVE", "SUSPENDED", "INACTIVE"].map((k) => (
                  <SelectItem key={k} value={k}>{k === "ALL" ? "All statuses" : STATUS_TEXT[k]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {isAdmin && (
            <div>
              <Label className="mb-1.5 block text-xs font-semibold text-foreground/80">District</Label>
              <Select
                value={districtFilter}
                onValueChange={(v) => {
                  setDistrictFilter(v);
                  setPage(1);
                }}
              >
                <SelectTrigger aria-label="District filter" className="w-full">
                  <SelectValue placeholder="All districts" />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  <SelectItem value="ALL">All districts</SelectItem>
                  {geo.map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </div>

      {loading && !data ? (
        <Spinner />
      ) : !data || items.length === 0 ? (
        <EmptyState
          icon={Sprout}
          title={search || statusFilter !== "ALL" || (isAdmin && districtFilter !== "ALL") ? "No volunteers match these filters" : "No volunteers yet"}
          hint={
            search || statusFilter !== "ALL" || (isAdmin && districtFilter !== "ALL")
              ? "Try adjusting the search or filters."
              : "Volunteers will appear here as they register and are approved."
          }
        />
      ) : (
        <div className="rounded-xl border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead>
                <tr className="border-b bg-secondary/50 text-[11px] uppercase tracking-wide text-muted-foreground">
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Volunteer</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Category</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Village / District</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Status</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 text-right font-semibold">Verified activities</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Joined</th>
                  {isAdmin && <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 text-end font-semibold">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {items.map((v, i) => (
                  <tr key={v.id} className={cn("border-b border-border/60 last:border-0", i % 2 === 1 && "bg-secondary/20")}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-foreground">{v.fullName}</p>
                      <p className="font-mono text-[11px] text-muted-foreground">{v.volunteerCode ?? "—"}</p>
                    </td>
                    <td className="px-4 py-3 text-foreground/75">{v.category ?? "—"}</td>
                    <td className="px-4 py-3 text-foreground/75">
                      <p>{v.village ?? "—"}</p>
                      <p className="text-xs text-muted-foreground">{v.district?.name ?? ""}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground/85">
                        <span className={cn("h-2 w-2 rounded-full", STATUS_DOTS[v.status] ?? "bg-slate-400")} />
                        {STATUS_TEXT[v.status] ?? v.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-bold text-foreground">{v.verifiedActivities.toLocaleString()}</td>
                    <td className="px-4 py-3 tabular-nums text-foreground/70">
                      {new Date(v.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-3 text-end">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          {v.status === "PENDING" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 rounded-full"
                              disabled={busyId === v.id}
                              onClick={() => patchUser(v.id, { status: "ACTIVE" }, `${v.fullName} approved`, v.fullName)}
                            >
                              Approve
                            </Button>
                          )}
                          {v.status === "ACTIVE" && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 rounded-full text-red-700 hover:bg-red-50 hover:text-red-800"
                                disabled={busyId === v.id}
                                onClick={() => {
                                  if (confirm(`Suspend ${v.fullName}'s account? They will no longer be able to sign in.`)) {
                                    patchUser(v.id, { status: "SUSPENDED" }, `${v.fullName} suspended`, v.fullName);
                                  }
                                }}
                              >
                                Suspend
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 rounded-full"
                                disabled={busyId === v.id}
                                onClick={() => {
                                  if (confirm(`Mark ${v.fullName} as inactive? They keep their history but lose access.`)) {
                                    patchUser(v.id, { status: "INACTIVE" }, `${v.fullName} set to inactive`, v.fullName);
                                  }
                                }}
                              >
                                Set inactive
                              </Button>
                            </>
                          )}
                          {(v.status === "SUSPENDED" || v.status === "INACTIVE") && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 rounded-full"
                              disabled={busyId === v.id}
                              onClick={() => patchUser(v.id, { status: "ACTIVE" }, `${v.fullName} re-activated`, v.fullName)}
                            >
                              Re-activate
                            </Button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t px-4 py-3">
            <p className="text-xs text-muted-foreground">
              Page {data.page} of {totalPages} • {data.total.toLocaleString()} volunteers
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

      {isCoordinator && (
        <p className="text-center text-xs text-muted-foreground">
          Coordinator accounts have read-only volunteer management — approvals and suspensions are handled by administrators.
        </p>
      )}
    </div>
  );
}

export { VolunteersView };
export default VolunteersView;

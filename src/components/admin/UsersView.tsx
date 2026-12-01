"use client";

import { useCallback, useEffect, useState } from "react";
import { MoreHorizontal, Search, ShieldAlert, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { api, qs, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { Spinner, EmptyState } from "@/components/shared/Primitives";
import { RoleBadge } from "@/components/shared/Badges";
import { GeographySelect, GeoValue } from "@/components/shared/GeographySelect";
import { ROLE_LABELS } from "@/lib/constants";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface UserItem {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  role: string;
  status: string;
  volunteerCode: string | null;
  village: string | null;
  category: string | null;
  skills: string | null;
  canVerify: boolean;
  createdAt: string;
  verifiedActivities: number;
  district?: { id: string; name: string } | null;
  assignedDistrict?: { id: string; name: string } | null;
  assignedTehsil?: { id: string; name: string } | null;
  assignedUc?: { id: string; name: string } | null;
}

interface UsersResp { total: number; page: number; pageSize: number; items: UserItem[] }

const STATUS_DOTS: Record<string, string> = {
  PENDING: "bg-amber-500",
  ACTIVE: "bg-emerald-600",
  SUSPENDED: "bg-red-500",
  INACTIVE: "bg-slate-400",
};

const STATUS_TEXT: Record<string, string> = {
  PENDING: "Pending approval",
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
  INACTIVE: "Inactive",
};

function initials(name: string): string {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

function UsersView() {
  const { user } = useAppStore();
  const isSuper = user?.role === "SUPER_ADMIN";
  const isAdmin = user?.role === "SUPER_ADMIN" || user?.role === "DISTRICT_ADMIN";

  const [data, setData] = useState<UsersResp | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  // change-role dialog
  const [roleTarget, setRoleTarget] = useState<UserItem | null>(null);
  const [roleValue, setRoleValue] = useState("VOLUNTEER");

  // jurisdiction dialog
  const [jurisTarget, setJurisTarget] = useState<UserItem | null>(null);
  const [jurisGeo, setJurisGeo] = useState<GeoValue>({});
  const [jurisCanVerify, setJurisCanVerify] = useState(false);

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
    if (!isAdmin) return;
    setLoading(true);
    try {
      const res = await api.get<UsersResp>(`/api/users${qs({
        page,
        pageSize,
        role: roleFilter,
        status: statusFilter,
        search: search || undefined,
      })}`);
      setData(res);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not load users");
    } finally {
      setLoading(false);
    }
  }, [isAdmin, page, roleFilter, statusFilter, search]);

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

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <h1 className="t-page text-foreground">User Management</h1>
        <EmptyState
          icon={ShieldAlert}
          title="User management is restricted to administrators"
          hint="Coordinators can manage volunteers from the Volunteer Management section instead."
        />
      </div>
    );
  }

  function openRole(u: UserItem) {
    setRoleTarget(u);
    setRoleValue(u.role);
  }

  function openJurisdiction(u: UserItem) {
    setJurisTarget(u);
    setJurisGeo({
      districtId: u.assignedDistrict?.id ?? undefined,
      tehsilId: u.assignedTehsil?.id ?? undefined,
      unionCouncilId: u.assignedUc?.id ?? undefined,
    });
    setJurisCanVerify(u.canVerify);
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="t-page text-foreground">User Management</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {data ? `${data.total.toLocaleString()} account${data.total === 1 ? "" : "s"}` : "Accounts"} in your jurisdiction — approve registrations, manage roles and assignments
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-xl border bg-card p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="user-search" className="mb-1.5 block text-xs font-semibold text-foreground/80">Search</Label>
            <div className="relative">
              <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="user-search"
                placeholder="Name, email, phone or code"
                className="ps-9"
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
              />
            </div>
          </div>
          <div>
            <Label className="mb-1.5 block text-xs font-semibold text-foreground/80">Role</Label>
            <Select
              value={roleFilter}
              onValueChange={(v) => {
                setRoleFilter(v);
                setPage(1);
              }}
            >
              <SelectTrigger aria-label="Role filter" className="w-full">
                <SelectValue placeholder="All roles" />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                <SelectItem value="ALL">All roles</SelectItem>
                {Object.entries(ROLE_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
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
        </div>
      </div>

      {loading && !data ? (
        <Spinner />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          icon={UserRound}
          title={search || roleFilter !== "ALL" || statusFilter !== "ALL" ? "No users match these filters" : "No users yet"}
          hint={search || roleFilter !== "ALL" || statusFilter !== "ALL" ? "Try adjusting the search or filters." : "Accounts will appear here as people register."}
        />
      ) : (
        <div className="rounded-xl border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead>
                <tr className="border-b bg-secondary/50 text-[11px] uppercase tracking-wide text-muted-foreground">
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">User</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Contact</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Role</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Status</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Code</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">District</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 text-right font-semibold">Verified</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Joined</th>
                  <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 text-end font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((u, i) => {
                  const isSelf = u.id === user?.id;
                  const hiddenRow = user?.role === "DISTRICT_ADMIN" && u.role === "SUPER_ADMIN";
                  const showMenu = !isSelf && !hiddenRow;
                  return (
                    <tr key={u.id} className={cn("border-b border-border/60 last:border-0", i % 2 === 1 && "bg-secondary/20")}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-bold text-primary">
                            {initials(u.fullName)}
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">
                              {u.fullName}
                              {isSelf && <span className="ms-1.5 text-[10px] font-bold text-muted-foreground">(you)</span>}
                            </p>
                            {u.category && <p className="text-[11px] text-muted-foreground">{u.category}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-foreground/75">
                        <p className="truncate">{u.email ?? "—"}</p>
                        <p className="text-xs tabular-nums text-muted-foreground">{u.phone ?? ""}</p>
                      </td>
                      <td className="px-4 py-3"><RoleBadge role={u.role} /></td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground/85">
                          <span className={cn("h-2 w-2 rounded-full", STATUS_DOTS[u.status] ?? "bg-slate-400")} />
                          {STATUS_TEXT[u.status] ?? u.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-foreground/70">{u.volunteerCode ?? "—"}</td>
                      <td className="px-4 py-3 text-foreground/75">{u.district?.name ?? "—"}</td>
                      <td className="px-4 py-3 text-right tabular-nums font-bold text-foreground">{u.verifiedActivities.toLocaleString()}</td>
                      <td className="px-4 py-3 tabular-nums text-foreground/70">
                        {new Date(u.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      <td className="px-4 py-3 text-end">
                        {showMenu ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Actions for ${u.fullName}`} disabled={busyId === u.id}>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                              <DropdownMenuLabel>{u.fullName}</DropdownMenuLabel>
                              {u.status === "PENDING" && (
                                <DropdownMenuItem onClick={() => patchUser(u.id, { status: "ACTIVE" }, `${u.fullName} approved`, u.fullName)}>
                                  Approve registration
                                </DropdownMenuItem>
                              )}
                              {u.status === "ACTIVE" && (
                                <DropdownMenuItem
                                  onClick={() => {
                                    if (confirm(`Suspend ${u.fullName}'s account? They will no longer be able to sign in.`)) {
                                      patchUser(u.id, { status: "SUSPENDED" }, `${u.fullName} suspended`, u.fullName);
                                    }
                                  }}
                                  className="text-red-700 focus:text-red-700"
                                >
                                  Suspend account
                                </DropdownMenuItem>
                              )}
                              {(u.status === "SUSPENDED" || u.status === "INACTIVE") && (
                                <DropdownMenuItem onClick={() => patchUser(u.id, { status: "ACTIVE" }, `${u.fullName} re-activated`, u.fullName)}>
                                  Re-activate account
                                </DropdownMenuItem>
                              )}
                              {u.status === "ACTIVE" && (
                                <DropdownMenuItem
                                  onClick={() => {
                                    if (confirm(`Mark ${u.fullName} as inactive? They keep their history but lose access.`)) {
                                      patchUser(u.id, { status: "INACTIVE" }, `${u.fullName} set to inactive`, u.fullName);
                                    }
                                  }}
                                >
                                  Set inactive
                                </DropdownMenuItem>
                              )}
                              {isSuper && <DropdownMenuSeparator />}
                              {isSuper && (
                                <DropdownMenuItem onClick={() => openRole(u)}>Change role</DropdownMenuItem>
                              )}
                              {isSuper && (u.role === "DISTRICT_ADMIN" || u.role === "COORDINATOR") && (
                                <DropdownMenuItem onClick={() => openJurisdiction(u)}>Assign jurisdiction</DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : (
                          <span className="text-xs text-muted-foreground">{isSelf ? "—" : "No actions"}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t px-4 py-3">
            <p className="text-xs text-muted-foreground">
              Page {data.page} of {totalPages} • {data.total.toLocaleString()} users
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

      {/* Change role dialog */}
      <Dialog open={!!roleTarget} onOpenChange={(v) => !v && setRoleTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change role</DialogTitle>
            <DialogDescription>
              Set the platform role for {roleTarget?.fullName}. Role changes apply immediately.
            </DialogDescription>
          </DialogHeader>
          <div>
            <Label className="mb-1.5 block text-xs font-semibold text-foreground/80">Role</Label>
            <Select value={roleValue} onValueChange={setRoleValue}>
              <SelectTrigger aria-label="New role" className="w-full">
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {Object.entries(ROLE_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRoleTarget(null)}>Cancel</Button>
            <Button
              disabled={busyId === roleTarget?.id}
              onClick={async () => {
                if (!roleTarget) return;
                if (confirm(`Change ${roleTarget.fullName}'s role to ${ROLE_LABELS[roleValue]}?`)) {
                  await patchUser(roleTarget.id, { role: roleValue }, `Role updated for ${roleTarget.fullName}`, roleTarget.fullName);
                  setRoleTarget(null);
                }
              }}
            >
              Save role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign jurisdiction dialog */}
      <Dialog open={!!jurisTarget} onOpenChange={(v) => !v && setJurisTarget(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Assign jurisdiction</DialogTitle>
            <DialogDescription>
              Scope {jurisTarget?.fullName}&apos;s oversight to a district, tehsil or union council. Applies to {jurisTarget?.role === "COORDINATOR" ? "coordinator" : "district administrator"} duties.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <GeographySelect value={jurisGeo} onChange={setJurisGeo} />
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full"
              onClick={() => setJurisGeo({})}
            >
              Clear assignment (platform-wide)
            </Button>
            <div className="flex items-center justify-between rounded-lg border bg-secondary/40 p-3">
              <div>
                <Label htmlFor="can-verify" className="text-sm font-semibold">Verification permission</Label>
                <p className="text-xs text-muted-foreground">Allow this user to review and verify activities</p>
              </div>
              <Switch id="can-verify" checked={jurisCanVerify} onCheckedChange={setJurisCanVerify} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setJurisTarget(null)}>Cancel</Button>
            <Button
              disabled={busyId === jurisTarget?.id}
              onClick={async () => {
                if (!jurisTarget) return;
                await patchUser(
                  jurisTarget.id,
                  {
                    assignedDistrictId: jurisGeo.districtId ?? null,
                    assignedTehsilId: jurisGeo.tehsilId ?? null,
                    assignedUcId: jurisGeo.unionCouncilId ?? null,
                    canVerify: jurisCanVerify,
                  },
                  `Jurisdiction updated for ${jurisTarget.fullName}`,
                  jurisTarget.fullName
                );
                setJurisTarget(null);
              }}
            >
              Save assignment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {data && data.total === 0 && roleFilter !== "ALL" && (
        <p className="text-center text-xs text-muted-foreground">
          Tip: <Badge variant="outline">SUPER_ADMIN</Badge> accounts are only visible to super admins.
        </p>
      )}
    </div>
  );
}

export { UsersView };
export default UsersView;

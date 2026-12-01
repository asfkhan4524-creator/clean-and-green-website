"use client";

import { useCallback, useEffect, useState } from "react";
import { Calendar, Info, MapPin, Megaphone, MoreHorizontal, Pencil, Plus, Trash2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { api, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { Spinner, EmptyState } from "@/components/shared/Primitives";
import { CampaignStatusBadge } from "@/components/shared/Badges";
import { toast } from "sonner";

interface CategoryDTO { id: string; name: string; color: string | null }
interface CoordinatorDTO { id: string; fullName: string }

interface CampaignDTO {
  id: string;
  title: string;
  description: string;
  objectives: string | null;
  startDate: string;
  endDate: string;
  location: string | null;
  targetParticipants: number;
  status: string;
  isPublic: boolean;
  category?: CategoryDTO | null;
  pillar?: { id: string; title: string } | null;
  coordinator?: { id: string; fullName: string } | null;
  _count: { registrations: number; activities: number };
}

interface CampaignForm {
  title: string;
  description: string;
  objectives: string;
  categoryId: string;
  startDate: string;
  endDate: string;
  location: string;
  targetParticipants: string;
  coordinatorId: string;
  status: string;
  isPublic: boolean;
}

const EMPTY_FORM: CampaignForm = {
  title: "", description: "", objectives: "", categoryId: "ALL", startDate: "", endDate: "",
  location: "", targetParticipants: "", coordinatorId: "ALL", status: "PLANNED", isPublic: true,
};

function fmtDate(d: string): string {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function CampaignsAdminView() {
  const { user } = useAppStore();
  const isSuper = user?.role === "SUPER_ADMIN";
  const isAdmin = user?.role === "SUPER_ADMIN" || user?.role === "DISTRICT_ADMIN";

  const [campaigns, setCampaigns] = useState<CampaignDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [coordinators, setCoordinators] = useState<CoordinatorDTO[]>([]);

  const [dlg, setDlg] = useState<{ mode: "create" | "edit"; id?: string } | null>(null);
  const [form, setForm] = useState<CampaignForm>(EMPTY_FORM);

  const load = useCallback(async () => {
    try {
      const res = await api.get<{ campaigns: CampaignDTO[] }>("/api/campaigns");
      setCampaigns(res.campaigns);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not load campaigns");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!isAdmin) return;
    api.get<{ pillars: { categories: CategoryDTO[] }[] }>("/api/pillars")
      .then((d) => setCategories(d.pillars.flatMap((p) => p.categories)))
      .catch(() => undefined);
    api.get<{ items: CoordinatorDTO[] }>("/api/users?scope=staff&role=COORDINATOR&pageSize=50")
      .then((d) => setCoordinators(d.items))
      .catch(() => undefined);
  }, [isAdmin]);

  async function patchStatus(c: CampaignDTO, status: string) {
    setBusyId(c.id);
    try {
      await api.patch("/api/campaigns", { id: c.id, status });
      toast.success(`"${c.title}" ${status === "ACTIVE" ? "activated" : status === "COMPLETED" ? "marked as completed" : "cancelled"}`);
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not update campaign");
    } finally {
      setBusyId(null);
    }
  }

  async function removeCampaign(c: CampaignDTO) {
    if (!confirm(`Delete "${c.title}"? Campaigns with recorded activities are cancelled instead of deleted.`)) return;
    setBusyId(c.id);
    try {
      const res = await api.delete<{ cancelled?: boolean; deleted?: boolean }>("/api/campaigns", { id: c.id });
      if (res?.cancelled) {
        toast.info(`"${c.title}" has recorded activities — it was marked as Cancelled instead of deleted`);
      } else {
        toast.success(`"${c.title}" deleted`);
      }
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not delete campaign");
    } finally {
      setBusyId(null);
    }
  }

  function openCreate() {
    setForm(EMPTY_FORM);
    setDlg({ mode: "create" });
  }

  function openEdit(c: CampaignDTO) {
    setForm({
      title: c.title,
      description: c.description,
      objectives: c.objectives ?? "",
      categoryId: "ALL",
      startDate: c.startDate.slice(0, 10),
      endDate: c.endDate.slice(0, 10),
      location: c.location ?? "",
      targetParticipants: String(c.targetParticipants ?? 0),
      coordinatorId: c.coordinator?.id ?? "ALL",
      status: c.status,
      isPublic: c.isPublic,
    });
    setDlg({ mode: "edit", id: c.id });
  }

  async function save() {
    if (!dlg) return;
    const title = form.title.trim();
    const description = form.description.trim();
    if (title.length < 5) {
      toast.error("Campaign title must be at least 5 characters");
      return;
    }
    if (description.length < 20) {
      toast.error("Please describe the campaign (at least 20 characters)");
      return;
    }
    if (!form.startDate || !form.endDate) {
      toast.error("Please provide start and end dates");
      return;
    }
    if (new Date(form.endDate) <= new Date(form.startDate)) {
      toast.error("End date must be after the start date");
      return;
    }
    setBusyId("dialog");
    try {
      const body: Record<string, unknown> = {
        title,
        description,
        objectives: form.objectives.trim(),
        startDate: form.startDate,
        endDate: form.endDate,
        location: form.location.trim(),
        targetParticipants: Number(form.targetParticipants) || 0,
        coordinatorId: form.coordinatorId === "ALL" ? null : form.coordinatorId,
        status: form.status,
        isPublic: form.isPublic,
      };
      if (dlg.mode === "create") {
        if (form.categoryId !== "ALL") body.categoryId = form.categoryId;
        await api.post("/api/campaigns", body);
        toast.success(`Campaign "${title}" created — active volunteers are notified`);
      } else {
        await api.patch("/api/campaigns", { ...body, id: dlg.id });
        toast.success(`Campaign "${title}" updated`);
      }
      setDlg(null);
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not save campaign");
    } finally {
      setBusyId(null);
    }
  }

  const editTarget = campaigns.find((c) => c.id === dlg?.id);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-page text-foreground">Campaign Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Division-wide environmental campaigns — volunteers join and log activities against them
          </p>
        </div>
        {isAdmin && (
          <Button className="rounded-full" onClick={openCreate} aria-label="Create campaign">
            <Plus className="h-4 w-4" /> Create campaign
          </Button>
        )}
      </div>

      {!isAdmin && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#D8B34A]/40 bg-[#D8B34A]/10 p-4 text-sm text-foreground/85">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B98A1F]" />
          <p>
            You have read-only access — campaigns are created and managed by district administrators and the super admin.
          </p>
        </div>
      )}

      {loading && campaigns.length === 0 ? (
        <Spinner />
      ) : campaigns.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No campaigns yet"
          hint={isAdmin ? "Create the first campaign to mobilize volunteers around a goal." : "Campaigns created by administrators will appear here."}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {campaigns.map((c) => {
            const pct = c.targetParticipants > 0 ? Math.min(100, Math.round((c._count.registrations / c.targetParticipants) * 100)) : 0;
            return (
              <div key={c.id} className="card-hover flex flex-col rounded-xl border bg-card p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="leading-snug font-extrabold text-foreground">{c.title}</h2>
                    <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                      {fmtDate(c.startDate)} — {fmtDate(c.endDate)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <CampaignStatusBadge status={c.status} />
                    <Badge variant="outline" className="bg-muted text-[10px] font-semibold text-muted-foreground">
                      {c.isPublic ? "Public" : "Unlisted"}
                    </Badge>
                  </div>
                </div>

                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{c.description}</p>

                <div className="mt-3 space-y-1.5 text-xs text-foreground/75">
                  {c.location && (
                    <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-primary" /> {c.location}</p>
                  )}
                  <p className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-primary" /> {c.category?.name ?? "No category"}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-primary" /> {c.coordinator?.fullName ?? "No coordinator assigned"}
                  </p>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                    <span>Participation</span>
                    <span className="tabular-nums">{c._count.registrations.toLocaleString()} / {c.targetParticipants.toLocaleString()} joined</span>
                  </div>
                  <Progress value={pct} className="mt-1.5 h-2" aria-label={`Participation ${pct}%`} />
                  <p className="mt-1.5 text-[11px] tabular-nums text-muted-foreground">
                    {c._count.activities.toLocaleString()} activities logged
                  </p>
                </div>

                {isAdmin && (
                  <div className="mt-4 flex justify-end border-t pt-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Actions for ${c.title}`} disabled={busyId === c.id}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-52">
                        {c.status !== "ACTIVE" && (
                          <DropdownMenuItem onClick={() => patchStatus(c, "ACTIVE")}>Activate</DropdownMenuItem>
                        )}
                        {c.status !== "COMPLETED" && (
                          <DropdownMenuItem onClick={() => patchStatus(c, "COMPLETED")}>Mark complete</DropdownMenuItem>
                        )}
                        {c.status !== "CANCELLED" && (
                          <DropdownMenuItem className="text-red-700 focus:text-red-700" onClick={() => patchStatus(c, "CANCELLED")}>
                            Cancel campaign
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => openEdit(c)}>
                          <Pencil className="h-3.5 w-3.5" /> Edit details
                        </DropdownMenuItem>
                        {isSuper && (
                          <DropdownMenuItem className="text-red-700 focus:text-red-700" onClick={() => removeCampaign(c)}>
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create / edit dialog */}
      <Dialog open={!!dlg} onOpenChange={(v) => !v && setDlg(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto custom-scrollbar sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{dlg?.mode === "create" ? "Create campaign" : "Edit campaign"}</DialogTitle>
            <DialogDescription>
              {dlg?.mode === "create"
                ? "Announce a time-bound environmental campaign. Active volunteers are notified when it is created."
                : editTarget
                  ? `Editing "${editTarget.title}". ${editTarget.category ? `Category: ${editTarget.category.name} (set at creation).` : ""}`
                  : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label htmlFor="cmp-title" className="mb-1.5 block text-xs font-semibold text-foreground/80">Title *</Label>
              <Input id="cmp-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Monsoon Plantation Drive 2025" />
            </div>
            <div>
              <Label htmlFor="cmp-desc" className="mb-1.5 block text-xs font-semibold text-foreground/80">Description * (min 20 characters)</Label>
              <Textarea id="cmp-desc" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="cmp-obj" className="mb-1.5 block text-xs font-semibold text-foreground/80">Objectives</Label>
              <Textarea id="cmp-obj" rows={2} value={form.objectives} onChange={(e) => setForm({ ...form, objectives: e.target.value })} placeholder="Measurable goals for this campaign" />
            </div>
            {dlg?.mode === "create" ? (
              <div>
                <Label className="mb-1.5 block text-xs font-semibold text-foreground/80">Category</Label>
                <Select value={form.categoryId} onValueChange={(v) => setForm({ ...form, categoryId: v })}>
                  <SelectTrigger aria-label="Category" className="w-full">
                    <SelectValue placeholder="No category" />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    <SelectItem value="ALL">No category</SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <p className="rounded-lg border bg-secondary/40 p-2.5 text-xs text-muted-foreground">
                Category: {editTarget?.category?.name ?? "none"} — categories are fixed after creation.
              </p>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="cmp-start" className="mb-1.5 block text-xs font-semibold text-foreground/80">Start date *</Label>
                <Input id="cmp-start" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="cmp-end" className="mb-1.5 block text-xs font-semibold text-foreground/80">End date * (after start)</Label>
                <Input id="cmp-end" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
              </div>
            </div>
            <div>
              <Label htmlFor="cmp-loc" className="mb-1.5 block text-xs font-semibold text-foreground/80">Location</Label>
              <Input id="cmp-loc" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. All tehsils of Malakand" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="cmp-target" className="mb-1.5 block text-xs font-semibold text-foreground/80">Target participants</Label>
                <Input id="cmp-target" type="number" min={0} value={form.targetParticipants} onChange={(e) => setForm({ ...form, targetParticipants: e.target.value })} placeholder="500" />
              </div>
              <div>
                <Label className="mb-1.5 block text-xs font-semibold text-foreground/80">Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger aria-label="Campaign status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PLANNED">Planned</SelectItem>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                    <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label className="mb-1.5 block text-xs font-semibold text-foreground/80">Coordinator (optional)</Label>
              <Select value={form.coordinatorId} onValueChange={(v) => setForm({ ...form, coordinatorId: v })}>
                <SelectTrigger aria-label="Coordinator" className="w-full">
                  <SelectValue placeholder="No coordinator" />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  <SelectItem value="ALL">No coordinator</SelectItem>
                  {coordinators.map((co) => (
                    <SelectItem key={co.id} value={co.id}>{co.fullName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between rounded-lg border bg-secondary/40 p-3">
              <div>
                <Label htmlFor="cmp-public" className="text-sm font-semibold">Visible on public website</Label>
                <p className="text-xs text-muted-foreground">Public campaigns appear to visitors and can be joined by volunteers</p>
              </div>
              <Switch id="cmp-public" checked={form.isPublic} onCheckedChange={(v) => setForm({ ...form, isPublic: v })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDlg(null)}>Cancel</Button>
            <Button onClick={save} disabled={busyId === "dialog"}>{busyId === "dialog" ? "Saving…" : dlg?.mode === "create" ? "Create campaign" : "Save changes"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export { CampaignsAdminView };
export default CampaignsAdminView;

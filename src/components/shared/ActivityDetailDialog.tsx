"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  Calendar, Clock, MapPin, Users, User, Sprout, Recycle, Sparkles, Ruler, Landmark, Trash2, Check, X, PencilLine, SendHorizonal,
} from "lucide-react";
import { api, ApiClientError } from "@/lib/client/api";
import { StatusBadge } from "@/components/shared/Badges";
import { Spinner } from "@/components/shared/Primitives";
import { PhotoUploader } from "@/components/shared/PhotoUploader";
import { GeographySelect, GeoValue } from "@/components/shared/GeographySelect";
import type { PhotoItem } from "@/lib/client/image";
import { IMPACT_FIELD_LABELS, MEASUREMENT_FIELDS } from "@/lib/constants";

interface ActivityDetail {
  id: string;
  code: string;
  title: string;
  categoryId: string;
  description: string;
  date: string;
  startTime: string | null;
  endTime: string | null;
  durationHours: number | null;
  districtId: string;
  tehsilId: string;
  unionCouncilId: string;
  village: string | null;
  locationDetails: string | null;
  lat: number | null;
  lng: number | null;
  participants: number;
  organizer: string | null;
  status: string;
  treesPlanted: number | null;
  treesSurviving: number | null;
  wasteCollectedKg: number | null;
  wasteRecycledKg: number | null;
  locationsCleaned: number | null;
  areaCleanedSqm: number | null;
  awarenessSessions: number | null;
  volunteerHours: number | null;
  rejectionReason: string | null;
  correctionNote: string | null;
  reviewNotes: string | null;
  campaignId: string | null;
  campaign?: { id: string; title: string } | null;
  category: { id: string; name: string; color: string | null; icon?: string };
  district?: { id: string; name: string };
  tehsil?: { id: string; name: string };
  unionCouncil?: { id: string; name: string };
  user?: { id: string; fullName: string; volunteerCode: string | null };
  photos: { id: string; type: string; caption: string | null }[];
  verifications: {
    id: string; action: string; comment: string | null; createdAt: string;
    reviewer: { id: string; fullName: string; role: string };
  }[];
}

const ACTION_LABELS: Record<string, string> = {
  SUBMITTED: "Submitted", APPROVED: "Approved", REJECTED: "Rejected",
  REQUEST_CORRECTION: "Correction requested", RESUBMITTED: "Resubmitted",
  UNDER_REVIEW: "Under review", DRAFT_CREATED: "Draft created",
};

export function ActivityDetailDialog({
  activityId, open, onOpenChange, onChanged,
}: {
  activityId: string | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onChanged?: () => void;
}) {
  const [data, setData] = useState<ActivityDetail | null>(null);
  const [permissions, setPermissions] = useState<{ canEdit: boolean; canReview: boolean }>({ canEdit: false, canReview: false });
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("details");

  // edit form state
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<any>({});
  const [photos, setPhotos] = useState<PhotoItem[]>([]);

  // review state
  const [reviewComment, setReviewComment] = useState("");
  const [lightbox, setLightbox] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!activityId || !open) return;
    setLoading(true);
    try {
      const res = await api.get<{ activity: ActivityDetail; permissions: { canEdit: boolean; canReview: boolean } }>(`/api/activities/${activityId}`);
      setData(res.activity);
      setPermissions(res.permissions);
      setForm({
        title: res.activity.title,
        categoryId: res.activity.categoryId,
        description: res.activity.description,
        date: res.activity.date.slice(0, 10),
        startTime: res.activity.startTime ?? "",
        endTime: res.activity.endTime ?? "",
        durationHours: res.activity.durationHours ?? "",
        village: res.activity.village ?? "",
        locationDetails: res.activity.locationDetails ?? "",
        lat: res.activity.lat ?? "",
        lng: res.activity.lng ?? "",
        participants: res.activity.participants,
        organizer: res.activity.organizer ?? "",
        treesPlanted: res.activity.treesPlanted ?? "",
        treesSurviving: res.activity.treesSurviving ?? "",
        wasteCollectedKg: res.activity.wasteCollectedKg ?? "",
        wasteRecycledKg: res.activity.wasteRecycledKg ?? "",
        locationsCleaned: res.activity.locationsCleaned ?? "",
        areaCleanedSqm: res.activity.areaCleanedSqm ?? "",
        awarenessSessions: res.activity.awarenessSessions ?? "",
        volunteerHours: res.activity.volunteerHours ?? "",
        districtId: res.activity.districtId,
        tehsilId: res.activity.tehsilId,
        unionCouncilId: res.activity.unionCouncilId,
      });
      setPhotos(res.activity.photos.map((p) => ({ id: p.id, type: p.type as PhotoItem["type"], dataUrl: `/api/photos/${p.id}`, caption: p.caption ?? undefined, existing: true })));
      setTab("details");
      setEditing(false);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not load activity");
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  }, [activityId, open, onOpenChange]);

  useEffect(() => {
    load();
  }, [load]);

  if (!open) return null;

  async function saveEdits() {
    if (!data) return;
    setBusy(true);
    try {
      const body: any = { ...form };
      body.date = new Date(form.date).toISOString();
      body.photos = photos;
      await api.put(`/api/activities/${data.id}`, body);
      toast.success("Activity updated");
      await load();
      onChanged?.();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Update failed");
    } finally {
      setBusy(false);
    }
  }

  async function resubmit() {
    if (!data) return;
    setBusy(true);
    try {
      await api.post(`/api/activities/${data.id}/submit`);
      toast.success("Submitted for verification");
      await load();
      onChanged?.();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Submit failed");
    } finally {
      setBusy(false);
    }
  }

  async function del() {
    if (!data) return;
    if (!confirm("Delete this activity record? This cannot be undone.")) return;
    setBusy(true);
    try {
      await api.delete(`/api/activities/${data.id}`);
      toast.success("Activity deleted");
      onOpenChange(false);
      onChanged?.();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  }

  async function review(action: string) {
    if (!data) return;
    if ((action === "REJECT" || action === "REQUEST_CORRECTION") && reviewComment.trim().length < 10) {
      toast.error("Please write a clear reason (at least 10 characters)");
      return;
    }
    setBusy(true);
    try {
      await api.post(`/api/activities/${data.id}/review`, { action, comment: reviewComment.trim() });
      toast.success(
        action === "APPROVE" ? "Activity verified and added to official statistics"
          : action === "REJECT" ? "Activity rejected"
          : action === "REQUEST_CORRECTION" ? "Correction requested from the volunteer"
          : "Activity moved to review"
      );
      setReviewComment("");
      await load();
      onChanged?.();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Review action failed");
    } finally {
      setBusy(false);
    }
  }

  const impactRows = data ? [
    { icon: Users, label: "Participants", value: data.participants },
    { icon: Sprout, label: IMPACT_FIELD_LABELS.treesPlanted, value: data.treesPlanted },
    { icon: Sprout, label: IMPACT_FIELD_LABELS.treesSurviving, value: data.treesSurviving },
    { icon: Trash2, label: IMPACT_FIELD_LABELS.wasteCollectedKg, value: data.wasteCollectedKg },
    { icon: Recycle, label: IMPACT_FIELD_LABELS.wasteRecycledKg, value: data.wasteRecycledKg },
    { icon: MapPin, label: IMPACT_FIELD_LABELS.locationsCleaned, value: data.locationsCleaned },
    { icon: Ruler, label: IMPACT_FIELD_LABELS.areaCleanedSqm, value: data.areaCleanedSqm },
    { icon: Sparkles, label: IMPACT_FIELD_LABELS.awarenessSessions, value: data.awarenessSessions },
    { icon: Clock, label: IMPACT_FIELD_LABELS.volunteerHours, value: data.volunteerHours },
  ].filter((r) => r.value !== null && r.value !== undefined) : [];

  const photosByType = (type: string) => data?.photos.filter((p) => p.type === type) ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto custom-scrollbar sm:max-w-3xl">
        {loading && <Spinner />}
        {!loading && data && (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={data.status} />
                <Badge variant="outline" className="border-border bg-muted text-xs font-semibold" style={{ color: data.category.color ?? "#087F5B" }}>
                  {data.category.name}
                </Badge>
                <span className="text-xs font-mono text-muted-foreground">{data.code}</span>
              </div>
              <DialogTitle className="mt-1 text-xl leading-snug">{data.title}</DialogTitle>
              <DialogDescription>
                {data.district?.name} / {data.tehsil?.name} / {data.unionCouncil?.name}
                {data.village ? ` — ${data.village}` : ""}
              </DialogDescription>
            </DialogHeader>

            {(data.status === "REJECTED" || data.status === "CORRECTION") && (
              <div className={`rounded-lg border p-3 text-sm ${data.status === "REJECTED" ? "border-red-200 bg-red-50 text-red-900" : "border-orange-200 bg-orange-50 text-orange-900"}`}>
                <p className="font-bold">{data.status === "REJECTED" ? "Reviewer feedback (rejected):" : "Correction requested:"}</p>
                <p className="mt-1">{data.rejectionReason ?? data.correctionNote}</p>
              </div>
            )}
            {data.status === "VERIFIED" && data.reviewNotes && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
                <p className="font-bold">Verified:</p>
                <p className="mt-1">{data.reviewNotes}</p>
              </div>
            )}

            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="w-full justify-start overflow-x-auto">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="photos">Photographs ({data.photos.length})</TabsTrigger>
                <TabsTrigger value="trail">Review trail</TabsTrigger>
                {permissions.canEdit && <TabsTrigger value="edit">Edit</TabsTrigger>}
                {permissions.canReview && <TabsTrigger value="review" className="text-primary">Review</TabsTrigger>}
              </TabsList>

              <TabsContent value="details" className="space-y-4 pt-2">
                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">{data.description}</p>
                <div className="grid gap-3 text-sm sm:grid-cols-2">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4 text-primary" />
                    {new Date(data.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                    {data.startTime ? ` · ${data.startTime}${data.endTime ? `–${data.endTime}` : ""}` : ""}
                  </div>
                  {data.durationHours && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4 text-primary" /> {data.durationHours} hours
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4 text-primary" />
                    {data.locationDetails ?? "Public location"} {data.lat != null && data.lng != null ? `(GPS ${data.lat.toFixed(4)}, ${data.lng.toFixed(4)})` : ""}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <User className="h-4 w-4 text-primary" />
                    {data.user?.fullName ?? "—"} {data.user?.volunteerCode ? <span className="font-mono text-xs">({data.user.volunteerCode})</span> : null}
                  </div>
                  {data.organizer && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Landmark className="h-4 w-4 text-primary" /> Organized by {data.organizer}
                    </div>
                  )}
                  {data.campaign && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Sparkles className="h-4 w-4 text-[#D8B34A]" /> Campaign: {data.campaign.title}
                    </div>
                  )}
                </div>
                <Separator />
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Impact measurements</p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {impactRows.map((r, i) => (
                      <div key={i} className="rounded-lg border bg-secondary/40 p-2.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                          <r.icon className="h-3.5 w-3.5 text-primary" /> {r.label}
                        </div>
                        <p className="mt-1 text-lg font-extrabold tabular-nums">{r.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="photos" className="pt-2">
                <div className="space-y-4">
                  {["BEFORE", "DURING", "AFTER", "OTHER"].map((type) => {
                    const list = photosByType(type);
                    if (list.length === 0) return null;
                    return (
                      <div key={type}>
                        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">{type}</p>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                          {list.map((p) => (
                            <button key={p.id} className="group relative overflow-hidden rounded-lg border" onClick={() => setLightbox(`/api/photos/${p.id}`)} aria-label={`View ${p.type} photo`}>
                              { }
                              <img src={`/api/photos/${p.id}`} alt={p.caption ?? `${type} photo`} className="h-32 w-full object-cover transition group-hover:scale-[1.03]" loading="lazy" />
                              {p.caption && <span className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-2 py-1 text-left text-[10px] text-white">{p.caption}</span>}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                  {data.photos.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No photographs attached.</p>}
                </div>
              </TabsContent>

              <TabsContent value="trail" className="pt-2">
                <ol className="space-y-3">
                  {data.verifications.map((v) => (
                    <li key={v.id} className="flex gap-3">
                      <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-primary/70" />
                      <div>
                        <p className="text-sm font-semibold">
                          {ACTION_LABELS[v.action] ?? v.action}{" "}
                          <span className="font-normal text-muted-foreground">— {v.reviewer.fullName}</span>
                        </p>
                        {v.comment && <p className="text-xs text-muted-foreground">{v.comment}</p>}
                        <p className="text-[11px] text-muted-foreground/80">{new Date(v.createdAt).toLocaleString()}</p>
                      </div>
                    </li>
                  ))}
                  {data.verifications.length === 0 && <p className="text-sm text-muted-foreground">No trail recorded.</p>}
                </ol>
              </TabsContent>

              {permissions.canEdit && (
                <TabsContent value="edit" className="space-y-4 pt-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="edit-title">Activity title</Label>
                    <Input id="edit-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="edit-desc">Detailed description</Label>
                    <Textarea id="edit-desc" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="edit-date">Date</Label>
                      <Input id="edit-date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="edit-part">Participants</Label>
                      <Input id="edit-part" type="number" min={1} value={form.participants} onChange={(e) => setForm({ ...form, participants: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="edit-vol">Volunteer hours</Label>
                      <Input id="edit-vol" type="number" min={0} step="0.5" value={form.volunteerHours} onChange={(e) => setForm({ ...form, volunteerHours: e.target.value })} />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="edit-trees">Trees planted</Label>
                      <Input id="edit-trees" type="number" min={0} value={form.treesPlanted} onChange={(e) => setForm({ ...form, treesPlanted: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="edit-surv">Surviving trees</Label>
                      <Input id="edit-surv" type="number" min={0} value={form.treesSurviving} onChange={(e) => setForm({ ...form, treesSurviving: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="edit-wc">Waste collected (kg)</Label>
                      <Input id="edit-wc" type="number" min={0} value={form.wasteCollectedKg} onChange={(e) => setForm({ ...form, wasteCollectedKg: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="edit-wr">Waste recycled (kg)</Label>
                      <Input id="edit-wr" type="number" min={0} value={form.wasteRecycledKg} onChange={(e) => setForm({ ...form, wasteRecycledKg: e.target.value })} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Location (district / tehsil / union council)</Label>
                    <GeographySelect
                      value={{ districtId: form.districtId, tehsilId: form.tehsilId, unionCouncilId: form.unionCouncilId }}
                      onChange={(v) => setForm({ ...form, ...v })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Photographs</Label>
                    <PhotoUploader value={photos} onChange={setPhotos} />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={saveEdits} disabled={busy}>
                      {busy ? "Saving…" : "Save changes"}
                    </Button>
                    {["REJECTED", "CORRECTION"].includes(data.status) && (
                      <Button variant="secondary" onClick={resubmit} disabled={busy}>
                        <SendHorizonal className="h-4 w-4" /> Save & resubmit
                      </Button>
                    )}
                    <Button variant="destructive" onClick={del} disabled={busy}>
                      <Trash2 className="h-4 w-4" /> Delete
                    </Button>
                  </div>
                </TabsContent>
              )}

              {permissions.canReview && (
                <TabsContent value="review" className="space-y-3 pt-2">
                  <p className="text-sm text-muted-foreground">
                    Review the description, photographs, location and impact figures. Verified records feed the official public statistics. You cannot verify your own submissions.
                  </p>
                  <Textarea
                    placeholder="Review comment — approval note, rejection reason or correction guidance (required for reject/correction)"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={3}
                  />
                  <div className="flex flex-wrap gap-2">
                    {data.status === "SUBMITTED" && (
                      <Button variant="outline" onClick={() => review("START_REVIEW")} disabled={busy}>
                        <PencilLine className="h-4 w-4" /> Start review
                      </Button>
                    )}
                    <Button className="bg-primary hover:bg-primary/90" onClick={() => review("APPROVE")} disabled={busy || data.status === "VERIFIED"}>
                      <Check className="h-4 w-4" /> Verify & approve
                    </Button>
                    <Button variant="secondary" className="bg-amber-100 text-amber-900 hover:bg-amber-200" onClick={() => review("REQUEST_CORRECTION")} disabled={busy}>
                      <SendHorizonal className="h-4 w-4" /> Request correction
                    </Button>
                    <Button variant="destructive" onClick={() => review("REJECT")} disabled={busy}>
                      <X className="h-4 w-4" /> Reject
                    </Button>
                  </div>
                </TabsContent>
              )}
            </Tabs>
          </>
        )}
        <Dialog open={!!lightbox} onOpenChange={(v) => !v && setLightbox(null)}>
          <DialogContent className="sm:max-w-3xl" aria-describedby={undefined}>
            <DialogTitle className="sr-only">Activity photograph</DialogTitle>
            {lightbox && (
               
              <img src={lightbox} alt="Activity photograph" className="max-h-[80vh] w-full rounded-lg object-contain" />
            )}
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}

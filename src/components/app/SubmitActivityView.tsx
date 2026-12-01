"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera, ClipboardList, Crosshair, MapPin, Save,
  SendHorizonal, Trash2, Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { useGeography, GeographySelect, type GeoValue } from "@/components/shared/GeographySelect";
import { MapView } from "@/components/shared/MapView";
import { PhotoUploader } from "@/components/shared/PhotoUploader";
import type { PhotoItem } from "@/lib/client/image";
import { Icon3DImage, assetForIconName } from "@/components/shared/Icon3DImage";
import { MEASUREMENT_FIELDS } from "@/lib/constants";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const DRAFT_KEY = "gcm_activity_draft";

interface CategoryDTO {
  id: string; name: string; active: boolean; measurementFields: string[];
  icon?: string | null; color?: string | null;
}
interface PillarDTO {
  id: string; title: string; active: boolean; categories: CategoryDTO[];
}
interface CampaignDTO {
  id: string; title: string; status: string; joined: boolean;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}
function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

interface DraftShape {
  title: string; categoryId: string; description: string; date: string;
  startTime: string; endTime: string; durationHours: string;
  geo: GeoValue; village: string; locationDetails: string;
  lat: number | null; lng: number | null;
  participants: string; organizer: string; campaignId: string;
  impact: Record<string, string>;
}

function SectionHeading({ n, title, hint, icon: Icon }: { n: number; title: string; hint?: string; icon?: React.ElementType }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground" aria-hidden>
        {n}
      </span>
      <div>
        <h2 className="flex items-center gap-2 text-base font-extrabold text-foreground">
          {Icon && <Icon className="h-4.5 w-4.5 text-primary" aria-hidden />} {title}
        </h2>
        {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}

export function SubmitActivityView() {
  const { user, navigate } = useAppStore();
  const { geo: geoTree } = useGeography();

  const [pillars, setPillars] = useState<PillarDTO[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignDTO[]>([]);

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(todayStr());
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [durationHours, setDurationHours] = useState("");
  const [geo, setGeo] = useState<GeoValue>({
    districtId: user?.districtId ?? undefined,
    tehsilId: user?.tehsilId ?? undefined,
    unionCouncilId: user?.unionCouncilId ?? undefined,
  });
  const [village, setVillage] = useState(user?.village ?? "");
  const [locationDetails, setLocationDetails] = useState("");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [participants, setParticipants] = useState("1");
  const [organizer, setOrganizer] = useState("");
  const [campaignId, setCampaignId] = useState("");
  const [impact, setImpact] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [busy, setBusy] = useState<"" | "DRAFT" | "SUBMITTED">("");
  const [hasDraft, setHasDraft] = useState(false);

  const durationTouched = useRef(false);
  const hydrated = useRef(false);

  const selectedCategory = useMemo<CategoryDTO | null>(() => {
    for (const p of pillars) {
      const c = p.categories.find((x) => x.id === categoryId);
      if (c) return c;
    }
    return null;
  }, [pillars, categoryId]);

  const measurementFields = useMemo(
    () => (selectedCategory?.measurementFields ?? []).filter((k) => k !== "participants"),
    [selectedCategory]
  );

  const districtNode = geoTree.find((d) => d.id === geo.districtId);
  const mapCenter: [number, number] = [districtNode?.lat ?? 34.6, districtNode?.lng ?? 72.1];
  const mapZoom = districtNode?.lat != null ? 11 : 8;

  /* ---------- restore saved draft on mount ---------- */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw) as DraftShape;
        setTitle(d.title ?? "");
        setCategoryId(d.categoryId ?? "");
        setDescription(d.description ?? "");
        setDate(d.date || todayStr());
        setStartTime(d.startTime ?? "");
        setEndTime(d.endTime ?? "");
        setDurationHours(d.durationHours ?? "");
        if (d.geo) setGeo(d.geo);
        setVillage(d.village ?? "");
        setLocationDetails(d.locationDetails ?? "");
        setLat(d.lat ?? null);
        setLng(d.lng ?? null);
        setParticipants(d.participants ?? "1");
        setOrganizer(d.organizer ?? "");
        setCampaignId(d.campaignId ?? "");
        setImpact(d.impact ?? {});
        setHasDraft(true);
        toast.info("Draft restored — saved on this device");
      }
    } catch {
      /* corrupted draft — ignore */
    } finally {
      hydrated.current = true;
    }
  }, []);

  /* ---------- autosave draft (debounced 800ms, photos excluded) ---------- */
  useEffect(() => {
    if (!hydrated.current) return;
    const t = setTimeout(() => {
      try {
        const payload: DraftShape = {
          title, categoryId, description, date, startTime, endTime, durationHours,
          geo, village, locationDetails, lat, lng, participants, organizer, campaignId, impact,
        };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
        setHasDraft(true);
      } catch {
        /* storage full or unavailable */
      }
    }, 800);
    return () => clearTimeout(t);
  }, [title, categoryId, description, date, startTime, endTime, durationHours, geo, village, locationDetails, lat, lng, participants, organizer, campaignId, impact]);

  /* ---------- load pillars + campaigns ---------- */
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [p, c] = await Promise.all([
          api.get<{ pillars: PillarDTO[] }>("/api/pillars"),
          api.get<{ campaigns: CampaignDTO[] }>("/api/campaigns"),
        ]);
        if (!alive) return;
        setPillars(p.pillars.filter((x) => x.active));
        setCampaigns(c.campaigns.filter((x) => x.joined || x.status === "ACTIVE"));
      } catch (e) {
        if (alive) toast.error(e instanceof ApiClientError ? e.message : "Could not load form data");
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  /* ---------- duration auto-fill from times (until user edits it manually) ---------- */
  function handleTimeChange(which: "start" | "end", value: string) {
    const nextStart = which === "start" ? value : startTime;
    const nextEnd = which === "end" ? value : endTime;
    if (which === "start") setStartTime(value);
    else setEndTime(value);
    if (!durationTouched.current && nextStart && nextEnd) {
      const [sh, sm] = nextStart.split(":").map(Number);
      const [eh, em] = nextEnd.split(":").map(Number);
      const diff = eh * 60 + em - (sh * 60 + sm);
      if (diff > 0) setDurationHours(String(Math.round(diff / 30) / 2));
    }
  }

  /* ---------- GPS ---------- */
  function captureGps() {
    if (!("geolocation" in navigator)) {
      toast.error("GPS is not available on this device");
      return;
    }
    setGpsBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude.toFixed(6)));
        setLng(Number(pos.coords.longitude.toFixed(6)));
        setGpsAccuracy(Math.round(pos.coords.accuracy));
        setGpsBusy(false);
        toast.success("GPS location captured");
      },
      (err) => {
        setGpsBusy(false);
        toast.error(
          err.code === err.PERMISSION_DENIED
            ? "Location permission was denied. You can pick the location on the map instead."
            : "Could not get a GPS fix. Try again outdoors or pick the location on the map."
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  }

  function clearLocation() {
    setLat(null);
    setLng(null);
    setGpsAccuracy(null);
    setMapOpen(false);
  }

  function discardDraft() {
    if (!confirm("Discard the draft saved on this device? Your entered details will be cleared.")) return;
    localStorage.removeItem(DRAFT_KEY);
    setHasDraft(false);
    setTitle("");
    setCategoryId("");
    setDescription("");
    setDate(todayStr());
    setStartTime("");
    setEndTime("");
    setDurationHours("");
    setGeo({
      districtId: user?.districtId ?? undefined,
      tehsilId: user?.tehsilId ?? undefined,
      unionCouncilId: user?.unionCouncilId ?? undefined,
    });
    setVillage(user?.village ?? "");
    setLocationDetails("");
    clearLocation();
    setParticipants("1");
    setOrganizer("");
    setCampaignId("");
    setImpact({});
    setPhotos([]);
    toast.success("Draft discarded");
  }

  /* ---------- validation + submit ---------- */
  function collectProblems(full: boolean): string[] {
    const problems: string[] = [];
    if (title.trim().length < 5) problems.push("Activity title must be at least 5 characters");
    if (!categoryId) problems.push("Please select an activity category");
    if (description.trim().length < 20) problems.push("Please describe the activity in at least 20 characters");
    if (!date) problems.push("Please choose the activity date");
    else if (new Date(`${date}T23:59:59`) > new Date(Date.now() + 86400000)) problems.push("Activity date cannot be in the future");
    if (!geo.districtId || !geo.tehsilId || !geo.unionCouncilId) problems.push("Please select district, tehsil and union council");
    if (full) {
      if (photos.length < 1) problems.push("Please attach at least one photograph as evidence");
      if (Number(participants) < 1 || !participants) problems.push("Participants must be at least 1");
      if (
        impact.treesSurviving !== undefined && impact.treesSurviving !== "" &&
        impact.treesPlanted !== undefined && impact.treesPlanted !== "" &&
        Number(impact.treesSurviving) > Number(impact.treesPlanted)
      ) {
        problems.push("Surviving trees cannot exceed trees planted");
      }
    }
    return problems;
  }

  async function save(status: "DRAFT" | "SUBMITTED") {
    const problems = collectProblems(status === "SUBMITTED");
    if (problems.length > 0) {
      for (const p of problems) toast.error(p);
      return;
    }
    setBusy(status);
    const body: Record<string, unknown> = {
      title: title.trim(),
      categoryId,
      description: description.trim(),
      date: new Date(`${date}T12:00:00`).toISOString(),
      startTime: startTime || null,
      endTime: endTime || null,
      durationHours: durationHours === "" ? null : Number(durationHours),
      districtId: geo.districtId,
      tehsilId: geo.tehsilId,
      unionCouncilId: geo.unionCouncilId,
      village: village.trim(),
      locationDetails: locationDetails.trim(),
      lat,
      lng,
      participants: Math.max(1, Number(participants) || 1),
      organizer: organizer.trim(),
      campaignId: campaignId || null,
      status,
      photos: photos.map((p) => ({ type: p.type, dataUrl: p.dataUrl })),
    };
    for (const [k, v] of Object.entries(impact)) {
      body[k] = v === "" ? null : Number(v);
    }
    try {
      const res = await api.post<{ activity: { id: string; code: string; status: string } }>("/api/activities", body);
      localStorage.removeItem(DRAFT_KEY);
      setHasDraft(false);
      if (status === "SUBMITTED") {
        toast.success(`Activity ${res.activity.code} submitted for verification`);
      } else {
        toast.success(`Draft ${res.activity.code} saved — find it under My Activities`);
      }
      navigate("my-activities");
    } catch (e) {
      if ((e instanceof ApiClientError && e.status === 0) || e instanceof TypeError) {
        toast.error("You appear to be offline — your entries are saved on this device; try submitting again when back online.");
      } else {
        toast.error(e instanceof ApiClientError ? e.message : "Something went wrong. Please try again.");
      }
    } finally {
      setBusy("");
    }
  }

  const survivingError =
    impact.treesSurviving !== "" && impact.treesSurviving !== undefined &&
    impact.treesPlanted !== "" && impact.treesPlanted !== undefined &&
    Number(impact.treesSurviving) > Number(impact.treesPlanted);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* ============ Page header ============ */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-page text-foreground">Submit a new activity</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Record the environmental work you completed — a coordinator will verify it before it counts officially.
          </p>
        </div>
        {hasDraft && (
          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={discardDraft}
          >
            <Trash2 className="h-3.5 w-3.5" /> Discard draft
          </Button>
        )}
      </div>

      {/* ============ Section 1: activity information ============ */}
      <Card className="rounded-2xl border-border/70">
        <CardContent className="space-y-4 p-4 sm:p-6">
          <SectionHeading n={1} title="Activity information" icon={ClipboardList} hint="What did you do, and when?" />

          <div className="space-y-1.5">
            <Label htmlFor="act-title" className="text-sm">Activity title *</Label>
            <Input
              id="act-title"
              className="h-11 text-base"
              placeholder="e.g. Morning cleanliness drive at main bazaar"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
            />
            <p className="text-xs text-muted-foreground">A short, clear name for the activity (at least 5 characters).</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm">Category *</Label>
            <Select value={categoryId || ""} onValueChange={setCategoryId}>
              <SelectTrigger className="h-11 w-full text-base" aria-label="Activity category">
                <SelectValue placeholder="Choose the activity category" />
              </SelectTrigger>
              <SelectContent className="max-h-80">
                {pillars.map((p) => (
                  <SelectGroup key={p.id}>
                    <SelectLabel>{p.title}</SelectLabel>
                    {p.categories.filter((c) => c.active).map((c) => (
                      <SelectItem key={c.id} value={c.id} className="text-base">
                        <span className="flex items-center gap-2.5">
                          <Icon3DImage name={assetForIconName(c.icon)} size={22} />
                          {c.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
            {categoryId && (
              <p className="text-xs text-muted-foreground">
                Measurements for this category are requested in step 4 below.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="act-desc" className="text-sm">Detailed description *</Label>
            <Textarea
              id="act-desc"
              rows={4}
              className="text-base"
              placeholder="Describe what happened: who joined, where exactly, what was achieved…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <p className={cn("text-xs", description.trim().length >= 20 ? "text-emerald-700" : "text-muted-foreground")}>
              {description.trim().length} characters — minimum 20 required.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="act-date" className="text-sm">Date of activity *</Label>
              <Input id="act-date" type="date" className="h-11" value={date} max={todayStr()} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="act-duration" className="text-sm">Duration (hours)</Label>
              <Input
                id="act-duration"
                type="number"
                min={0}
                step="0.5"
                className="h-11"
                placeholder="Auto-filled from times"
                value={durationHours}
                onChange={(e) => {
                  durationTouched.current = true;
                  setDurationHours(e.target.value);
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="act-start" className="text-sm">Start time (optional)</Label>
              <Input id="act-start" type="time" className="h-11" value={startTime} onChange={(e) => handleTimeChange("start", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="act-end" className="text-sm">End time (optional)</Label>
              <Input id="act-end" type="time" className="h-11" value={endTime} onChange={(e) => handleTimeChange("end", e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ============ Section 2: location ============ */}
      <Card className="rounded-2xl border-border/70">
        <CardContent className="space-y-4 p-4 sm:p-6">
          <SectionHeading n={2} title="Location" icon={MapPin} hint="Where did the activity take place?" />

          <GeographySelect value={geo} onChange={(v) => setGeo(v)} />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="act-village" className="text-sm">Village / locality</Label>
              <Input id="act-village" className="h-11" placeholder="e.g. Khar village" value={village} onChange={(e) => setVillage(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="act-locdetail" className="text-sm">Location details</Label>
              <Input id="act-locdetail" className="h-11" placeholder="e.g. near main bazaar" value={locationDetails} onChange={(e) => setLocationDetails(e.target.value)} />
            </div>
          </div>

          <div className="rounded-xl border bg-secondary/40 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" className="h-11 rounded-full" onClick={captureGps} disabled={gpsBusy}>
                <Crosshair className={cn("h-4 w-4", gpsBusy && "animate-spin")} />
                {gpsBusy ? "Finding you…" : "Capture my GPS location"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-full"
                onClick={() => setMapOpen((v) => !v)}
                aria-expanded={mapOpen}
              >
                <MapPin className="h-4 w-4" /> {mapOpen ? "Hide map" : "Pick on map"}
              </Button>
              {(lat !== null || lng !== null) && (
                <Button type="button" variant="ghost" size="sm" className="text-xs text-red-600 hover:bg-red-50 hover:text-red-700" onClick={clearLocation}>
                  Clear location
                </Button>
              )}
            </div>
            {lat !== null && lng !== null && (
              <p className="mt-2 text-xs font-semibold text-emerald-800">
                GPS saved: {lat.toFixed(5)}, {lng.toFixed(5)}
                {gpsAccuracy != null ? ` (accuracy ±${gpsAccuracy} m)` : ""}
              </p>
            )}
            <p className="mt-2 text-xs text-muted-foreground">
              GPS is optional; precise home locations are never published.
            </p>
            {mapOpen && (
              <div className="mt-3">
                <MapView
                  height="h-72"
                  center={mapCenter}
                  zoom={mapZoom}
                  markers={
                    lat !== null && lng !== null
                      ? [{ id: "picked", lat, lng, title: "Activity location", color: "#063B2B" }]
                      : []
                  }
                  onMapClick={(cla, clng) => {
                    setLat(Number(cla.toFixed(6)));
                    setLng(Number(clng.toFixed(6)));
                    setGpsAccuracy(null);
                  }}
                />
                <p className="mt-2 text-xs text-muted-foreground">Tap anywhere on the map to drop the activity pin.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* ============ Section 3: participation ============ */}
      <Card className="rounded-2xl border-border/70">
        <CardContent className="space-y-4 p-4 sm:p-6">
          <SectionHeading n={3} title="Participation" icon={Users} hint="Who took part in this activity?" />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="act-participants" className="text-sm">Participants *</Label>
              <Input
                id="act-participants"
                type="number"
                min={1}
                className="h-11"
                value={participants}
                onChange={(e) => setParticipants(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Total people who took part, including yourself.</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="act-organizer" className="text-sm">Organizer (optional)</Label>
              <Input id="act-organizer" className="h-11" placeholder="e.g. Al-Khidmat Foundation" value={organizer} onChange={(e) => setOrganizer(e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm">Campaign (optional)</Label>
            <Select value={campaignId || ""} onValueChange={(v) => setCampaignId(v === "__none__" ? "" : v)}>
              <SelectTrigger className="h-11 w-full" aria-label="Campaign">
                <SelectValue placeholder="Not part of a campaign" />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                <SelectItem value="__none__" className="text-muted-foreground">Not part of a campaign</SelectItem>
                {campaigns.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">Link this activity to an active campaign you have joined.</p>
          </div>
        </CardContent>
      </Card>

      {/* ============ Section 4: impact measurements ============ */}
      <Card className="rounded-2xl border-border/70">
        <CardContent className="space-y-4 p-4 sm:p-6">
          <SectionHeading n={4} title="Impact measurements" icon={ClipboardList} hint="Only the numbers relevant to your chosen category are needed." />

          {measurementFields.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-secondary/40 p-4 text-sm text-muted-foreground">
              {categoryId
                ? "This category has no extra measurements — participants in step 3 are enough."
                : "Choose a category in step 1 to see which measurements are required."}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {measurementFields.map((key) => {
                const def = MEASUREMENT_FIELDS.find((f) => f.key === key);
                if (!def) return null;
                const err = key === "treesSurviving" && survivingError;
                return (
                  <div key={key} className="space-y-1.5">
                    <Label htmlFor={`act-${key}`} className="text-sm">{def.label}</Label>
                    <Input
                      id={`act-${key}`}
                      type="number"
                      min={0}
                      step={def.type === "float" ? "0.1" : "1"}
                      className={cn("h-11", err && "border-red-400 focus-visible:ring-red-300")}
                      placeholder={def.suffix}
                      value={impact[key] ?? ""}
                      onChange={(e) => setImpact({ ...impact, [key]: e.target.value })}
                      aria-invalid={err || undefined}
                    />
                    {err ? (
                      <p className="text-xs font-semibold text-red-600">Surviving trees cannot exceed trees planted.</p>
                    ) : (
                      <p className="text-xs text-muted-foreground">Measured in {def.suffix}. Leave empty if not applicable.</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ============ Section 5: photographs ============ */}
      <Card className="rounded-2xl border-border/70">
        <CardContent className="space-y-4 p-4 sm:p-6">
          <SectionHeading n={5} title="Photograph documentation" icon={Camera} hint="At least 1 photo is required to submit for verification." />
          <PhotoUploader value={photos} onChange={setPhotos} />
          <p className={cn("text-xs font-semibold", photos.length >= 1 ? "text-emerald-700" : "text-muted-foreground")}>
            {photos.length >= 1
              ? `${photos.length} photograph${photos.length > 1 ? "s" : ""} attached — ready to submit.`
              : "Attach a Before and After photo so the reviewer can confirm the work."}
          </p>
        </CardContent>
      </Card>

      {/* ============ Footer actions ============ */}
      <Card className="rounded-2xl border-border/70">
        <CardContent className="space-y-3 p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              variant="outline"
              className="h-12 flex-1 rounded-full text-base font-bold"
              disabled={busy !== ""}
              onClick={() => save("DRAFT")}
            >
              <Save className="h-4.5 w-4.5" /> {busy === "DRAFT" ? "Saving…" : "Save as Draft"}
            </Button>
            <Button
              className="h-12 flex-1 rounded-full bg-primary text-base font-bold text-primary-foreground hover:bg-primary/90"
              disabled={busy !== ""}
              onClick={() => save("SUBMITTED")}
            >
              <SendHorizonal className="h-4.5 w-4.5" /> {busy === "SUBMITTED" ? "Submitting…" : "Submit for verification"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            A draft needs only the title, category, description, date and location — finish the rest later.
            {hasDraft ? " Your entries are autosaved on this device every few seconds." : ""}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default SubmitActivityView;

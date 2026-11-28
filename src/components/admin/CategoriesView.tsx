"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, ShieldAlert, Tags, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { api, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { Spinner, EmptyState } from "@/components/shared/Primitives";
import { Icon3DImage, assetForIconName } from "@/components/shared/Icon3DImage";
import { IMPACT_FIELD_LABELS, MEASUREMENT_FIELDS } from "@/lib/constants";
import { toast } from "sonner";

interface CategoryDTO {
  id: string;
  name: string;
  nameUr: string | null;
  namePs: string | null;
  icon: string | null;
  color: string | null;
  active: boolean;
  sortOrder: number;
  measurementFields: string[];
}

interface PillarDTO {
  id: string;
  key: string;
  title: string;
  titleUr: string | null;
  titlePs: string | null;
  description: string | null;
  icon: string | null;
  color: string | null;
  active: boolean;
  sortOrder: number;
  categories: CategoryDTO[];
}

interface PillarForm { title: string; titleUr: string; titlePs: string; description: string; color: string; sortOrder: string }
interface CategoryForm { name: string; nameUr: string; namePs: string; color: string; icon: string; sortOrder: string; measurementFields: string[] }

const EMPTY_PILLAR: PillarForm = { title: "", titleUr: "", titlePs: "", description: "", color: "#087F5B", sortOrder: "99" };
const EMPTY_CATEGORY: CategoryForm = { name: "", nameUr: "", namePs: "", color: "#087F5B", icon: "sprout", sortOrder: "99", measurementFields: [] };

function slugify(title: string): string {
  return title.trim().toUpperCase().replace(/\s+/g, "_");
}

function ColorField({ value, onChange, id }: { value: string; onChange: (v: string) => void; id: string }) {
  return (
    <div className="flex items-center gap-2">
      <input
        id={`${id}-picker`}
        type="color"
        aria-label="Pick color"
        value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#087F5B"}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-12 cursor-pointer rounded-md border bg-card p-1"
      />
      <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder="#087F5B" />
    </div>
  );
}

function CategoriesView() {
  const { user } = useAppStore();
  const isSuper = user?.role === "SUPER_ADMIN";

  const [pillars, setPillars] = useState<PillarDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [pillarDlg, setPillarDlg] = useState<{ mode: "add" | "edit"; id?: string } | null>(null);
  const [pillarForm, setPillarForm] = useState<PillarForm>(EMPTY_PILLAR);

  const [catDlg, setCatDlg] = useState<{ mode: "add" | "edit"; pillarId: string; cat?: CategoryDTO } | null>(null);
  const [catForm, setCatForm] = useState<CategoryForm>(EMPTY_CATEGORY);

  const load = useCallback(async () => {
    try {
      const res = await api.get<{ pillars: PillarDTO[] }>("/api/pillars");
      setPillars(res.pillars);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not load pillars");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (!isSuper) {
    return (
      <div className="space-y-6">
        <h1 className="t-page text-foreground">Categories &amp; Pillars</h1>
        <EmptyState
          icon={ShieldAlert}
          title="Category management is restricted to the Super Admin"
          hint="Environmental pillars and activity categories define what volunteers can record."
        />
      </div>
    );
  }

  async function togglePillar(p: PillarDTO, active: boolean) {
    setBusy(true);
    try {
      await api.patch("/api/pillars", { id: p.id, active });
      toast.success(active ? `Pillar "${p.title}" activated` : `Pillar "${p.title}" deactivated`);
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not update pillar");
    } finally {
      setBusy(false);
    }
  }

  async function savePillar() {
    if (!pillarDlg) return;
    const title = pillarForm.title.trim();
    if (title.length < 3) {
      toast.error("Pillar title is required (at least 3 characters)");
      return;
    }
    setBusy(true);
    try {
      if (pillarDlg.mode === "add") {
        await api.post("/api/pillars", {
          key: slugify(title),
          title,
          titleUr: pillarForm.titleUr.trim() || null,
          titlePs: pillarForm.titlePs.trim() || null,
          description: pillarForm.description.trim(),
          color: pillarForm.color,
          sortOrder: Number(pillarForm.sortOrder) || 99,
        });
        toast.success(`Pillar "${title}" created`);
      } else {
        await api.patch("/api/pillars", {
          id: pillarDlg.id,
          title,
          titleUr: pillarForm.titleUr.trim() || null,
          titlePs: pillarForm.titlePs.trim() || null,
          description: pillarForm.description.trim(),
          color: pillarForm.color,
          sortOrder: Number(pillarForm.sortOrder) || 99,
        });
        toast.success(`Pillar "${title}" updated`);
      }
      setPillarDlg(null);
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not save pillar");
    } finally {
      setBusy(false);
    }
  }

  async function saveCategory() {
    if (!catDlg) return;
    const name = catForm.name.trim();
    if (!name) {
      toast.error("Category name is required");
      return;
    }
    setBusy(true);
    try {
      const body = {
        name,
        nameUr: catForm.nameUr.trim() || null,
        namePs: catForm.namePs.trim() || null,
        color: catForm.color,
        icon: catForm.icon.trim() || "sprout",
        measurementFields: catForm.measurementFields,
        sortOrder: Number(catForm.sortOrder) || 99,
      };
      if (catDlg.mode === "add") {
        await api.post("/api/categories", { ...body, pillarId: catDlg.pillarId });
        toast.success(`Category "${name}" created`);
      } else {
        await api.patch("/api/categories", { ...body, id: catDlg.cat?.id });
        toast.success(`Category "${name}" updated`);
      }
      setCatDlg(null);
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not save category");
    } finally {
      setBusy(false);
    }
  }

  async function deleteCategory(cat: CategoryDTO) {
    if (!confirm(`Delete "${cat.name}"? If activities use it, it will be deactivated instead of removed.`)) return;
    try {
      const res = await api.delete<{ deleted?: boolean; deactivated?: boolean }>("/api/categories", { id: cat.id });
      if (res?.deactivated) {
        toast.info(`"${cat.name}" is in use by existing activities — it was deactivated instead of deleted`);
      } else {
        toast.success(`"${cat.name}" deleted`);
      }
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not delete category");
    }
  }

  function openAddPillar() {
    setPillarForm(EMPTY_PILLAR);
    setPillarDlg({ mode: "add" });
  }

  function openEditPillar(p: PillarDTO) {
    setPillarForm({
      title: p.title,
      titleUr: p.titleUr ?? "",
      titlePs: p.titlePs ?? "",
      description: p.description ?? "",
      color: p.color ?? "#087F5B",
      sortOrder: String(p.sortOrder ?? 99),
    });
    setPillarDlg({ mode: "edit", id: p.id });
  }

  function openAddCategory(pillarId: string) {
    setCatForm(EMPTY_CATEGORY);
    setCatDlg({ mode: "add", pillarId });
  }

  function openEditCategory(pillarId: string, cat: CategoryDTO) {
    setCatForm({
      name: cat.name,
      nameUr: cat.nameUr ?? "",
      namePs: cat.namePs ?? "",
      color: cat.color ?? "#087F5B",
      icon: cat.icon ?? "sprout",
      sortOrder: String(cat.sortOrder ?? 99),
      measurementFields: cat.measurementFields ?? [],
    });
    setCatDlg({ mode: "edit", pillarId, cat });
  }

  const catDlgPillar = pillars.find((p) => p.id === catDlg?.pillarId);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-page text-foreground">Categories &amp; Pillars</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Environmental pillars and activity categories volunteers can record — with the measurements each tracks
          </p>
        </div>
        <Button className="rounded-full" onClick={openAddPillar} aria-label="Add pillar">
          <Plus className="h-4 w-4" /> Add pillar
        </Button>
      </div>

      {loading && pillars.length === 0 ? (
        <Spinner />
      ) : pillars.length === 0 ? (
        <EmptyState icon={Tags} title="No pillars yet" hint="Create the first environmental pillar to organize activity categories." />
      ) : (
        <>
          {/* Pillars */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {pillars.map((p) => (
              <div key={p.id} className="overflow-hidden rounded-xl border bg-card">
                <div className="h-2" style={{ background: p.color ?? "#087F5B" }} />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-extrabold text-foreground">{p.title}</h2>
                      <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{p.key}</p>
                    </div>
                    <Switch
                      checked={p.active}
                      disabled={busy}
                      aria-label={`Toggle pillar ${p.title}`}
                      onCheckedChange={(v) => togglePillar(p, v)}
                    />
                  </div>
                  {(p.titleUr || p.titlePs) && (
                    <p className="mt-1 text-xs text-muted-foreground">{[p.titleUr, p.titlePs].filter(Boolean).join(" • ")}</p>
                  )}
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <Badge variant="outline" className="bg-secondary/60 text-[11px] font-bold">
                      {p.categories.length} categories
                    </Badge>
                    <Button size="sm" variant="outline" className="h-8 rounded-full" onClick={() => openEditPillar(p)} aria-label={`Edit pillar ${p.title}`}>
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Categories per pillar */}
          <div className="space-y-6">
            {pillars.map((p) => (
              <div key={p.id} className="rounded-xl border bg-card p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="h-3.5 w-3.5 rounded-full" style={{ background: p.color ?? "#087F5B" }} aria-hidden />
                    <h2 className="text-base font-extrabold text-foreground">{p.title} categories</h2>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-full"
                    onClick={() => openAddCategory(p.id)}
                    aria-label={`Add category to ${p.title}`}
                  >
                    <Plus className="h-3.5 w-3.5" /> Add category
                  </Button>
                </div>

                {p.categories.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">No categories in this pillar yet.</p>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {p.categories.map((c) => (
                      <div key={c.id} className="rounded-lg border bg-background/60 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Icon3DImage name={assetForIconName(c.icon)} size={34} />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-foreground">{c.name}</p>
                              {c.nameUr && <p className="truncate text-[11px] text-muted-foreground">{c.nameUr}</p>}
                            </div>
                          </div>
                          <div className="flex shrink-0 gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label={`Edit category ${c.name}`} onClick={() => openEditCategory(p.id, c)}>
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-red-700 hover:bg-red-50 hover:text-red-800" aria-label={`Delete category ${c.name}`} onClick={() => deleteCategory(c)}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                        <p className="mt-1.5 font-mono text-[10px] text-muted-foreground">icon: {c.icon ?? "sprout"}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {c.measurementFields?.map((k) => (
                            <span key={k} className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold text-primary">
                              {IMPACT_FIELD_LABELS[k] ?? k}
                            </span>
                          ))}
                          {(c.measurementFields?.length ?? 0) === 0 && (
                            <span className="text-[10px] text-muted-foreground">No tracked measurements</span>
                          )}
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <span className={c.active ? "text-[10px] font-bold text-emerald-700" : "text-[10px] font-bold text-muted-foreground"}>
                            {c.active ? "Active" : "Inactive"}
                          </span>
                          <span className="text-[10px] text-muted-foreground">sort {c.sortOrder}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Pillar dialog */}
      <Dialog open={!!pillarDlg} onOpenChange={(v) => !v && setPillarDlg(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto custom-scrollbar sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{pillarDlg?.mode === "add" ? "Add pillar" : "Edit pillar"}</DialogTitle>
            <DialogDescription>
              {pillarDlg?.mode === "add"
                ? `Key will be generated automatically: "${slugify(pillarForm.title) || "—"}"`
                : "Update the pillar shown across the platform."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label htmlFor="pillar-title" className="mb-1.5 block text-xs font-semibold text-foreground/80">Title *</Label>
              <Input id="pillar-title" value={pillarForm.title} onChange={(e) => setPillarForm({ ...pillarForm, title: e.target.value })} placeholder="e.g. Clean & Green" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="pillar-tu" className="mb-1.5 block text-xs font-semibold text-foreground/80">Title (Urdu)</Label>
                <Input id="pillar-tu" value={pillarForm.titleUr} onChange={(e) => setPillarForm({ ...pillarForm, titleUr: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="pillar-tp" className="mb-1.5 block text-xs font-semibold text-foreground/80">Title (Pashto)</Label>
                <Input id="pillar-tp" value={pillarForm.titlePs} onChange={(e) => setPillarForm({ ...pillarForm, titlePs: e.target.value })} />
              </div>
            </div>
            <div>
              <Label htmlFor="pillar-desc" className="mb-1.5 block text-xs font-semibold text-foreground/80">Description</Label>
              <Textarea id="pillar-desc" rows={3} value={pillarForm.description} onChange={(e) => setPillarForm({ ...pillarForm, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="pillar-color" className="mb-1.5 block text-xs font-semibold text-foreground/80">Color</Label>
                <ColorField id="pillar-color" value={pillarForm.color} onChange={(v) => setPillarForm({ ...pillarForm, color: v })} />
              </div>
              <div>
                <Label htmlFor="pillar-sort" className="mb-1.5 block text-xs font-semibold text-foreground/80">Sort order</Label>
                <Input id="pillar-sort" type="number" value={pillarForm.sortOrder} onChange={(e) => setPillarForm({ ...pillarForm, sortOrder: e.target.value })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPillarDlg(null)}>Cancel</Button>
            <Button onClick={savePillar} disabled={busy}>{busy ? "Saving…" : "Save pillar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Category dialog */}
      <Dialog open={!!catDlg} onOpenChange={(v) => !v && setCatDlg(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto custom-scrollbar sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{catDlg?.mode === "add" ? "Add category" : "Edit category"}</DialogTitle>
            <DialogDescription>
              {catDlg?.mode === "add"
                ? `New activity category under "${catDlgPillar?.title ?? ""}" (pillar cannot be changed later).`
                : `Editing "${catDlg?.cat?.name ?? ""}" in "${catDlgPillar?.title ?? ""}".`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label htmlFor="cat-name" className="mb-1.5 block text-xs font-semibold text-foreground/80">Name *</Label>
              <Input id="cat-name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} placeholder="e.g. Community Cleanliness Drive" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="cat-nu" className="mb-1.5 block text-xs font-semibold text-foreground/80">Name (Urdu)</Label>
                <Input id="cat-nu" value={catForm.nameUr} onChange={(e) => setCatForm({ ...catForm, nameUr: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="cat-np" className="mb-1.5 block text-xs font-semibold text-foreground/80">Name (Pashto)</Label>
                <Input id="cat-np" value={catForm.namePs} onChange={(e) => setCatForm({ ...catForm, namePs: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <Label htmlFor="cat-color" className="mb-1.5 block text-xs font-semibold text-foreground/80">Color</Label>
                <ColorField id="cat-color" value={catForm.color} onChange={(v) => setCatForm({ ...catForm, color: v })} />
              </div>
              <div>
                <Label htmlFor="cat-icon" className="mb-1.5 block text-xs font-semibold text-foreground/80">Icon</Label>
                <div className="flex items-center gap-2.5">
                  <Input id="cat-icon" value={catForm.icon} onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })} placeholder="sprout" />
                  {assetForIconName(catForm.icon) ? (
                    <Icon3DImage name={assetForIconName(catForm.icon)} size={34} label="Icon preview" />
                  ) : (
                    <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg border border-dashed text-[9px] text-muted-foreground">n/a</span>
                  )}
                </div>
                <p className="mt-1 text-[10px] text-muted-foreground">Recognized names render a 3D icon across the platform.</p>
              </div>
              <div>
                <Label htmlFor="cat-sort" className="mb-1.5 block text-xs font-semibold text-foreground/80">Sort order</Label>
                <Input id="cat-sort" type="number" value={catForm.sortOrder} onChange={(e) => setCatForm({ ...catForm, sortOrder: e.target.value })} />
              </div>
            </div>
            <div>
              <Label className="mb-1.5 block text-xs font-semibold text-foreground/80">Tracked measurements</Label>
              <div className="grid gap-2 rounded-lg border bg-secondary/30 p-3 sm:grid-cols-2">
                {MEASUREMENT_FIELDS.map((f) => (
                  <label key={f.key} className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground/85">
                    <Checkbox
                      checked={catForm.measurementFields.includes(f.key)}
                      onCheckedChange={(v) =>
                        setCatForm((f2) => ({
                          ...f2,
                          measurementFields: v
                            ? [...f2.measurementFields, f.key]
                            : f2.measurementFields.filter((k) => k !== f.key),
                        }))
                      }
                      aria-label={`Track ${f.label}`}
                    />
                    {f.label}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setCatDlg(null)}>Cancel</Button>
            <Button onClick={saveCategory} disabled={busy}>{busy ? "Saving…" : "Save category"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export { CategoriesView };
export default CategoriesView;

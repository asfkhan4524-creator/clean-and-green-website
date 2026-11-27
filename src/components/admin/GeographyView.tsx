"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronRight, MapPinned, Pencil, Plus, ShieldAlert, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { api, ApiClientError } from "@/lib/client/api";
import { useAppStore, type GeoNode } from "@/lib/client/store";
import { Spinner, EmptyState } from "@/components/shared/Primitives";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type GeoType = "district" | "tehsil" | "uc" | "locality";

interface AddForm { name: string; code: string; lat: string; lng: string }

const EMPTY_FORM: AddForm = { name: "", code: "", lat: "", lng: "" };

function locate(tree: GeoNode[], id: string): { d?: string; t?: string; u?: string } {
  for (const d of tree) {
    if (d.id === id) return { d: d.id };
    for (const t of d.tehsils ?? []) {
      if (t.id === id) return { d: d.id, t: t.id };
      for (const u of t.ucs ?? []) {
        if (u.id === id) return { d: d.id, t: t.id, u: u.id };
        for (const l of u.localities ?? []) {
          if (l.id === id) return { d: d.id, t: t.id, u: u.id };
        }
      }
    }
  }
  return {};
}

function GeographyView() {
  const { user, setGeo } = useAppStore();
  const isSuper = user?.role === "SUPER_ADMIN";

  const [tree, setTree] = useState<GeoNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [selD, setSelD] = useState<string | null>(null);
  const [selT, setSelT] = useState<string | null>(null);
  const [selU, setSelU] = useState<string | null>(null);

  const [addType, setAddType] = useState<GeoType | null>(null);
  const [form, setForm] = useState<AddForm>(EMPTY_FORM);
  const [renameDlg, setRenameDlg] = useState<{ type: GeoType; id: string; name: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async (selectId?: string) => {
    try {
      const res = await api.get<{ districts: GeoNode[] }>("/api/geography");
      setTree(res.districts);
      setGeo(res.districts);
      if (selectId) {
        const loc = locate(res.districts, selectId);
        setSelD(loc.d ?? null);
        setSelT(loc.t ?? null);
        setSelU(loc.u ?? null);
      }
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not load geography");
    } finally {
      setLoading(false);
    }
  }, [setGeo]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // prune stale selections after deletions
  useEffect(() => {
    const d = tree.find((x) => x.id === selD);
    if (selD && !d) setSelD(null);
    const t = d?.tehsils?.find((x) => x.id === selT);
    if (selT && !t) setSelT(null);
    const u = t?.ucs?.find((x) => x.id === selU);
    if (selU && !u) setSelU(null);
  }, [tree, selD, selT, selU]);

  if (!isSuper) {
    return (
      <div className="space-y-6">
        <h1 className="t-page text-foreground">Districts &amp; Localities</h1>
        <EmptyState
          icon={ShieldAlert}
          title="Geography management is restricted to the Super Admin"
          hint="District, tehsil, union council and locality records can only be changed by the division administrator."
        />
      </div>
    );
  }

  const district = tree.find((d) => d.id === selD) ?? null;
  const tehsil = district?.tehsils?.find((t) => t.id === selT) ?? null;
  const uc = tehsil?.ucs?.find((u) => u.id === selU) ?? null;

  async function create() {
    if (!addType) return;
    const name = form.name.trim();
    if (!name) {
      toast.error("Name is required");
      return;
    }
    setBusy(true);
    try {
      const body: Record<string, unknown> = { type: addType, name };
      if (addType === "district") {
        body.code = form.code.trim();
        if (form.lat.trim()) body.lat = Number(form.lat);
        if (form.lng.trim()) body.lng = Number(form.lng);
      }
      if (addType === "tehsil") body.parentId = selD;
      if (addType === "uc") body.parentId = selT;
      if (addType === "locality") {
        body.parentId = selU;
        if (form.lat.trim()) body.lat = Number(form.lat);
        if (form.lng.trim()) body.lng = Number(form.lng);
      }
      const created = await api.post<{ id: string }>("/api/geography", body);
      toast.success(`${name} added`);
      setAddType(null);
      setForm(EMPTY_FORM);
      await refresh(created.id);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not create record");
    } finally {
      setBusy(false);
    }
  }

  async function rename() {
    if (!renameDlg) return;
    const name = renameDlg.name.trim();
    if (!name) {
      toast.error("Name is required");
      return;
    }
    setBusy(true);
    try {
      await api.patch("/api/geography", { type: renameDlg.type, id: renameDlg.id, name });
      toast.success("Renamed");
      setRenameDlg(null);
      await refresh();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not rename");
    } finally {
      setBusy(false);
    }
  }

  async function remove(type: GeoType, id: string, name: string) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete("/api/geography", { type, id });
      toast.success(`${name} deleted`);
      await refresh();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not delete");
    }
  }

  const ADD_LABELS: Record<GeoType, { title: string; desc: string }> = {
    district: { title: "Add district", desc: "Create a new district within Malakand Division." },
    tehsil: { title: "Add tehsil", desc: `A new tehsil under ${district?.name ?? "the selected district"}.` },
    uc: { title: "Add union council", desc: `A new union council under ${tehsil?.name ?? "the selected tehsil"}.` },
    locality: { title: "Add locality", desc: `A new village or locality under ${uc?.name ?? "the selected union council"}.` },
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="t-page text-foreground">Districts &amp; Localities</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Administrative geography of Malakand Division — districts, tehsils, union councils and localities
        </p>
      </div>

      {loading && tree.length === 0 ? (
        <Spinner />
      ) : tree.length === 0 ? (
        <EmptyState icon={MapPinned} title="No geography defined yet" hint="Start by adding the districts of Malakand Division." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          {/* Left: districts */}
          <div className="rounded-xl border bg-card p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-foreground">Districts</h2>
              <Button
                size="sm"
                variant="outline"
                className="h-8 rounded-full"
                onClick={() => {
                  setForm(EMPTY_FORM);
                  setAddType("district");
                }}
                aria-label="Add district"
              >
                <Plus className="h-3.5 w-3.5" /> Add district
              </Button>
            </div>
            <ul className="mt-3 max-h-[560px] space-y-1 overflow-y-auto custom-scrollbar" aria-label="Districts list">
              {tree.map((d) => (
                <li key={d.id}>
                  <button
                    onClick={() => {
                      setSelD(d.id);
                      setSelT(null);
                      setSelU(null);
                    }}
                    aria-label={`Select district ${d.name}`}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition",
                      selD === d.id ? "bg-primary text-primary-foreground" : "text-foreground/85 hover:bg-secondary"
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate">{d.name}</span>
                      <span className={cn("block text-[10px] font-medium", selD === d.id ? "text-white/70" : "text-muted-foreground")}>
                        {d.code ? `${d.code} • ` : ""}{d.tehsils?.length ?? 0} tehsils
                      </span>
                    </span>
                    <ChevronRight className={cn("h-4 w-4 shrink-0", selD === d.id ? "text-white/80" : "text-muted-foreground")} />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: tehsils / UCs / localities */}
          <div className="space-y-4">
            {/* Tehsils */}
            <div className="rounded-xl border bg-card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-extrabold text-foreground">Tehsils</h2>
                  <p className="text-xs text-muted-foreground">
                    {district ? `${district.name} — ${district.tehsils?.length ?? 0} tehsils` : "Select a district from the left"}
                  </p>
                </div>
                {district && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-full"
                    onClick={() => {
                      setForm(EMPTY_FORM);
                      setAddType("tehsil");
                    }}
                    aria-label="Add tehsil"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add tehsil
                  </Button>
                )}
              </div>
              {district ? (
                (district.tehsils?.length ?? 0) === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">No tehsils in this district yet.</p>
                ) : (
                  <ul className="mt-3 max-h-60 space-y-1 overflow-y-auto custom-scrollbar">
                    {district.tehsils?.map((t) => (
                      <li key={t.id} className="ms-3 border-s ps-3">
                        <div
                          className={cn(
                            "flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition",
                            selT === t.id ? "bg-secondary font-bold" : "hover:bg-secondary/50"
                          )}
                        >
                          <button
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                            onClick={() => {
                              setSelT(t.id);
                              setSelU(null);
                            }}
                            aria-label={`Select tehsil ${t.name}`}
                          >
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                            <span className="truncate font-semibold text-foreground/90">{t.name}</span>
                            <span className="shrink-0 text-[11px] font-medium text-muted-foreground">{t.ucs?.length ?? 0} UCs</span>
                          </button>
                          <div className="flex shrink-0 gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label={`Rename ${t.name}`} onClick={() => setRenameDlg({ type: "tehsil", id: t.id, name: t.name })}>
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-red-700 hover:bg-red-50 hover:text-red-800" aria-label={`Delete ${t.name}`} onClick={() => remove("tehsil", t.id, t.name)}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )
              ) : (
                <p className="py-6 text-center text-sm text-muted-foreground">Pick a district to manage its tehsils.</p>
              )}
            </div>

            {/* UCs */}
            <div className="rounded-xl border bg-card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-extrabold text-foreground">Union Councils</h2>
                  <p className="text-xs text-muted-foreground">
                    {tehsil ? `${tehsil.name} — ${tehsil.ucs?.length ?? 0} UCs` : "Select a tehsil above"}
                  </p>
                </div>
                {tehsil && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-full"
                    onClick={() => {
                      setForm(EMPTY_FORM);
                      setAddType("uc");
                    }}
                    aria-label="Add union council"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add UC
                  </Button>
                )}
              </div>
              {tehsil ? (
                (tehsil.ucs?.length ?? 0) === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">No union councils in this tehsil yet.</p>
                ) : (
                  <ul className="mt-3 max-h-60 space-y-1 overflow-y-auto custom-scrollbar">
                    {tehsil.ucs?.map((u) => (
                      <li key={u.id} className="ms-3 border-s ps-3">
                        <div
                          className={cn(
                            "flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition",
                            selU === u.id ? "bg-secondary font-bold" : "hover:bg-secondary/50"
                          )}
                        >
                          <button
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                            onClick={() => setSelU(u.id)}
                            aria-label={`Select union council ${u.name}`}
                          >
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                            <span className="truncate font-semibold text-foreground/90">{u.name}</span>
                            <span className="shrink-0 text-[11px] font-medium text-muted-foreground">{u.localities?.length ?? 0} localities</span>
                          </button>
                          <div className="flex shrink-0 gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label={`Rename ${u.name}`} onClick={() => setRenameDlg({ type: "uc", id: u.id, name: u.name })}>
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-red-700 hover:bg-red-50 hover:text-red-800" aria-label={`Delete ${u.name}`} onClick={() => remove("uc", u.id, u.name)}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )
              ) : (
                <p className="py-6 text-center text-sm text-muted-foreground">Pick a tehsil to manage its union councils.</p>
              )}
            </div>

            {/* Localities */}
            <div className="rounded-xl border bg-card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-extrabold text-foreground">Localities</h2>
                  <p className="text-xs text-muted-foreground">
                    {uc ? `${uc.name} — ${uc.localities?.length ?? 0} localities` : "Select a union council above"}
                  </p>
                </div>
                {uc && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-full"
                    onClick={() => {
                      setForm(EMPTY_FORM);
                      setAddType("locality");
                    }}
                    aria-label="Add locality"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add locality
                  </Button>
                )}
              </div>
              {uc ? (
                (uc.localities?.length ?? 0) === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">No localities in this union council yet.</p>
                ) : (
                  <ul className="mt-3 max-h-72 space-y-1 overflow-y-auto custom-scrollbar">
                    {uc.localities?.map((l) => (
                      <li key={l.id} className="ms-3 border-s ps-3">
                        <div className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition hover:bg-secondary/50">
                          <div className="min-w-0 ps-6">
                            <p className="truncate font-semibold text-foreground/90">{l.name}</p>
                            {l.lat != null && l.lng != null && (
                              <p className="font-mono text-[10px] text-muted-foreground">{Number(l.lat).toFixed(4)}, {Number(l.lng).toFixed(4)}</p>
                            )}
                          </div>
                          <div className="flex shrink-0 gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label={`Rename ${l.name}`} onClick={() => setRenameDlg({ type: "locality", id: l.id, name: l.name })}>
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-red-700 hover:bg-red-50 hover:text-red-800" aria-label={`Delete ${l.name}`} onClick={() => remove("locality", l.id, l.name)}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )
              ) : (
                <p className="py-6 text-center text-sm text-muted-foreground">Pick a union council to manage its villages and localities.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add dialog */}
      <Dialog open={!!addType} onOpenChange={(v) => !v && setAddType(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{addType ? ADD_LABELS[addType].title : ""}</DialogTitle>
            <DialogDescription>{addType ? ADD_LABELS[addType].desc : ""}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label htmlFor="geo-name" className="mb-1.5 block text-xs font-semibold text-foreground/80">Name *</Label>
              <Input id="geo-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Dargai" />
            </div>
            {addType === "district" && (
              <div>
                <Label htmlFor="geo-code" className="mb-1.5 block text-xs font-semibold text-foreground/80">Code (optional)</Label>
                <Input id="geo-code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="e.g. MD" maxLength={4} />
              </div>
            )}
            {(addType === "district" || addType === "locality") && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="geo-lat" className="mb-1.5 block text-xs font-semibold text-foreground/80">Latitude</Label>
                  <Input id="geo-lat" type="number" step="any" value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} placeholder="34.6" />
                </div>
                <div>
                  <Label htmlFor="geo-lng" className="mb-1.5 block text-xs font-semibold text-foreground/80">Longitude</Label>
                  <Input id="geo-lng" type="number" step="any" value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} placeholder="72.1" />
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setAddType(null)}>Cancel</Button>
            <Button onClick={create} disabled={busy}>{busy ? "Saving…" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rename dialog */}
      <Dialog open={!!renameDlg} onOpenChange={(v) => !v && setRenameDlg(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Rename</DialogTitle>
            <DialogDescription>Update the display name of this record.</DialogDescription>
          </DialogHeader>
          <div>
            <Label htmlFor="geo-rename" className="mb-1.5 block text-xs font-semibold text-foreground/80">Name *</Label>
            <Input
              id="geo-rename"
              value={renameDlg?.name ?? ""}
              onChange={(e) => setRenameDlg((r) => (r ? { ...r, name: e.target.value } : r))}
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRenameDlg(null)}>Cancel</Button>
            <Button onClick={rename} disabled={busy}>{busy ? "Saving…" : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export { GeographyView };
export default GeographyView;

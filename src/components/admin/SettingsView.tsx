"use client";

import { useCallback, useEffect, useState } from "react";
import { Save, ShieldAlert, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { Spinner, EmptyState } from "@/components/shared/Primitives";
import { toast } from "sonner";

const TEXT_FIELDS: { key: string; label: string; placeholder?: string }[] = [
  { key: "platformName", label: "Platform name", placeholder: "Green & Clean Malakand" },
  { key: "tagline", label: "Tagline", placeholder: "Together for a Cleaner, Greener Malakand" },
  { key: "commissionerLine", label: "Commissioner line", placeholder: "Directions of the Commissioner Malakand" },
  { key: "supervisionLine", label: "Supervision line", placeholder: "Under the supervision of…" },
  { key: "contactEmail", label: "Contact email", placeholder: "info@gcmalakand.example" },
  { key: "contactPhone", label: "Contact phone", placeholder: "+92 …" },
  { key: "contactAddress", label: "Contact address", placeholder: "Commissioner Office, Malakand" },
];

const TEXTAREA_FIELDS: { key: string; label: string; rows: number }[] = [
  { key: "visionText", label: "Vision statement", rows: 4 },
  { key: "missionText", label: "Mission statement", rows: 5 },
  { key: "footerNote", label: "Footer note", rows: 2 },
];

function SettingsView() {
  const { user, setSettings } = useAppStore();
  const isSuper = user?.role === "SUPER_ADMIN";

  const [form, setForm] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get<{ settings: Record<string, string> }>("/api/settings");
      setForm(res.settings);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not load settings");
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
        <h1 className="t-page text-foreground">System Settings</h1>
        <EmptyState
          icon={ShieldAlert}
          title="System settings are restricted to the Super Admin"
          hint="Platform identity, contact details and registration policy can only be changed by the division administrator."
        />
      </div>
    );
  }

  const bool = (key: string) => form[key] !== "false";

  async function save() {
    setSaving(true);
    try {
      const body: Record<string, string> = {};
      for (const f of TEXT_FIELDS) body[f.key] = form[f.key] ?? "";
      for (const f of TEXTAREA_FIELDS) body[f.key] = form[f.key] ?? "";
      body.leaderboardEnabled = bool("leaderboardEnabled") ? "true" : "false";
      body.aiEnabled = bool("aiEnabled") ? "true" : "false";
      body.registrationMode = form.registrationMode ?? "AUTO_APPROVE";
      const res = await api.patch<{ settings: Record<string, string> }>("/api/settings", body);
      setForm(res.settings);
      setSettings(res.settings);
      toast.success("Settings saved — changes apply immediately across the platform");
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not save settings");
    } finally {
      setSaving(false);
    }
  }

  if (loading && Object.keys(form).length === 0) {
    return <Spinner />;
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-page text-foreground">System Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">Platform identity, public content and registration policy — changes apply immediately</p>
        </div>
        <Button className="rounded-full" onClick={save} disabled={saving} aria-label="Save settings">
          <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save settings"}
        </Button>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {/* Identity & contact */}
        <div className="rounded-xl border bg-card p-4 sm:p-6">
          <h2 className="text-base font-extrabold text-foreground">Identity &amp; contact</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Shown across the public website, reports and printed material</p>
          <div className="mt-4 space-y-3">
            {TEXT_FIELDS.map((f) => (
              <div key={f.key}>
                <Label htmlFor={`set-${f.key}`} className="mb-1.5 block text-xs font-semibold text-foreground/80">{f.label}</Label>
                <Input
                  id={`set-${f.key}`}
                  value={form[f.key] ?? ""}
                  placeholder={f.placeholder}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Statements */}
        <div className="rounded-xl border bg-card p-4 sm:p-6">
          <h2 className="text-base font-extrabold text-foreground">Public statements</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Vision, mission and footer text displayed on the public site</p>
          <div className="mt-4 space-y-3">
            {TEXTAREA_FIELDS.map((f) => (
              <div key={f.key}>
                <Label htmlFor={`set-${f.key}`} className="mb-1.5 block text-xs font-semibold text-foreground/80">{f.label}</Label>
                <Textarea
                  id={`set-${f.key}`}
                  rows={f.rows}
                  value={form[f.key] ?? ""}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Feature toggles */}
        <div className="rounded-xl border bg-card p-4 sm:p-6">
          <h2 className="text-base font-extrabold text-foreground">Features &amp; registration</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Control public features and how new volunteers join</p>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-lg border bg-secondary/40 p-3">
              <div>
                <Label htmlFor="set-leaderboard" className="text-sm font-semibold">Public leaderboard</Label>
                <p className="text-xs text-muted-foreground">Show community champion rankings on the public website</p>
              </div>
              <Switch
                id="set-leaderboard"
                checked={bool("leaderboardEnabled")}
                onCheckedChange={(v) => setForm({ ...form, leaderboardEnabled: v ? "true" : "false" })}
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border bg-secondary/40 p-3">
              <div>
                <Label htmlFor="set-ai" className="text-sm font-semibold">AI assistant</Label>
                <p className="text-xs text-muted-foreground">Enable the in-app AI helper (falls back to a rule-based assistant when off)</p>
              </div>
              <Switch
                id="set-ai"
                checked={bool("aiEnabled")}
                onCheckedChange={(v) => setForm({ ...form, aiEnabled: v ? "true" : "false" })}
              />
            </div>
            <div className="rounded-lg border bg-secondary/40 p-3">
              <Label className="text-sm font-semibold">Volunteer registration mode</Label>
              <Select
                value={form.registrationMode ?? "AUTO_APPROVE"}
                onValueChange={(v) => setForm({ ...form, registrationMode: v })}
              >
                <SelectTrigger aria-label="Registration mode" className="mt-1.5 w-full sm:w-72">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AUTO_APPROVE">Auto-approve new registrations</SelectItem>
                  <SelectItem value="REQUIRE_APPROVAL">Require admin approval</SelectItem>
                </SelectContent>
              </Select>
              <p className="mt-1.5 text-xs text-muted-foreground">
                {form.registrationMode === "REQUIRE_APPROVAL"
                  ? "New volunteers must be approved by an administrator before they can sign in."
                  : "New volunteers can sign in immediately after registering."}
              </p>
            </div>
          </div>
        </div>

        {/* Statistics policy */}
        <div className="rounded-xl border border-[#D8B34A]/40 bg-[#D8B34A]/10 p-4 sm:p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#B98A1F]" />
            <h2 className="text-base font-extrabold text-foreground">Official statistics policy</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-foreground/85">
            Public figures only include <strong>VERIFIED</strong> activities. Draft, submitted, under-review, correction and
            rejected records never count toward public statistics, leaderboards, maps or reports of official impact.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-foreground/70">
            This policy cannot be changed here — it is enforced by the verification system itself. Every verified record
            carries a reviewer trail, and rejected records always carry a written reason.
          </p>
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#D8B34A]/40 bg-white/60 p-3 text-xs text-foreground/80">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B98A1F]" />
            <p>Review carefully before verifying — verification is what makes a figure official.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export { SettingsView };
export default SettingsView;

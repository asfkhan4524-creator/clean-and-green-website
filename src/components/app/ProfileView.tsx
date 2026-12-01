"use client";

import { useEffect, useState } from "react";
import { LogOut, Save, ShieldAlert, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { api, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { GeographySelect, type GeoValue } from "@/components/shared/GeographySelect";
import { AvatarUpload } from "@/components/shared/PhotoUploader";
import { compressImage } from "@/lib/client/image";
import { Spinner } from "@/components/shared/Primitives";
import { VOLUNTEER_CATEGORIES } from "@/lib/constants";
import { toast } from "sonner";
import type { SessionUser } from "@/lib/auth";

function fmtDate(d: string | Date | undefined): string {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export function ProfileView() {
  const { user, setUser, navigate } = useAppStore();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // personal info form
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [village, setVillage] = useState("");
  const [category, setCategory] = useState("");
  const [skills, setSkills] = useState("");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [geo, setGeo] = useState<GeoValue>({});
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | null>(null);
  const [avatarChanged, setAvatarChanged] = useState(false);
  const [compressing, setCompressing] = useState(false);

  // password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await api.get<{ user: SessionUser }>("/api/profile");
        if (!alive) return;
        applyUser(r.user);
      } catch (e) {
        if (alive) toast.error(e instanceof ApiClientError ? e.message : "Could not load your profile");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
     
  }, []);

  function applyUser(u: SessionUser) {
    setFullName(u.fullName ?? "");
    setEmail(u.email ?? "");
    setPhone(u.phone ?? "");
    setAddress(u.address ?? "");
    setVillage(u.village ?? "");
    setCategory(u.category ?? "");
    setSkills(u.skills ?? "");
    setEmailNotifications(u.emailNotifications);
    setGeo({ districtId: u.districtId, tehsilId: u.tehsilId, unionCouncilId: u.unionCouncilId });
    setAvatarChanged(false);
  }

  async function handleAvatarPick(file: File) {
    setCompressing(true);
    try {
      const dataUrl = await compressImage(file, 400, 0.85);
      setAvatarDataUrl(dataUrl);
      setAvatarChanged(true);
    } catch {
      toast.error("Could not process that image. Please try another file.");
    } finally {
      setCompressing(false);
    }
  }

  async function saveProfile() {
    if (fullName.trim().length < 3) {
      toast.error("Name must be at least 3 characters");
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (!geo.districtId) {
      toast.error("Please select your district");
      return;
    }
    setSaving(true);
    try {
      const body: Record<string, unknown> = {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        village: village.trim(),
        skills: skills.trim(),
        category,
        emailNotifications,
        districtId: geo.districtId ?? null,
        tehsilId: geo.tehsilId ?? null,
        unionCouncilId: geo.unionCouncilId ?? null,
      };
      if (avatarChanged && avatarDataUrl) body.avatarDataUrl = avatarDataUrl;
      const r = await api.put<{ user: SessionUser }>("/api/profile", body);
      setUser(r.user);
      applyUser(r.user);
      toast.success("Profile updated");
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not save your profile");
    } finally {
      setSaving(false);
    }
  }

  async function changePassword() {
    if (!currentPassword) {
      toast.error("Please enter your current password");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match");
      return;
    }
    setChangingPassword(true);
    try {
      await api.post("/api/profile/password", { currentPassword, newPassword });
      toast.success("Password changed successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not change your password");
    } finally {
      setChangingPassword(false);
    }
  }

  async function signOut() {
    setSigningOut(true);
    try {
      await api.post("/api/auth/logout");
      setUser(null);
      navigate("home");
    } catch {
      toast.error("Could not sign out");
    } finally {
      setSigningOut(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl">
        <Spinner />
      </div>
    );
  }

  const avatarPreview = avatarChanged && avatarDataUrl ? avatarDataUrl : user?.hasAvatar ? `/api/avatar/${user.id}` : null;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* ============ Page header ============ */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-page text-foreground">My profile</h1>
          <p className="mt-1 text-sm text-muted-foreground">Keep your contact details and location up to date for verification purposes.</p>
        </div>
        {user?.volunteerCode && (
          <span className="rounded-full border border-[#D8B34A]/50 bg-[#D8B34A]/15 px-3 py-1 font-mono text-xs font-bold text-[#8a6a10]">
            {user.volunteerCode}
          </span>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        {/* ============ Left: personal information ============ */}
        <Card className="rounded-2xl border-border/70 lg:col-span-3">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-extrabold">Personal information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border bg-secondary/40 p-4">
              <AvatarUpload
                dataUrl={avatarPreview}
                onChange={handleAvatarPick}
                uploading={compressing}
              />
              <p className="mt-2 text-xs text-muted-foreground">Square photos work best. Maximum 400KB after compression.</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="pf-name">Full name *</Label>
                <Input id="pf-name" className="h-11" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pf-email">Email</Label>
                <Input id="pf-email" type="email" className="h-11" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pf-phone">Phone</Label>
                <Input id="pf-phone" type="tel" className="h-11" placeholder="03xx-xxxxxxx" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pf-code">Volunteer code</Label>
                <Input id="pf-code" className="h-11 font-mono" value={user?.volunteerCode ?? "—"} disabled readOnly aria-readonly />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pf-village">Village / locality</Label>
                <Input id="pf-village" className="h-11" value={village} onChange={(e) => setVillage(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Member since</Label>
                <Input className="h-11" value={fmtDate(user?.createdAt)} disabled readOnly aria-readonly />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Home location (district / tehsil / union council)</Label>
              <GeographySelect value={geo} onChange={(v) => setGeo(v)} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pf-address">Address</Label>
              <Input id="pf-address" className="h-11" placeholder="Street, mohalla or landmark" value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Volunteer category</Label>
                <Select value={category || undefined} onValueChange={setCategory}>
                  <SelectTrigger className="h-11 w-full" aria-label="Volunteer category">
                    <SelectValue placeholder="Select your category" />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {VOLUNTEER_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl border p-3">
                <div>
                  <Label htmlFor="pf-notify" className="text-sm font-semibold">Email notifications</Label>
                  <p className="text-xs text-muted-foreground">Verification results and campaign updates.</p>
                </div>
                <Switch
                  id="pf-notify"
                  checked={emailNotifications}
                  onCheckedChange={setEmailNotifications}
                  aria-label="Email notifications"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pf-skills">Skills & interests</Label>
              <Textarea
                id="pf-skills"
                rows={3}
                placeholder="e.g. First aid, community mobilization, social media, plantation care…"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
              />
            </div>

            <Separator />

            <Button
              className="h-11 w-full rounded-full bg-primary text-primary-foreground hover:bg-primary/90 sm:w-auto sm:px-8"
              onClick={saveProfile}
              disabled={saving || compressing}
            >
              <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save changes"}
            </Button>
          </CardContent>
        </Card>

        {/* ============ Right: security ============ */}
        <div className="space-y-5 lg:col-span-2">
          <Card className="rounded-2xl border-border/70">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base font-extrabold">
                <ShieldCheck className="h-4.5 w-4.5 text-primary" /> Account security
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="pw-current">Current password</Label>
                <Input id="pw-current" type="password" className="h-11" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pw-new">New password</Label>
                <Input id="pw-new" type="password" className="h-11" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pw-confirm">Confirm new password</Label>
                <Input id="pw-confirm" type="password" className="h-11" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                {confirmPassword !== "" && newPassword !== confirmPassword && (
                  <p className="text-xs font-semibold text-red-600">Passwords do not match.</p>
                )}
              </div>
              <Button
                variant="outline"
                className="h-11 w-full rounded-full font-bold"
                onClick={changePassword}
                disabled={changingPassword}
              >
                {changingPassword ? "Updating…" : "Change password"}
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/70">
            <CardContent className="space-y-3 p-5">
              <Button
                variant="outline"
                className="h-11 w-full rounded-full font-bold text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={signOut}
                disabled={signingOut}
              >
                <LogOut className="h-4 w-4" /> {signingOut ? "Signing out…" : "Sign out of this device"}
              </Button>
              <div className="rounded-xl border border-red-200 bg-red-50 p-3">
                <p className="flex items-center gap-1.5 text-xs font-bold text-red-800">
                  <ShieldAlert className="h-3.5 w-3.5" /> About account suspension
                </p>
                <p className="mt-1 text-xs leading-relaxed text-red-800/90">
                  If your account is suspended you will not be able to sign in or submit activities.
                  Contact your district coordinator or the platform administrator to appeal and restore access.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default ProfileView;

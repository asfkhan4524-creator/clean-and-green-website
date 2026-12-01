"use client";

import { useState } from "react";
import {
  HeartHandshake, ClipboardCheck, IdCard, Sprout, ChevronRight, Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { api, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { GeographySelect, type GeoValue } from "@/components/shared/GeographySelect";
import { Icon3D } from "@/components/shared/Icon3D";
import { VOLUNTEER_CATEGORIES } from "@/lib/constants";
import type { SessionUser } from "@/lib/auth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\-\s()]{7,15}$/;

const NEXT_STEPS = [
  {
    icon: ClipboardCheck, theme: "river",
    title: "1. Administrator review",
    text: "Your registration is reviewed by the district administration. If auto-approval is active for your area you get access instantly, otherwise approval usually completes within a few working days.",
  },
  {
    icon: IdCard, theme: "gold",
    title: "2. Unique volunteer ID",
    text: "On approval the platform generates your unique volunteer code (e.g. GCM-SWT-0027). Use it on your profile and quote it whenever you contact your local coordinator.",
  },
  {
    icon: Sprout, theme: "emerald",
    title: "3. Start recording impact",
    text: "Sign in, submit your first activity with photographs and measurements, and a coordinator will verify it. Verified work counts towards badges, leaderboards and official statistics.",
  },
];

export default function RegisterView() {
  const { setUser, navigate } = useAppStore();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [geoValue, setGeoValue] = useState<GeoValue>({});
  const [village, setVillage] = useState("");
  const [address, setAddress] = useState("");
  const [category, setCategory] = useState("");
  const [skills, setSkills] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  function clearError(key: string) {
    setErrors((e) => (e[key] ? { ...e, [key]: "" } : e));
  }

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = "Please enter your full name.";
    const hasEmail = !!email.trim();
    const hasPhone = !!phone.trim();
    if (!hasEmail && !hasPhone) {
      next.email = "Provide an email or a mobile number — at least one is required.";
      next.phone = "Provide a mobile number or an email — at least one is required.";
    } else {
      if (hasEmail && !EMAIL_RE.test(email.trim())) next.email = "Please enter a valid email address.";
      if (hasPhone && !PHONE_RE.test(phone.trim())) next.phone = "Please enter a valid mobile number.";
    }
    if (password.length < 8) next.password = "Password must be at least 8 characters.";
    if (confirmPassword !== password) next.confirmPassword = "Passwords do not match.";
    if (!geoValue.districtId) next.districtId = "Please select your district.";
    if (!geoValue.tehsilId) next.tehsilId = "Please select your tehsil.";
    if (!geoValue.unionCouncilId) next.unionCouncilId = "Please select your union council.";
    if (!village.trim()) next.village = "Please enter your village or locality.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted fields before submitting.");
      return;
    }
    setBusy(true);
    try {
      const res = await api.post<{ user?: SessionUser; autoApproved?: boolean }>("/api/auth/register", {
        fullName: fullName.trim(),
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        password,
        districtId: geoValue.districtId,
        tehsilId: geoValue.tehsilId,
        unionCouncilId: geoValue.unionCouncilId,
        village: village.trim(),
        address: address.trim() || undefined,
        category: category || undefined,
        skills: skills.trim() || undefined,
      });
      if (res.autoApproved) {
        const me = await api.get<{ user: SessionUser }>("/api/auth/me");
        const user = me.user ?? (me as unknown as SessionUser);
        setUser(user);
        toast.success(
          user.volunteerCode
            ? `Welcome to Clean & Green Malakand — your volunteer ID is ${user.volunteerCode}`
            : "Welcome to Clean & Green Malakand"
        );
        navigate("dashboard");
      } else {
        toast.success("Registration received — awaiting administrator approval");
        navigate("login");
      }
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Registration failed — please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-secondary/40 px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header with photo band */}
        <div className="relative overflow-hidden rounded-3xl border shadow-[0_20px_50px_-24px_rgba(6,59,43,0.5)]">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url(/images/community/community-sunset.jpg)" }}
            role="img"
            aria-label="Community members together at sunset"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#063B2B]/90 via-[#063B2B]/60 to-[#063B2B]/25" />
          <div className="relative z-10 flex flex-col items-start gap-3 p-6 sm:p-8">
            <span className="icon3d flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: "linear-gradient(135deg, #12A878 0%, #063B2B 100%)", border: "1px solid rgba(255,255,255,0.3)" }}>
              <HeartHandshake className="h-6 w-6 text-[#D8B34A]" />
            </span>
            <h1 className="t-h1 text-white">
              Join as a Volunteer
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-white/85">
              Register to record cleanliness drives, plantation and waste management work in your locality. Your
              submissions are verified by a local coordinator before they count in official statistics.
            </p>
          </div>
        </div>

        {/* Form card */}
        <form onSubmit={handleSubmit} noValidate className="rounded-2xl border bg-card p-6 sm:p-8">
          {/* Personal details */}
          <section aria-labelledby="reg-personal">
            <h2 id="reg-personal" className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
              Personal details
            </h2>
            <div className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="reg-fullname">Full name *</Label>
                <Input
                  id="reg-fullname"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    clearError("fullName");
                  }}
                  aria-invalid={!!errors.fullName}
                  placeholder="e.g. Ahmad Khan"
                />
                {errors.fullName && <p className="text-xs font-semibold text-red-700">{errors.fullName}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="reg-email">Email</Label>
                  <Input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearError("email");
                    }}
                    aria-invalid={!!errors.email}
                    placeholder="you@example.com"
                  />
                  {errors.email && <p className="text-xs font-semibold text-red-700">{errors.email}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-phone">Mobile</Label>
                  <Input
                    id="reg-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearError("phone");
                    }}
                    aria-invalid={!!errors.phone}
                    placeholder="+92 3xx xxxxxxx"
                  />
                  {errors.phone && <p className="text-xs font-semibold text-red-700">{errors.phone}</p>}
                </div>
              </div>
              <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B98A1F]" />
                Provide an email or a mobile number — at least one is required, so the administration can reach you
                during approval.
              </p>
            </div>
          </section>

          {/* Security */}
          <section aria-labelledby="reg-security" className="mt-8">
            <h2 id="reg-security" className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
              Account security
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="reg-password">Password *</Label>
                <Input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearError("password");
                  }}
                  aria-invalid={!!errors.password}
                  placeholder="Minimum 8 characters"
                />
                {errors.password && <p className="text-xs font-semibold text-red-700">{errors.password}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-confirm">Confirm password *</Label>
                <Input
                  id="reg-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    clearError("confirmPassword");
                  }}
                  aria-invalid={!!errors.confirmPassword}
                  placeholder="Repeat your password"
                />
                {errors.confirmPassword && <p className="text-xs font-semibold text-red-700">{errors.confirmPassword}</p>}
              </div>
            </div>
          </section>

          {/* Location */}
          <section aria-labelledby="reg-location" className="mt-8">
            <h2 id="reg-location" className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
              Your locality
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <GeographySelect
                  value={geoValue}
                  onChange={(v) => {
                    setGeoValue(v);
                    setErrors({});
                  }}
                />
                {(errors.districtId || errors.tehsilId || errors.unionCouncilId) && (
                  <p className="mt-1.5 text-xs font-semibold text-red-700">
                    {errors.districtId || errors.tehsilId || errors.unionCouncilId}
                  </p>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="reg-village">Village / locality *</Label>
                  <Input
                    id="reg-village"
                    value={village}
                    onChange={(e) => {
                      setVillage(e.target.value);
                      clearError("village");
                    }}
                    aria-invalid={!!errors.village}
                    placeholder="e.g. Batkhela Bala"
                  />
                  {errors.village && <p className="text-xs font-semibold text-red-700">{errors.village}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-address">Address (optional)</Label>
                  <Input
                    id="reg-address"
                    autoComplete="street-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street or postal address"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Volunteer profile */}
          <section aria-labelledby="reg-profile" className="mt-8">
            <h2 id="reg-profile" className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
              Volunteer profile
            </h2>
            <div className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="reg-category">Volunteer category *</Label>
                <Select value={category} onValueChange={(v) => setCategory(v || "OTHER")}>
                  <SelectTrigger id="reg-category" aria-label="Volunteer category" className="w-full">
                    <SelectValue placeholder="Select your category" />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {VOLUNTEER_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-skills">Skills &amp; interests (optional)</Label>
                <Textarea
                  id="reg-skills"
                  rows={3}
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="e.g. community mobilization, first aid, photography, social media, plantation experience"
                />
              </div>
              <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <IdCard className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                A unique volunteer ID is generated automatically once your registration is approved — keep it for
                your records.
              </p>
            </div>
          </section>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              size="lg"
              className="btn-premium rounded-full px-8"
              disabled={busy}
            >
              {busy ? "Submitting…" : (<><HeartHandshake className="h-4.5 w-4.5" /> Submit registration</>)}
            </Button>
            <p className="text-xs text-muted-foreground">
              Already registered?{" "}
              <button type="button" className="font-bold text-primary hover:underline" onClick={() => navigate("login")}>
                Sign in
              </button>
            </p>
          </div>
        </form>

        {/* What happens next */}
        <div className="rounded-2xl border bg-card p-6 sm:p-8">
          <h2 className="t-h3 text-foreground">What happens next</h2>
          <div className="mt-5 space-y-5">
            {NEXT_STEPS.map((s, i) => (
              <div key={i} className="flex gap-4">
                <Icon3D icon={s.icon} theme={s.theme as any} size="md" className="shrink-0" />
                <div>
                  <h3 className="font-bold text-foreground">{s.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
          <Button variant="outline" className="mt-6 rounded-full" onClick={() => navigate("about")}>
            Learn about the initiative <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

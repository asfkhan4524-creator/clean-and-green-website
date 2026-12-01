"use client";

import { useState } from "react";
import { Leaf, Eye, EyeOff, KeyRound, LogIn, UserPlus, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { api, ApiClientError } from "@/lib/client/api";
import { BrandMark } from "@/components/shared/BrandMark";
import { useAppStore } from "@/lib/client/store";
import type { SessionUser } from "@/lib/auth";

const DEMO_ACCOUNTS = [
  { label: "Super Admin", identifier: "superadmin@gcm.org.pk", password: "Admin@123" },
  { label: "District Admin (Swat)", identifier: "swat.admin@gcm.org.pk", password: "Admin@123" },
  { label: "Local Coordinator", identifier: "coordinator@gcm.org.pk", password: "Coord@123" },
  { label: "Community Volunteer", identifier: "volunteer@gcm.org.pk", password: "Vol@123" },
];

export default function LoginView({ nextView }: { nextView?: string }) {
  const { setUser, navigate } = useAppStore();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const next: Record<string, string> = {};
    if (!identifier.trim()) next.identifier = "Enter your email, mobile number or volunteer ID.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      await api.post("/api/auth/login", { identifier: identifier.trim(), password });
      const me = await api.get<{ user: SessionUser }>("/api/auth/me");
      const user = me.user ?? (me as unknown as SessionUser);
      setUser(user);
      toast.success(`Welcome back, ${user.fullName}`);
      navigate(nextView ?? (user.role === "VOLUNTEER" ? "dashboard" : "admin-dashboard"));
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Login failed — please check your details and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center bg-secondary/40 px-4 py-12 sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border bg-card shadow-[0_24px_60px_-24px_rgba(6,59,43,0.45)] lg:grid-cols-2">
        {/* Visual panel */}
        <div className="relative hidden min-h-[560px] lg:block">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url(/images/hero/hero-hills.jpg)" }}
            role="img"
            aria-label="Rolling green hills"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#063B2B]/95 via-[#063B2B]/40 to-[#063B2B]/20" />
          <div className="relative z-10 flex h-full flex-col justify-between p-8">
            <div className="flex items-center gap-2.5">
              <span className="icon3d flex h-10 w-10 items-center justify-center rounded-[13px]" style={{ background: "linear-gradient(135deg, #12A878 0%, #063B2B 100%)", border: "1px solid rgba(255,255,255,0.3)" }}>
                <BrandMark className="h-7 w-7" />
              </span>
              <p className="text-sm font-extrabold text-white">Clean &amp; Green Malakand</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold leading-snug text-white">
                Every verified activity is a step towards a cleaner, greener Division.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {["Record with photos", "Coordinate verification", "Counted impact"].map((chip) => (
                  <span key={chip} className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Form panel */}
        <div className="space-y-5 p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <span className="icon3d flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: "linear-gradient(135deg, #12A878 0%, #063B2B 100%)", border: "1px solid rgba(255,255,255,0.3)" }}>
              <Leaf className="h-6 w-6 text-[#D8B34A]" />
            </span>
            <h1 className="mt-4 t-page text-foreground">Welcome back</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Sign in to record activities, join campaigns and track your verified impact.
            </p>
          </div>

          <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="login-identifier">Email, mobile or volunteer ID</Label>
              <Input
                id="login-identifier"
                autoComplete="username"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  setErrors((er) => ({ ...er, identifier: "" }));
                }}
                aria-invalid={!!errors.identifier}
                placeholder="you@example.com"
              />
              {errors.identifier && <p className="text-xs font-semibold text-red-700">{errors.identifier}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="login-password">Password</Label>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  className="pr-10"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((er) => ({ ...er, password: "" }));
                  }}
                  aria-invalid={!!errors.password}
                  placeholder="Your password"
                />
                <button
                  type="button"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted-foreground hover:bg-muted"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs font-semibold text-red-700">{errors.password}</p>}
            </div>
            <Button
              type="submit"
              className="btn-premium w-full rounded-full"
              disabled={busy}
            >
              {busy ? "Signing in…" : (<><LogIn className="h-4 w-4" /> Sign in</>)}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            New to the platform?{" "}
            <button className="font-bold text-primary hover:underline" onClick={() => navigate("register")}>
              Join as a volunteer
            </button>
          </p>

          {/* Demo accounts helper */}
          <div className="rounded-2xl border border-dashed bg-secondary/30 p-4">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B98A1F]" />
              <div>
                <h2 className="text-sm font-bold text-foreground">Demo accounts</h2>
                <p className="text-xs text-muted-foreground">
                  Pre-seeded accounts for reviewing each role. Use the &quot;Use&quot; button to fill the form.
                </p>
              </div>
            </div>
            <div className="mt-3 space-y-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <div
                  key={acc.identifier}
                  className="flex items-center justify-between gap-3 rounded-xl border bg-background/70 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground">{acc.label}</p>
                    <p className="truncate text-[11px] font-mono text-muted-foreground">
                      {acc.identifier} / {acc.password}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="shrink-0 rounded-full"
                    onClick={() => {
                      setIdentifier(acc.identifier);
                      setPassword(acc.password);
                      setErrors({});
                    }}
                    aria-label={`Fill login form with ${acc.label} demo account`}
                  >
                    <KeyRound className="h-3.5 w-3.5" /> Use
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground">
            <UserPlus className="mr-1 inline h-3.5 w-3.5" />
            Volunteer registrations are reviewed by administrators before activation.
          </p>
        </div>
      </div>
    </div>
  );
}

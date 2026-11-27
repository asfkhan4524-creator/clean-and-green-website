"use client";

import { useCallback, useEffect, useState } from "react";
import { Bot, Info, KeyRound, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { api, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { Spinner, EmptyState } from "@/components/shared/Primitives";
import { toast } from "sonner";

interface AIConfig {
  aiEnabled: boolean;
  provider: string;
  model: string;
  apiKeyConfigured: boolean;
  capabilities: string[];
  guardrails: string[];
}

const KEY_GUARDRAIL = "AI cannot verify activities or modify official statistics";

function AIConfigView() {
  const { user } = useAppStore();
  const isSuper = user?.role === "SUPER_ADMIN";

  const [config, setConfig] = useState<AIConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get<{ config: AIConfig }>("/api/ai/config");
      setConfig(res.config);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not load AI configuration");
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
        <h1 className="t-page text-foreground">AI Assistant Config</h1>
        <EmptyState
          icon={ShieldAlert}
          title="AI configuration is restricted to the Super Admin"
          hint="The AI assistant helps volunteers write better submissions — it never verifies activities."
        />
      </div>
    );
  }

  async function toggleEnabled(v: boolean) {
    setSaving(true);
    try {
      const res = await api.patch<{ aiEnabled: boolean }>("/api/ai/config", { aiEnabled: v });
      setConfig((c) => (c ? { ...c, aiEnabled: res.aiEnabled } : c));
      toast.success(v ? "AI assistant enabled" : "AI assistant disabled — built-in rule-based assistant takes over");
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not update AI setting");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !config) {
    return <Spinner />;
  }

  const guardrails = config.guardrails.includes(KEY_GUARDRAIL)
    ? config.guardrails
    : [KEY_GUARDRAIL, ...config.guardrails];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="t-page text-foreground">AI Assistant Config</h1>
        <p className="mt-1 text-sm text-muted-foreground">Provider, capabilities and guardrails of the in-app AI helper</p>
      </div>

      {/* Status hero */}
      <div className="rounded-xl bg-forest p-6 text-forest-foreground sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
              <Bot className="h-6 w-6 text-[#D8B34A]" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white">AI Assistant</h2>
              <p className="text-sm text-forest-foreground/75">
                {config.aiEnabled ? "Enabled — signed-in users see the floating assistant" : "Disabled — built-in rule-based assistant is active"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-forest-foreground/85">Enabled</span>
            <Switch
              checked={config.aiEnabled}
              disabled={saving}
              aria-label="Toggle AI assistant"
              onCheckedChange={(v) => toggleEnabled(v)}
            />
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-forest-foreground/60">Provider</p>
            <p className="mt-1 text-sm font-semibold text-white">{config.provider}</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-forest-foreground/60">Model</p>
            <p className="mt-1 text-sm font-semibold text-white">{config.model}</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-forest-foreground/60">API key</p>
            <p className="mt-1">
              {config.apiKeyConfigured ? (
                <Badge variant="outline" className="border-emerald-300/40 bg-emerald-400/15 text-[11px] font-bold text-emerald-200">
                  <KeyRound className="me-1 h-3 w-3" /> Configured server-side
                </Badge>
              ) : (
                <Badge variant="outline" className="border-amber-300/40 bg-amber-400/15 text-[11px] font-bold text-amber-200">
                  Not configured
                </Badge>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Capabilities + guardrails */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-4 sm:p-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-primary" />
            <h2 className="text-base font-extrabold text-foreground">Capabilities</h2>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">What the assistant helps with</p>
          <ul className="mt-4 space-y-2.5">
            {config.capabilities.map((c) => (
              <li key={c} className="flex items-start gap-2.5 text-sm text-foreground/85">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary">
                  <Bot className="h-3.5 w-3.5 text-primary" />
                </span>
                {c}
              </li>
            ))}
            {config.capabilities.length === 0 && <li className="text-sm text-muted-foreground">No capabilities listed.</li>}
          </ul>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 sm:p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4.5 w-4.5 text-emerald-700" />
            <h2 className="text-base font-extrabold text-foreground">Guardrails</h2>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">Hard limits that keep official data safe</p>
          <ul className="mt-4 space-y-2.5">
            {guardrails.map((g, i) => (
              <li key={`${g}-${i}`} className={`flex items-start gap-2.5 text-sm ${i === 0 ? "font-bold text-emerald-900" : "text-foreground/85"}`}>
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                </span>
                {g}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Note */}
      <div className="flex items-start gap-2.5 rounded-xl border border-primary/25 bg-secondary/50 p-4 sm:p-5">
        <Info className="mt-0.5 h-4.5 w-4.5 shrink-0 text-primary" />
        <div className="text-sm leading-relaxed text-foreground/85">
          <p className="font-bold text-foreground">How the assistant appears</p>
          <p className="mt-1">
            Signed-in users see the assistant through a floating button in the app. When AI is disabled here — or the
            provider is temporarily unavailable — the button automatically falls back to a built-in rule-based assistant,
            so guidance remains available at all times.
          </p>
        </div>
      </div>
    </div>
  );
}

export { AIConfigView };
export default AIConfigView;

"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays, ClipboardCheck, MapPin, PlusCircle, User, UserCheck, UserMinus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { api, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { EmptyState, Spinner } from "@/components/shared/Primitives";
import { CampaignStatusBadge } from "@/components/shared/Badges";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface CampaignDTO {
  id: string;
  title: string;
  description: string;
  objectives?: string | null;
  startDate: string;
  endDate: string;
  location: string | null;
  targetParticipants: number;
  status: string;
  coordinator?: { id: string; fullName: string } | null;
  _count: { registrations: number; activities: number };
  joined: boolean;
}

function fmtDate(d: string | Date): string {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function joinClosed(status: string): boolean {
  return status === "COMPLETED" || status === "CANCELLED";
}

export function MyCampaignsView() {
  const { navigate } = useAppStore();
  const [tab, setTab] = useState<"all" | "mine">("all");
  const [campaigns, setCampaigns] = useState<CampaignDTO[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get<{ campaigns: CampaignDTO[] }>("/api/campaigns");
      setCampaigns(r.campaigns);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not load campaigns");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = (campaigns ?? []).filter((c) => (tab === "mine" ? c.joined : true));

  async function join(c: CampaignDTO) {
    setBusyId(c.id);
    try {
      await api.post(`/api/campaigns/${c.id}/register`);
      toast.success(`You joined "${c.title}"`);
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not join this campaign");
    } finally {
      setBusyId(null);
    }
  }

  async function withdraw(c: CampaignDTO) {
    setBusyId(c.id);
    try {
      await api.delete(`/api/campaigns/${c.id}/register`);
      toast.success(`You left "${c.title}"`);
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not leave this campaign");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* ============ Page header ============ */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-page text-foreground">Campaigns</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Join coordinated campaigns and link your activities to collective goals.
          </p>
        </div>
        <Button
          className="h-11 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
          onClick={() => navigate("submit-activity")}
        >
          <PlusCircle className="h-4 w-4" /> Submit activity
        </Button>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as "all" | "mine")}>
        <TabsList>
          <TabsTrigger value="all">All campaigns</TabsTrigger>
          <TabsTrigger value="mine">My campaigns</TabsTrigger>
        </TabsList>
      </Tabs>

      {loading ? (
        <Spinner />
      ) : visible.length === 0 ? (
        <Card className="rounded-2xl border-border/70">
          <CardContent className="p-0">
            <EmptyState
              icon={CalendarDays}
              title={tab === "mine" ? "You have not joined any campaign yet" : "No campaigns at the moment"}
              hint={
                tab === "mine"
                  ? "Browse the campaigns below and press Join to take part in coordinated community action."
                  : "New campaigns announced by the administration will appear here."
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((c) => {
            const joinedCount = c._count.registrations;
            const pct = c.targetParticipants > 0 ? Math.min(100, Math.round((joinedCount / c.targetParticipants) * 100)) : 0;
            return (
              <Card
                key={c.id}
                className={cn(
                  "flex flex-col rounded-2xl border-border/70",
                  c.joined && "border-emerald-300/70 ring-1 ring-emerald-200"
                )}
              >
                <CardContent className="flex flex-1 flex-col gap-3 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CampaignStatusBadge status={c.status} />
                    {c.joined && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                        <UserCheck className="h-3 w-3" /> Joined
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="text-base font-extrabold leading-snug text-foreground">{c.title}</h2>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
                  </div>

                  <div className="space-y-1 text-xs font-semibold text-muted-foreground">
                    <p className="flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-primary" />
                      {fmtDate(c.startDate)} — {fmtDate(c.endDate)}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      {c.location ?? "Division-wide"}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-primary" />
                      Coordinator: {c.coordinator?.fullName ?? "—"}
                    </p>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-muted-foreground">
                      <span>{joinedCount.toLocaleString()} of {c.targetParticipants.toLocaleString()} volunteers joined</span>
                      <span>{pct}%</span>
                    </div>
                    <Progress value={pct} className="h-2 bg-secondary" aria-label={`Participation progress ${pct}%`} />
                  </div>

                  <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <ClipboardCheck className="h-3.5 w-3.5 text-primary" />
                    {c._count.activities.toLocaleString()} activit{c._count.activities === 1 ? "y" : "ies"} recorded
                  </p>

                  <div className="mt-auto flex flex-wrap gap-2 pt-1">
                    {c.joined ? (
                      <>
                        <Button
                          variant="outline"
                          className="h-10 flex-1 rounded-full"
                          disabled={busyId === c.id}
                          onClick={() => withdraw(c)}
                        >
                          <UserMinus className="h-4 w-4" /> Withdraw
                        </Button>
                        <Button
                          className="h-10 flex-1 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
                          onClick={() => navigate("submit-activity")}
                        >
                          <PlusCircle className="h-4 w-4" /> Submit activity
                        </Button>
                      </>
                    ) : joinClosed(c.status) ? (
                      <TooltipProvider delayDuration={200}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="w-full">
                              <Button variant="outline" className="h-10 w-full rounded-full" disabled>
                                <UserCheck className="h-4 w-4" /> Join campaign
                              </Button>
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            {c.status === "COMPLETED"
                              ? "This campaign has been completed — joining is closed."
                              : "This campaign was cancelled — joining is closed."}
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ) : (
                      <Button
                        className="h-10 w-full rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
                        disabled={busyId === c.id}
                        onClick={() => join(c)}
                      >
                        <UserCheck className="h-4 w-4" /> {busyId === c.id ? "Joining…" : "Join campaign"}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyCampaignsView;

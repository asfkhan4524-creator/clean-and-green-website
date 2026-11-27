"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bell, CheckCheck, ClipboardCheck, ClipboardList, HeartHandshake, ListPlus,
  Megaphone, PencilLine, ShieldAlert, Trash2, UserCheck, XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { EmptyState, Spinner } from "@/components/shared/Primitives";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface NotificationDTO {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  read: boolean;
  createdAt: string;
}

const TYPE_STYLES: Record<string, { icon: React.ElementType; cls: string }> = {
  ACTIVITY_VERIFIED: { icon: ClipboardCheck, cls: "bg-emerald-100 text-emerald-700" },
  ACTIVITY_REJECTED: { icon: XCircle, cls: "bg-red-100 text-red-700" },
  CORRECTION_REQUESTED: { icon: PencilLine, cls: "bg-amber-100 text-amber-800" },
  CAMPAIGN_ANNOUNCED: { icon: Megaphone, cls: "bg-[#D8B34A]/20 text-[#8a6a10]" },
  REGISTRATION_APPROVED: { icon: UserCheck, cls: "bg-emerald-100 text-emerald-700" },
  ACTIVITY_SUBMITTED: { icon: ListPlus, cls: "bg-secondary text-primary" },
  WELCOME: { icon: HeartHandshake, cls: "bg-emerald-100 text-emerald-700" },
  TASK_ASSIGNED: { icon: ClipboardList, cls: "bg-secondary text-primary" },
  ACCOUNT_SUSPENDED: { icon: ShieldAlert, cls: "bg-red-100 text-red-700" },
};

function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function NotificationsView() {
  const { navigate, setUnread } = useAppStore();
  const [items, setItems] = useState<NotificationDTO[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get<{ notifications: NotificationDTO[]; unread: number }>("/api/notifications");
      setItems(r.notifications);
      setUnread(r.unread);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not load notifications");
    } finally {
      setLoading(false);
    }
  }, [setUnread]);

  useEffect(() => {
    load();
  }, [load]);

  const unreadCount = (items ?? []).filter((n) => !n.read).length;

  async function markAllRead() {
    if (unreadCount === 0) {
      toast.info("Everything is already read");
      return;
    }
    setBusy(true);
    try {
      await api.post("/api/notifications", { all: true });
      setItems((prev) => (prev ?? []).map((n) => ({ ...n, read: true })));
      setUnread(0);
      toast.success("All notifications marked as read");
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not mark notifications as read");
    } finally {
      setBusy(false);
    }
  }

  async function clearAll() {
    if (!confirm("Clear all notifications? This cannot be undone.")) return;
    setBusy(true);
    try {
      await api.delete("/api/notifications");
      setItems([]);
      setUnread(0);
      toast.success("Notifications cleared");
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not clear notifications");
    } finally {
      setBusy(false);
    }
  }

  async function openItem(n: NotificationDTO) {
    try {
      if (!n.read) {
        await api.post("/api/notifications", { id: n.id });
        setItems((prev) => (prev ?? []).map((x) => (x.id === n.id ? { ...x, read: true } : x)));
        setUnread(Math.max(0, useAppStore.getState().unread - 1));
      }
      if (n.link) navigate(n.link);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not update the notification");
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* ============ Page header ============ */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-page text-foreground">Notifications</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}` : "You are all caught up."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="rounded-full" onClick={markAllRead} disabled={busy || loading}>
            <CheckCheck className="h-4 w-4" /> Mark all read
          </Button>
          <Button
            variant="ghost"
            className="rounded-full text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={clearAll}
            disabled={busy || loading || (items ?? []).length === 0}
          >
            <Trash2 className="h-4 w-4" /> Clear all
          </Button>
        </div>
      </div>

      <Card className="rounded-2xl border-border/70">
        <CardContent className="p-0">
          {loading ? (
            <Spinner />
          ) : !items || items.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No notifications yet"
              hint="Updates about your activities, campaigns and account will appear here."
            />
          ) : (
            <ul className="max-h-[70vh] divide-y overflow-y-auto custom-scrollbar">
              {items.map((n) => {
                const style = TYPE_STYLES[n.type] ?? { icon: Bell, cls: "bg-muted text-muted-foreground" };
                const Icon = style.icon;
                return (
                  <li key={n.id}>
                    <button
                      className={cn(
                        "flex w-full items-start gap-3 p-4 text-left transition hover:bg-muted/60",
                        !n.read && "bg-secondary/50"
                      )}
                      onClick={() => openItem(n)}
                      aria-label={`${n.title}${n.link ? " — open" : ""}`}
                    >
                      <div className={cn("mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full", style.cls)}>
                        <Icon className="h-4.5 w-4.5" aria-hidden />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className={cn("truncate text-sm", n.read ? "font-semibold text-foreground/80" : "font-bold text-foreground")}>
                            {n.title}
                          </p>
                          {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
                        </div>
                        {n.body && <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{n.body}</p>}
                        <p className="mt-1 text-[11px] font-medium text-muted-foreground/80">{timeAgo(n.createdAt)}</p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default NotificationsView;

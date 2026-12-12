"use client";

import { useCallback, useEffect, useState } from "react";
import { Camera, ChevronLeft, ChevronRight, ClipboardList, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, qs, ApiClientError } from "@/lib/client/api";
import { EmptyState, Spinner } from "@/components/shared/Primitives";
import { StatusBadge } from "@/components/shared/Badges";
import { ActivityDetailDialog } from "@/components/shared/ActivityDetailDialog";
import { toast } from "sonner";

interface ActivityRow {
  id: string;
  code: string;
  title: string;
  date: string;
  village: string | null;
  status: string;
  rejectionReason: string | null;
  correctionNote: string | null;
  category: { id: string; name: string; color: string | null };
  district?: { id: string; name: string } | null;
  tehsil?: { id: string; name: string } | null;
  campaign?: { id: string; title: string } | null;
  _count: { photos: number };
}
interface PageResult {
  total: number;
  page: number;
  pageSize: number;
  items: ActivityRow[];
}

type Tab = "all" | "verified" | "pending" | "attention" | "drafts";

const TAB_STATUS: Record<Tab, string[]> = {
  all: [],
  verified: ["VERIFIED"],
  pending: ["SUBMITTED", "UNDER_REVIEW"],
  attention: ["REJECTED", "CORRECTION"],
  drafts: ["DRAFT"],
};

const PAGE_SIZE = 12;

function fmtDate(d: string | Date): string {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function MyActivitiesView() {
  const [tab, setTab] = useState<Tab>("all");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<ActivityRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const fetchPage = useCallback(
    async (status: string, pageNum: number): Promise<PageResult> => {
      return api.get<PageResult>(`/api/activities${qs({ page: pageNum, pageSize: PAGE_SIZE, status, mine: 1 })}`);
    },
    []
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const statuses = TAB_STATUS[tab];
      if (statuses.length <= 1) {
        const r = await fetchPage(statuses[0] ?? "", page);
        setRows(r.items);
        setTotal(r.total);
      } else {
        const [a, b] = await Promise.all([fetchPage(statuses[0], page), fetchPage(statuses[1], page)]);
        const merged = [...a.items, ...b.items].sort(
          (x, y) => new Date(y.date).getTime() - new Date(x.date).getTime()
        );
        setRows(merged);
        setTotal(a.total + b.total);
      }
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not load your activities");
    } finally {
      setLoading(false);
    }
  }, [tab, page, fetchPage]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = rows.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.title.toLowerCase().includes(q) ||
      (r.village ?? "").toLowerCase().includes(q) ||
      r.code.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function switchTab(t: string) {
    setTab(t as Tab);
    setPage(1);
  }

  function openDetail(id: string) {
    setDetailId(id);
    setDetailOpen(true);
  }

  return (
    <div className="space-y-4">
      {/* ============ Page header ============ */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-page text-foreground">My activities</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every record you have submitted — drafts, in-review, verified and those needing your attention.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            className="h-11 ps-9"
            placeholder="Search title, village or code"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search activities"
          />
        </div>
      </div>

      <Tabs value={tab} onValueChange={switchTab}>
        <TabsList className="h-auto w-full flex-wrap justify-start">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="verified">Verified</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="attention" className="data-[state=active]:text-amber-700">Needs attention</TabsTrigger>
          <TabsTrigger value="drafts">Drafts</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card className="rounded-2xl border-border/70">
        <CardContent className="p-4 sm:p-6">
          {loading ? (
            <Spinner />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title={search ? "No matching activities" : tab === "attention" ? "Nothing needs attention" : "No activities here yet"}
              hint={
                search
                  ? "Try a different title, village or code."
                  : tab === "drafts"
                    ? "Drafts you save from the submission form will appear here."
                    : tab === "attention"
                      ? "None of your submissions were rejected or need correction — great work."
                      : "Submit your first activity to see it listed here."
              }
            />
          ) : (
            <>
              {/* ============ Desktop table ============ */}
              <div className="hidden overflow-x-auto md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>District</TableHead>
                      <TableHead>Photos</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-8" aria-label="Open" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((a) => (
                      <TableRow key={a.id} className="cursor-pointer" onClick={() => openDetail(a.id)}>
                        <TableCell className="font-mono text-xs text-muted-foreground">{a.code}</TableCell>
                        <TableCell>
                          <p className="max-w-[260px] truncate font-semibold text-foreground">{a.title}</p>
                          {a.village && <p className="text-xs text-muted-foreground">{a.village}</p>}
                        </TableCell>
                        <TableCell>
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                            style={{ background: a.category?.color ?? "#087F5B" }}
                          >
                            {a.category?.name}
                          </span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{fmtDate(a.date)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{a.district?.name ?? "—"}</TableCell>
                        <TableCell>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                            <Camera className="h-3.5 w-3.5" /> {a._count.photos}
                          </span>
                        </TableCell>
                        <TableCell><StatusBadge status={a.status} /></TableCell>
                        <TableCell><ChevronRight className="h-4 w-4 text-muted-foreground" /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* ============ Mobile cards ============ */}
              <ul className="divide-y md:hidden">
                {filtered.map((a) => (
                  <li key={a.id}>
                    <button
                      className="flex w-full items-start gap-3 py-3 text-left"
                      onClick={() => openDetail(a.id)}
                      aria-label={`Open activity ${a.title}`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-foreground">{a.title}</p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          <span className="font-mono">{a.code}</span> • {fmtDate(a.date)}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                            style={{ background: a.category?.color ?? "#087F5B" }}
                          >
                            {a.category?.name}
                          </span>
                          <StatusBadge status={a.status} />
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-muted-foreground">
                            <Camera className="h-3 w-3" /> {a._count.photos}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
                    </button>
                  </li>
                ))}
              </ul>

              {/* ============ Pagination ============ */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                <p className="text-xs text-muted-foreground">
                  {total.toLocaleString()} activit{total === 1 ? "y" : "ies"} • page {page} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="h-4 w-4" /> Prev
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    aria-label="Next page"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <ActivityDetailDialog
        activityId={detailId}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onChanged={load}
      />
    </div>
  );
}

export default MyActivitiesView;

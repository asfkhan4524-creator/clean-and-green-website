import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ApiError, handle, jurisdictionWhere, ok, requireRole } from "@/lib/api";
import { REPORT_TYPES } from "@/lib/constants";

function csvEscape(v: unknown): string {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(columns: { key: string; label: string }[], rows: Record<string, unknown>[]): string {
  const head = columns.map((c) => csvEscape(c.label)).join(",");
  const body = rows.map((r) => columns.map((c) => csvEscape(r[c.key])).join(",")).join("\n");
  return `${head}\n${body}`;
}

function periodRange(type: string, sp: URLSearchParams): { from: Date; to: Date; label: string } {
  const now = new Date();
  const y = now.getFullYear();
  if (sp.get("from") && sp.get("to")) {
    return { from: new Date(sp.get("from")!), to: new Date(sp.get("to") + "T23:59:59"), label: `${sp.get("from")} to ${sp.get("to")}` };
  }
  switch (type) {
    case "daily":
      return { from: new Date(now.getFullYear(), now.getMonth(), now.getDate()), to: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59), label: now.toDateString() };
    case "weekly": {
      const from = new Date(now.getTime() - 7 * 86400000);
      return { from, to: now, label: `${from.toDateString()} — ${now.toDateString()}` };
    }
    case "quarterly": {
      const q = Math.floor(now.getMonth() / 3);
      const from = new Date(y, q * 3, 1);
      const to = new Date(y, q * 3 + 3, 0, 23, 59, 59);
      return { from, to, label: `Q${q + 1} ${y}` };
    }
    case "annual":
      return { from: new Date(y, 0, 1), to: new Date(y, 11, 31, 23, 59, 59), label: `Year ${y}` };
    default: {
      const from = new Date(y, now.getMonth(), 1);
      return { from, to: now, label: now.toLocaleString("en", { month: "long", year: "numeric" }) };
    }
  }
}

const IMPACT_SUM_DEFAULTS = { treesPlanted: 0, treesSurviving: 0, wasteCollectedKg: 0, wasteRecycledKg: 0, volunteerHours: 0, participants: 0, awarenessSessions: 0, areaCleanedSqm: 0, locationsCleaned: 0 };

/** GET: report builder. ?type=...&format=json|csv */
export const GET = handle(async (req: NextRequest) => {
  const user = await requireRole("SUPER_ADMIN", "DISTRICT_ADMIN", "COORDINATOR");
  const sp = req.nextUrl.searchParams;
  const type = sp.get("type") || "monthly";
  if (!REPORT_TYPES.some((t) => t.key === type)) throw new ApiError("Unknown report type");

  const { from, to, label: periodLabel } = periodRange(type, sp);
  const base: Record<string, unknown> = { ...jurisdictionWhere(user), date: { gte: from, lte: to } };
  if (sp.get("districtId")) base.districtId = sp.get("districtId");
  if (sp.get("tehsilId")) base.tehsilId = sp.get("tehsilId");
  if (sp.get("categoryId")) base.categoryId = sp.get("categoryId");
  if (sp.get("status") && sp.get("status") !== "ALL") base.status = sp.get("status");

  const selectImpact = {
    status: true, date: true, participants: true, treesPlanted: true, treesSurviving: true,
    wasteCollectedKg: true, wasteRecycledKg: true, volunteerHours: true, awarenessSessions: true,
    areaCleanedSqm: true, locationsCleaned: true, code: true, title: true, village: true,
    district: { select: { name: true } }, tehsil: { select: { name: true } },
    unionCouncil: { select: { name: true } },
    category: { select: { name: true } },
    user: { select: { id: true, fullName: true, volunteerCode: true } },
  };

  const acts = await db.activity.findMany({ where: base, orderBy: { date: "desc" }, select: selectImpact });

  const sumImpact = (rows: typeof acts) => {
    const s = { ...IMPACT_SUM_DEFAULTS, total: rows.length, verified: 0 };
    for (const a of rows) {
      s.treesPlanted += a.treesPlanted ?? 0;
      s.treesSurviving += a.treesSurviving ?? 0;
      s.wasteCollectedKg += a.wasteCollectedKg ?? 0;
      s.wasteRecycledKg += a.wasteRecycledKg ?? 0;
      s.volunteerHours += a.volunteerHours ?? 0;
      s.participants += a.participants ?? 0;
      s.awarenessSessions += a.awarenessSessions ?? 0;
      s.areaCleanedSqm += a.areaCleanedSqm ?? 0;
      s.locationsCleaned += a.locationsCleaned ?? 0;
      if (a.status === "VERIFIED") s.verified += 1;
    }
    s.wasteCollectedKg = Math.round(s.wasteCollectedKg * 10) / 10;
    s.wasteRecycledKg = Math.round(s.wasteRecycledKg * 10) / 10;
    s.volunteerHours = Math.round(s.volunteerHours * 10) / 10;
    s.areaCleanedSqm = Math.round(s.areaCleanedSqm);
    return s;
  };

  let columns: { key: string; label: string }[] = [];
  let rows: Record<string, unknown>[] = [];
  let title = REPORT_TYPES.find((t) => t.key === type)!.label;
  let groupingNote = "";

  if (["daily", "weekly", "monthly", "quarterly", "annual"].includes(type)) {
    columns = [
      { key: "code", label: "Activity ID" }, { key: "title", label: "Activity" },
      { key: "date", label: "Date" }, { key: "categoryName", label: "Category" },
      { key: "districtName", label: "District" }, { key: "tehsilName", label: "Tehsil" },
      { key: "village", label: "Locality" }, { key: "status", label: "Status" },
      { key: "volunteerName", label: "Submitted By" },
      { key: "participants", label: "Participants" },
      { key: "treesPlanted", label: "Trees Planted" },
      { key: "wasteCollectedKg", label: "Waste (kg)" },
      { key: "volunteerHours", label: "Volunteer Hours" },
    ];
    rows = acts.map((a) => ({
      code: a.code, title: a.title, date: a.date.toISOString().slice(0, 10),
      categoryName: a.category.name, districtName: a.district.name, tehsilName: a.tehsil.name,
      village: a.village ?? "", status: a.status,
      volunteerName: a.user.fullName,
      participants: a.participants, treesPlanted: a.treesPlanted ?? 0,
      wasteCollectedKg: a.wasteCollectedKg ?? 0, volunteerHours: a.volunteerHours ?? 0,
    }));
  } else if (type === "district" || type === "tehsil" || type === "locality") {
    const keyField = type === "district" ? "district" : type === "tehsil" ? "tehsil" : "unionCouncil";
    const groups = new Map<string, { name: string; acts: typeof acts }>();
    for (const a of acts) {
      const g = (a as any)[keyField];
      const k = g?.id ?? "unknown";
      if (!groups.has(k)) groups.set(k, { name: g?.name ?? "Unspecified", acts: [] });
      groups.get(k)!.acts.push(a);
    }
    columns = [
      { key: "name", label: type === "district" ? "District" : type === "tehsil" ? "Tehsil" : "Union Council" },
      { key: "total", label: "Total Activities" }, { key: "verified", label: "Verified" },
      { key: "pending", label: "Pending/Other" },
      { key: "participants", label: "Participants" },
      { key: "treesPlanted", label: "Trees Planted" },
      { key: "wasteCollectedKg", label: "Waste (kg)" },
      { key: "wasteRecycledKg", label: "Recycled (kg)" },
      { key: "volunteerHours", label: "Volunteer Hours" },
      { key: "areaCleanedSqm", label: "Area Cleaned (m²)" },
    ];
    rows = Array.from(groups.values())
      .map((g) => {
        const s = sumImpact(g.acts);
        const pending = s.total - s.verified;
        return { name: g.name, ...s, pending };
      })
      .sort((a, b) => b.total - a.total);
    groupingNote = "Grouped figures include all statuses; Verified column counts verified records only.";
  } else if (type === "volunteer") {
    const groups = new Map<string, { name: string; code: string | null; acts: typeof acts }>();
    for (const a of acts) {
      const k = a.user.id;
      if (!groups.has(k)) groups.set(k, { name: a.user.fullName, code: a.user.volunteerCode, acts: [] });
      groups.get(k)!.acts.push(a);
    }
    columns = [
      { key: "name", label: "Volunteer" }, { key: "code", label: "Volunteer ID" },
      { key: "total", label: "Total Submissions" }, { key: "verified", label: "Verified" },
      { key: "treesPlanted", label: "Trees Planted" },
      { key: "wasteCollectedKg", label: "Waste (kg)" },
      { key: "volunteerHours", label: "Volunteer Hours" },
      { key: "participants", label: "Participants Mobilized" },
    ];
    rows = Array.from(groups.values())
      .map((g) => ({ name: g.name, code: g.code, ...sumImpact(g.acts) }))
      .sort((a, b) => b.verified - a.verified);
    groupingNote = "All figures include only activities within the reporting period and jurisdiction. Verified counts drive official statistics.";
  } else if (type === "plantation") {
    const rowsA = acts.filter((a) => (a.treesPlanted ?? 0) > 0 || (a.treesSurviving ?? 0) > 0);
    columns = [
      { key: "code", label: "Activity ID" }, { key: "title", label: "Activity" },
      { key: "date", label: "Date" }, { key: "districtName", label: "District" },
      { key: "tehsilName", label: "Tehsil" }, { key: "village", label: "Locality" },
      { key: "status", label: "Status" },
      { key: "treesPlanted", label: "Trees Planted" }, { key: "treesSurviving", label: "Surviving" },
      { key: "volunteerName", label: "Submitted By" },
    ];
    rows = rowsA.map((a) => ({
      code: a.code, title: a.title, date: a.date.toISOString().slice(0, 10),
      districtName: a.district.name, tehsilName: a.tehsil.name, village: a.village ?? "",
      status: a.status, treesPlanted: a.treesPlanted ?? 0, treesSurviving: a.treesSurviving ?? 0,
      volunteerName: a.user.fullName,
    }));
    title = "Plantation Report";
  } else {
    const rowsA = acts.filter((a) => (a.wasteCollectedKg ?? 0) > 0 || (a.wasteRecycledKg ?? 0) > 0);
    columns = [
      { key: "code", label: "Activity ID" }, { key: "title", label: "Activity" },
      { key: "date", label: "Date" }, { key: "districtName", label: "District" },
      { key: "village", label: "Locality" }, { key: "status", label: "Status" },
      { key: "wasteCollectedKg", label: "Waste Collected (kg)" },
      { key: "wasteRecycledKg", label: "Waste Recycled (kg)" },
      { key: "volunteerName", label: "Submitted By" },
    ];
    rows = rowsA.map((a) => ({
      code: a.code, title: a.title, date: a.date.toISOString().slice(0, 10),
      districtName: a.district.name, village: a.village ?? "", status: a.status,
      wasteCollectedKg: a.wasteCollectedKg ?? 0, wasteRecycledKg: a.wasteRecycledKg ?? 0,
      volunteerName: a.user.fullName,
    }));
    title = "Waste Management Report";
  }

  const totals = sumImpact(acts);
  const settings = await db.platformSetting.findMany();
  const sMap: Record<string, string> = {};
  for (const s of settings) sMap[s.key] = s.value;

  const report = {
    title,
    periodLabel,
    generatedAt: new Date().toISOString(),
    generatedBy: user.fullName,
    jurisdictionNote:
      user.role === "SUPER_ADMIN" ? "Scope: entire Malakand Division"
        : user.role === "DISTRICT_ADMIN" ? "Scope: assigned district"
        : "Scope: assigned localities",
    groupingNote,
    platformName: sMap.platformName ?? "Green & Clean Malakand",
    commissionerLine: sMap.commissionerLine ?? "",
    columns,
    rows,
    totals,
  };

  const format = sp.get("format");
  if (format === "csv") {
    const csv = toCsv(columns, rows);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="GCM-${type}-report.csv"`,
      },
    });
  }

  return ok({ report });
});

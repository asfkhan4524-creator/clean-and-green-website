# GCM Frontend Agent Guide — READ FIRST

You are contributing view components to the **Green & Clean Malakand** platform (Next.js 16 App Router + TS + Tailwind 4 + shadcn/ui). Everything lives under the single `/` route as an SPA with a hash router.

## HARD RULES
- Only create/modify the exact files assigned to you. NEVER touch shared files, stores, APIs, prisma, package.json. NEVER run the dev server, `bun run build`, `db:push`, or install packages. NEVER run lint (the integrator does that).
- All view components must start with `"use client";`.
- TypeScript strict. No `any` where avoidable (use the shapes below).
- NEVER fetch anything except via the provided `api` client. Always use RELATIVE API paths (`/api/...`).
- No hardcoded demo data pretending to be real. Empty states must be graceful.
- Design: brand green `#063B2B` (use `bg-primary`, `text-primary`), secondary emerald `#087F5B` (`bg-secondary`), gold accent `#D8B34A` (only for highlights). Background `bg-background`, cards `bg-card border rounded-xl`. Use existing shadcn/ui components from `@/components/ui/*` (button, card, input, label, textarea, select, dialog, tabs, table, badge, switch, checkbox, skeleton, avatar, progress, separator, sheet, dropdown-menu, alert, alert-dialog, tooltip, popover, scroll-area, radio-group, pagination, sonner toast via `import { toast } from "sonner"`).
- Icons: `lucide-react` only.
- Cards: `p-4`/`p-6` padding, `gap-4`/`gap-6` spacing. Long lists: `max-h-96 overflow-y-auto custom-scrollbar`.
- NO indigo/blue colors. NO emojis. English UI text (i18n via `useT().t("key")` for main nav labels only).
- Every view is default-exported from its file with NO props.

## PROVIDED FOUNDATION (import exactly like this)

```ts
import { api, qs, downloadUrl, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { useT } from "@/lib/client/i18n";
import { Spinner, EmptyState, SectionTitle, StatCard } from "@/components/shared/Primitives";
import { StatusBadge, CampaignStatusBadge, RoleBadge } from "@/components/shared/Badges";
import { AreaChartCard, BarChartCard, PieChartCard } from "@/components/shared/Charts";
import { GeographySelect } from "@/components/shared/GeographySelect";   // value: {districtId?,tehsilId?,unionCouncilId?}
import { MapView } from "@/components/shared/MapView";                    // markers: {id,lat,lng,title,color,label?,photoId?,meta?}
import { PhotoUploader, AvatarUpload } from "@/components/shared/PhotoUploader";
import { ActivityDetailDialog } from "@/components/shared/ActivityDetailDialog";
import { compressImage } from "@/lib/client/image";
import { toast } from "sonner";
import { MEASUREMENT_FIELDS, IMPACT_FIELD_LABELS, STATUS_LABELS, VOLUNTEER_CATEGORIES, REPORT_TYPES, ROLE_LABELS, BADGES } from "@/lib/constants";
```

### API client
```ts
const data = await api.get<T>(`/api/x${qs({ page: 1, districtId })}`);   // GET
const data = await api.post<T>("/api/x", body);                          // POST (JSON)
const data = await api.put / api.patch / api.delete(url, body)
```
All responses are unwrapped: you receive the `data` payload directly. Errors throw `ApiClientError` with `.message` — catch and `toast.error(e instanceof ApiClientError ? e.message : "fallback")`.

### Store
```ts
const { user, view, navigate, settings, geo, unread } = useAppStore();
// navigate("my-activities") — switches the hash-routed view
// user: SessionUser | null (role: SUPER_ADMIN|DISTRICT_ADMIN|COORDINATOR|VOLUNTEER, hasAvatar, volunteerCode, fullName, email, phone, category, skills, village, district?{name}, tehsil?, unionCouncil?)
// settings: Record<string,string> of platform settings
```

### Navigation targets
public: `home about pillars activities map campaigns impact gallery contact register login`
volunteer: `dashboard submit-activity my-activities my-campaigns notifications achievements profile`
staff: `admin-dashboard verification map-monitor reports volunteers campaigns-admin users geography categories settings ai-config audit-logs`

## KEY ENDPOINT CONTRACTS (verified against the implemented API)

- `GET /api/geography` → `{districts: [{id,name,code,lat,lng, tehsils:[{id,name, ucs:[{id,name, localities:[{id,name,lat,lng}]}]}]}]}`
- `GET /api/pillars` → `{pillars: [{id,key,title,titleUr,titlePs,description,icon,color,active,sortOrder, categories:[{id,name,nameUr,namePs,icon,color,active,sortOrder,measurementFields:string[]}]}]}`
- `GET /api/categories` → same as pillars (pillar->categories tree)
- `GET /api/public/stats` → `{verifiedActivities,volunteers,treesPlanted,wasteCollectedKg,wasteRecycledKg,volunteerHours,participants,areaCleanedSqm,locationsCleaned,districtsEngaged,localities,monthly:[{key,label,activities,trees,waste}]}`
- `GET /api/public/activities${qs({page,pageSize,districtId,tehsilId,categoryId,pillarId,search})}` → `{total,page,pageSize, items:[{id,code,title,description,date,village,locationDetails,participants,treesPlanted,wasteCollectedKg,wasteRecycledKg,volunteerHours,awarenessSessions,areaCleanedSqm,locationsCleaned, category:{id,name,color,icon}, district:{name}, tehsil:{name}, unionCouncil:{name}, userName, photos:[{id,type,caption}]}]}`
- Public activity detail (guests allowed): `GET /api/public/activities-detail/:id` -> full activity detail (verified+public only). Authed users may also use `GET /api/activities/:id`.
- Photos render at `/api/photos/<photoId>` (plain `<img src>` or next/image `unoptimized`).
- `GET /api/public/campaigns` → `{campaigns:[{id,title,description,objectives,startDate,endDate,location,targetParticipants,status,category,coordinatorName,joinedCount,verifiedActivities}]}`
- `GET /api/public/leaderboard` → `{enabled, volunteers:[{rank,name,code,district,verifiedActivities,treesPlanted,wasteCollectedKg,volunteerHours,participants}], localities:[{rank,name,tehsil,district,verifiedActivities}]}`
- `GET /api/dashboard${qs({from,to,districtId,tehsilId,ucId,categoryId,status})}` → `{summary:{total,verified,pending,rejected,correction,drafts,treesPlanted,treesSurviving,wasteCollectedKg,wasteRecycledKg,volunteerHours,participants,areaCleanedSqm,locationsCleaned,localities,volunteers,volunteersActive}, charts:{monthly:[{label,activities,verified,trees,waste,recycled,volunteers}], byDistrict:[{name,value}], byCategory:[{name,color,value}], verification:[{name,value}]}, recent:[{id,code,title,status,date,category:{name,color},user:{fullName}}]}`
- `GET /api/map${qs({districtId,categoryId,from,to,status,scope:'review'})}` → `{items:[{id,code,title,status,date,lat,lng,village,participants,treesPlanted,wasteCollectedKg, category:{id,name,color,icon}, district:{name}, unionCouncil:{name}, photos:[{id}]}], canReviewScope}`
- `GET /api/activities${qs({page,pageSize,status,districtId,tehsilId,ucId,categoryId,campaignId,from,to,search})}` → `{total,page,pageSize, items:[{id,code,title,description,date,village,status,participants,treesPlanted,wasteCollectedKg,wasteRecycledKg,volunteerHours,rejectionReason,correctionNote,verifiedAt,createdAt, category:{id,name,color,icon}, district:{id,name}, tehsil:{id,name}, unionCouncil:{id,name}, user:{id,fullName,volunteerCode}, campaign?:{id,title}, _count:{photos}}]}`
- `GET /api/activities/:id` → `{activity:{...full detail incl photos:[{id,type,caption,size}], verifications:[{id,action,comment,createdAt,reviewer:{id,fullName,role}}], campaign?:{id,title}, user:{fullName,volunteerCode}}, permissions:{canEdit,canReview}}`
- `GET /api/campaigns` → `{campaigns:[{id,title,description,objectives,categoryId,pillarId,startDate,endDate,location,targetParticipants,status,isPublic, category:{...}, pillar:{id,title}, coordinator:{id,fullName}, _count:{registrations,activities}, joined:boolean}]}`
- `POST /api/campaigns/:id/register` → join; `DELETE /api/campaigns/:id/register` → withdraw
- `GET /api/notifications` → `{notifications:[{id,type,title,body,link,read,createdAt}], unread}`
- `POST /api/notifications {id} | {all:true}`; `DELETE /api/notifications`
- `GET /api/achievements` → `{stats:{verifiedCount,cleanlinessCount,treesPlanted,wasteRecycledKg,participants,activeMonths}, badges:[{key,title,description,icon,color,requirement,earned,awardedAt,note}]}`
- `GET /api/users${qs({page,pageSize,scope:'volunteers'|'staff'|'all',role,status,districtId,search})}` → `{total,page,pageSize, items:[{id,fullName,email,phone,role,status,volunteerCode,village,category,skills,canVerify,createdAt,verifiedActivities, district:{id,name}|null, tehsil?, unionCouncil?, assignedDistrict?, assignedTehsil?, assignedUc?}]}`
- `PATCH /api/users/:id {status?|role?|canVerify?|assignedDistrictId?,assignedTehsilId?,assignedUcId?}`
- `GET /api/settings` → `{settings}` ; `PATCH /api/settings {key:value,...}` (super admin)
- `GET /api/reports${qs({type,districtId,tehsilId,categoryId,status,from,to,format:'csv'|'json'})}` → `{report:{title,periodLabel,generatedAt,generatedBy,jurisdictionNote,groupingNote,platformName,commissionerLine,columns:[{key,label}],rows:[...],totals:{total,verified,treesPlanted,...}}}` (format=csv returns a file → use `downloadUrl(url)`)
- `GET /api/audit-logs${qs({page,pageSize,action,actorId,from})}` → `{total,page,pageSize,logs:[{id,actorName,action,entity,entityId,details,ip,createdAt}]}`
- `GET /api/ai/config` → `{config:{aiEnabled,provider,model,apiKeyConfigured,capabilities[],guardrails[]}}`; `PATCH /api/ai/config {aiEnabled:bool}`
- Profile: `PUT /api/profile {fullName,email,phone,address,village,skills,category,emailNotifications,districtId,tehsilId,unionCouncilId,avatarDataUrl}`; `POST /api/profile/password {currentPassword,newPassword}`; avatar served at `/api/avatar/<userId>`
- Submit activity: `POST /api/activities {title,categoryId,description,date(ISO),startTime,endTime,durationHours,districtId,tehsilId,unionCouncilId,village,locationDetails,lat,lng,participants,organizer,campaignId?,status:'SUBMITTED'|'DRAFT', photos:[{type:'BEFORE'|'DURING'|'AFTER'|'OTHER', dataUrl}], ...impactFields}` → `{activity:{id,code,status}}`
- Review: `POST /api/activities/:id/review {action:'START_REVIEW'|'APPROVE'|'REJECT'|'REQUEST_CORRECTION', comment}` (comment required ≥10 chars for REJECT/REQUEST_CORRECTION)
- Resubmit: `POST /api/activities/:id/submit`
- Join campaign/withdraw (see above). Activity detail dialog handles view/edit/review — prefer opening `ActivityDetailDialog` instead of rebuilding those flows.

## DISPLAY PATTERNS
- Date: `new Date(d).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})`
- Numbers: `.toLocaleString()`; round kg to whole.
- Status → `<StatusBadge status={a.status} />`.
- Responsive: mobile-first; grids `grid gap-4 sm:grid-cols-2 lg:grid-cols-3`.
- Page header pattern: `<div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-extrabold">…</h1><p className="text-sm text-muted-foreground">…</p></div><Button/></div>` then content in `<Card>`.
- Every list view: loading spinner, error toast, empty state, pagination.
- Dialogs controlled with `open` + `onOpenChange` state.

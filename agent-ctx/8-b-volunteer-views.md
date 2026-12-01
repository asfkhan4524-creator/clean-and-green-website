# Task 8-b — Volunteer Application Views — Work Record

Agent: 8-b (volunteer views)
Date: completed after reading AGENT_GUIDE.md, store, api, i18n, constants, image lib, shared primitives, AppShell, HomeView.

## Files created (ONLY these, no existing file modified)

1. `src/components/app/VolunteerDashboard.tsx`
2. `src/components/app/SubmitActivityView.tsx`
3. `src/components/app/MyActivitiesView.tsx`
4. `src/components/app/NotificationsView.tsx`
5. `src/components/app/AchievementsView.tsx`
6. `src/components/app/ProfileView.tsx`
7. `src/components/app/MyCampaignsView.tsx`

## Export convention (IMPORTANT for integrator)

`AppRoot.tsx` imports these views as NAMED exports (`import { VolunteerDashboard } from ...`), while the task spec asked for default exports. Every file therefore provides BOTH: `export function X() {...}` + `export default X;`. Nothing in AppRoot needed changing.

## Implementation notes per view

- **VolunteerDashboard**: parallel fetch of `/api/dashboard`, `/api/achievements`, `/api/activities?pageSize=50` (feedback filter client-side for REJECTED/CORRECTION). StatCards (accent on first; Pending = pending+correction). Area chart #087F5B/#D8B34A, Pie = charts.verification. Recent + feedback lists open the single shared `ActivityDetailDialog` (`{detailId, detailOpen}` state pattern). Gold achievement chips; EmptyState fallback links to achievements view. `onChanged` refetches all three datasets.
- **SubmitActivityView**: 5 numbered sections in stacked cards, h-11/h-12 touch targets, helper texts. Duration auto-fills from start/end times (rounded to 0.5h) until the user manually edits it (`durationTouched` ref). GPS via `navigator.geolocation` with permission-denied handling; "Pick on map" toggle renders `MapView` (h-72) centered on the district coords or [34.6,72.1], `onMapClick` drops one pin. Impact inputs render ONLY the selected category's `measurementFields` (participants excluded); treesSurviving<=treesPlanted inline error. Draft = relaxed validation (title/category/description/date/geo); Submit = full validation + >=1 photo, each problem toasted via `toast.error`. POST body matches backend exactly (numbers/null, ISO date via noon-local to avoid TZ shift, photos mapped to `{type,dataUrl}`). Offline-detection: `ApiClientError.status === 0 || e instanceof TypeError` keeps the form and shows the offline toast. Autosave to localStorage key `gcm_activity_draft` debounced 800ms (photos excluded); restore on mount + `toast.info`; "Discard draft" clears key + resets form.
- **MyActivitiesView**: tabs all/verified/pending/attention/drafts; pending + attention use two parallel GETs (same page param) merged sorted date desc with summed totals (per spec). Client-side search on title/village/code. Desktop `Table` (md+) + mobile card list; row click opens shared `ActivityDetailDialog`; `onChanged` reloads current tab/page. Prev/Next + "N activities, page X of Y".
- **NotificationsView**: full icon/color map per spec (ClipboardCheck/XCircle/PencilLine/Megaphone/UserCheck/ListPlus/HeartHandshake/ClipboardList/ShieldAlert/Bell). Unread rows `bg-secondary/50` + green dot. Mark-all POST `{all:true}` syncs store `setUnread(0)`; Clear-all uses `confirm()` then DELETE. Item click marks read then `navigate(item.link)` if link. Manual relative-time helper (just now / m / h / d, then date).
- **AchievementsView**: earned-count header + `Progress` bar; 5 StatCards from `stats`; badge grid sm:2 lg:3 with per-key progress hints (x/20 verified, x/10 cleanliness, trees/300, kg/200, participants/200, months/6); earned = full color + gold ring + "Earned {date}" + note; locked = grayscale + requirement. Motivational footer adapts to progress.
- **ProfileView**: GET `/api/profile` → hydrate; AvatarUpload -> `compressImage(file, 400, 0.85)` kept in state, PUT sends `avatarDataUrl` only when changed; response `{user}` is passed to `setUser(...)` (sanitized SessionUser). Password card client-validates (>=8 chars, match) before POST `/api/profile/password`. Sign out POST `/api/auth/logout` → `setUser(null)` → `navigate("home")`. Suspension danger note included. Uses `import type { SessionUser } from "@/lib/auth"` (type-only, erased — same pattern as store.ts).
- **MyCampaignsView**: tabs All/Mine over GET `/api/campaigns`; joined cards get emerald ring + Withdraw (DELETE register) + "Submit activity" (navigates to submit-activity); Join disabled for COMPLETED/CANCELLED with Tooltip explanation (wrapped in span for disabled-button a11y). Progress bar = registrations/target.

## Endpoint contract deviations discovered

1. `GET /api/campaigns` (authed) does NOT return `verifiedActivities` (that is only on the public endpoint). It returns `_count.activities` = ALL linked activities (any status) and `_count.registrations` (JOINED). MyCampaignsView therefore shows "activities recorded" using `_count.activities` — the task said "verified activities count" which is not available on this endpoint.
2. `GET /api/dashboard` `recent[]` items have no photos and `category` lacks `icon`; only `{id,code,title,status,date,category:{name,color},user:{fullName}}` — dashboard list built accordingly.
3. `POST /api/activities` enforces title >= 5 chars (not 3), description >= 20, date not > 1 day in future, photos >= 1 for SUBMITTED, surviving <= planted — client validations mirror these exactly so users get friendly toasts instead of server errors.
4. Password change requires >= 8 chars (route checks 8); client matches.
5. Backend `PUT /api/profile` requires `districtId` block semantics (UC->tehsil->district validation); GeographySelect always sends a consistent trio.

## Concerns / follow-ups

- Pending/attention tabs paginate by requesting the same page from both status queries and merging; totals are exact but page boundaries across the two statuses are interleaved rather than globally ordered (matches the "two parallel GETs merged" spec; alternative would be fetching all rows).
- Draft autosave intentionally excludes photos (spec) — photos are lost on refresh; on success `localStorage.removeItem` clears the draft.
- Offline submit keeps the form state (component not unmounted), and the localStorage draft persists entries — however if the user navigates away and returns, state restores from draft (photos excepted).
- No lint/build was run (forbidden for this agent); integrator should run `bun run lint`.

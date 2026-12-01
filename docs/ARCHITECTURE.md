# Clean & Green Malakand — Technical Architecture

## 1. Overview

The platform is a single Next.js 16 application (App Router) that serves:

1. **REST API routes** under `/src/app/api/**` — the entire backend (Node runtime).
2. **A single user-visible route `/`** that hosts a hash-routed SPA covering the public website, volunteer workspace and administration panel.

Hash routing (`#/dashboard`, `#/verification`, …) gives deep-linkable views, back/forward support and role guards without additional page routes. Server-side authorization is enforced in the API layer; the SPA merely reflects permissions.

## 2. Layers

```
Browser (SPA)
  │  fetch (same-origin, JSON, httpOnly cookie session)
  ▼
Next.js API routes  ── lib/api.ts (guards, rate limit, audit, settings cache)
  │                    lib/auth.ts (HMAC sessions, bcrypt)
  │                    lib/badges.ts (achievement engine)
  ▼
Prisma Client ──► SQLite (db/custom.db)
  │
  ├── z-ai-web-dev-sdk (server-side only, AI chat)
  └── /api/photos/:id, /api/avatar/:id (binary image serving with ACL)
```

### Frontend
- **State:** Zustand store (`src/lib/client/store.ts`) holds session user, active view, language, unread notification count, geography tree and platform settings.
- **API client:** thin typed wrapper (`src/lib/client/api.ts`) returning unwrapped `data` payloads and throwing `ApiClientError` with server messages.
- **i18n:** lightweight dictionary (EN/UR/PS) with automatic `dir="rtl"` and Noto Naskh Arabic font for RTL languages (`src/lib/client/i18n.ts`).
- **Shared components:** `MapView` (Leaflet via dynamic import, ssr:false), `ActivityDetailDialog` (view/edit/review with permission-aware tabs), `PhotoUploader` (canvas compression before upload), chart wrappers, geography cascade select, badges, primitives.

### Data model (Prisma, 18 models)
- Geography: `District → Tehsil → UnionCouncil → Locality` (cascade deletes guarded by usage checks).
- Taxonomy: `Pillar → ActivityCategory` (categories carry a JSON list of applicable impact fields).
- People: `User` (role, status, volunteerCode, home geography, jurisdiction assignment, canVerify).
- Work: `Activity` (status lifecycle, impact measurements, optional GPS, campaign link) with `ActivityPhoto` and an append-only `ActivityVerification` trail.
- Engagement: `Campaign`, `CampaignRegistration`; `Notification`; `Achievement`; `AuditLog`; `PlatformSetting`.

### Activity lifecycle
```
DRAFT ──submit──► SUBMITTED ──start review──► UNDER_REVIEW ──approve──► VERIFIED
   ▲                  │  └──reject (reason)──► REJECTED ──edit/resubmit──► SUBMITTED
   └── edit           └──request correction──► CORRECTION ──edit/resubmit──► SUBMITTED
```
- Reviewers cannot verify their own submissions (server-enforced).
- Approval stamps `verifiedAt`/`verifiedById`, notifies the volunteer, and re-runs the badge engine (`lib/badges.ts`) which awards badges from **verified** activity statistics only.
- Public endpoints (`/api/public/*`) expose verified, public records only; statistics always aggregate `status = VERIFIED`.

### Roles & scoping
| Role | Scope |
|---|---|
| SUPER_ADMIN | Entire division + platform configuration |
| DISTRICT_ADMIN | Assigned district (users, activities, reports, campaigns) |
| COORDINATOR | Assigned tehsil/UC (volunteer oversight, verification if `canVerify`) |
| VOLUNTEER | Own records and public features |

`jurisdictionWhere()` / `userJurisdictionWhere()` translate a session user into Prisma `WHERE` fragments applied to every listing, dashboard, report and review query.

### Security controls
- bcrypt password hashing; HMAC-SHA256 session tokens in httpOnly, SameSite=Lax cookies (secure in production), 7-day expiry, DB-backed status checks on every request (suspension is immediate).
- `assertSameOrigin` on all mutating endpoints (CSRF defense-in-depth) + manual validation with bounds (photo size/mime allow-list, coordinate ranges, non-negative impacts, date sanity).
- In-memory sliding-window rate limiting (login, registration, password change, AI chat).
- Photo/avatar serving checks ownership or verification status before releasing bytes.
- `AuditLog` captures administrative actions with actor, entity, IP and details.

### PWA & offline
- `manifest.json` + service worker (static cache-first for `/images`, network-first elsewhere with offline fallback) — registered automatically when not on localhost.
- The Submit Activity form autosaves its state to `localStorage` (debounced) and survives reloads/offline submission failures; nothing is presented as "submitted" until the server confirms.

### AI assistant
`/api/ai/chat` builds a platform-aware system prompt (role context, guardrails: cannot verify activities or alter statistics), calls the LLM via `z-ai-web-dev-sdk`, and falls back to a rule-based assistant when the service is unavailable or disabled by an administrator. Responses are labelled and never act on data.

## 3. Reports

`/api/reports` implements 11 report types over a shared filter/jurisdiction core. JSON responses feed the printable government-style template (print CSS in `globals.css`); `format=csv` streams a download. Totals always separate **Verified** counts from the total so official figures are unambiguous.

## 4. Extension points

- New pillar: create it in Categories & Pillars (admin) — the homepage, forms and map pick it up automatically.
- Postgres migration: change the Prisma datasource; the schema is portable.
- Email/SMS notifications: `notify()` in `lib/api.ts` is the single choke point — attach channel adapters there.
- External object storage: swap the base64 columns in `ActivityPhoto`/`User` for URLs; the photo routes already centralize serving logic.

## 5. Visual design system (photography & 3D icon pass)

### 3D icon system
- `src/components/shared/Icon3D.tsx` provides three reusable primitives:
  - **`Icon3D`** — dimensional squircle chip (10 themes × 6 sizes) built from layered CSS gradients, inset highlights and brand-coloured soft shadows. No WebGL or 3D libraries.
  - **`Feature3D`** — large 3D icon on a soft tinted tile for feature grids and step lists.
  - **`NavIcon3D`** — compact navigation chip with dark-surface (`icon3d-nav`) and light-surface (`icon3d-nav-light`) variants plus gold/emerald active states.
- Depth is defined once in `globals.css` (`.icon3d`, `.btn-premium`, `.btn-gold`) and reused everywhere; hover elevation and press feedback respect `prefers-reduced-motion`.
- Semantic theme mapping lives in `ICON3D_SEMANTIC` (dashboard=forest, verification=river, campaigns=gold, …) for a consistent visual language.

### Navigation redesign
- Public header: per-item 3D icon chips on ≥2XL screens, compact text pills below (prevents overflow at laptop widths), animated mobile drawer with the same chips.
- App sidebar: grouped sections (Overview / Field work / Account / Administration), 3D nav chips, gold gradient active item with elevation, red notification counters.

### Photography
- 26 content-verified Unsplash photos organised under `public/images/{hero,nature,water,cleanliness,recycling,tree-plantation,community}` (see `docs/unsplash-image-sources.md` for full inventory, CDN photo IDs and licensing notes).
- Placements: home hero, About (hero, story, pillar banners, landscape strip), Pillars page banners, campaign card banners, Login split-screen visual panel, Register header band, volunteer dashboard welcome banner.
- All hero/banner images go through `next/image` (responsive sizes, AVIF/WebP, lazy loading below the fold); operational admin views intentionally stay photo-free.

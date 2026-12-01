# Clean & Green Malakand

**Together for a Cleaner, Greener and Climate-Resilient Malakand**

A full-stack environmental activity management platform for Malakand Division, Khyber Pakhtunkhwa, Pakistan. Community volunteers record environmental work (cleanliness drives, waste management, tree plantation, awareness campaigns), local coordinators verify it with an audited workflow, and the administration monitors real, verified impact through dashboards, maps, analytics and institutional reports.

> **Demo notice:** this deployment contains **fictional demonstration data only**. Every seeded activity, user and photograph is clearly labelled as demo content and must never be presented as official statistics.

---

## 1. Quick start

```bash
# 1. install dependencies
npm install

# 2. start local MySQL (optional if you already have MySQL)
docker compose up -d

# 3. configure environment (see .env.example)
cp .env.example .env

# 4. create the database schema and seed demo data
npm run db:push
npm run db:seed

# 5. start the development server (http://localhost:3000)
npm run dev
```

For Hostinger production deploy, follow [DEPLOY_HOSTINGER.md](DEPLOY_HOSTINGER.md).

### Demo accounts

| Role | Login (email / mobile / ID) | Password |
|---|---|---|
| Super Admin | `superadmin@gcm.org.pk` / `GCM-SUP-0001` | `Admin@123` |
| District Administrator (Swat) | `swat.admin@gcm.org.pk` | `Admin@123` |
| Local Coordinator (Mingora) | `coordinator@gcm.org.pk` / `GCM-COR-0001` | `Coord@123` |
| Community Volunteer | `volunteer@gcm.org.pk` / `GCM-VOL-0001` | `Vol@123` |

New volunteers can self-register from **Join as a Volunteer**. Under the default `registrationMode = AUTO_APPROVE` they receive a unique ID (`GCM-VOL-XXXX`) and can sign in immediately; switch to `REQUIRE_APPROVAL` in System Settings to queue registrations for administrator approval.

### Creating the first super admin (production)

The seed script creates the initial super admin. For a fresh production database run the seed once, sign in as the seeded super admin, **change its password immediately** (Profile → Account security), then demote or disable the demo accounts in User Management.

---

## 2. Technology stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) + TypeScript 5 |
| UI | Tailwind CSS 4, shadcn/ui (New York), Lucide icons, Framer Motion |
| Charts | Recharts |
| Maps | Leaflet + OpenStreetMap tiles |
| Database | MySQL via Prisma ORM (Hostinger managed DB in production; local Docker MySQL supported) |
| Auth | Custom session tokens (HMAC-signed, httpOnly cookie) + bcryptjs password hashing |
| AI assistant | `z-ai-web-dev-sdk` (server-side only) with rule-based fallback |
| Images | Uploaded photos compressed in-browser (canvas) and stored in the database, served through `/api/photos/:id` with access control |
| PWA | `manifest.json` + service worker (`public/sw.js`) + offline draft saving in localStorage |

**Production database:** the app targets **MySQL** (Hostinger managed database). See [DEPLOY_HOSTINGER.md](DEPLOY_HOSTINGER.md) for go-live steps. Locally you can run `docker compose up -d` and use the `.env.example` connection string.

---

## 3. Feature map

### Public website (no login required)
- Premium hero landing with live verified impact statistics
- About the initiative (vision, mission, institutional leadership)
- Environmental Pillars (Clean & Green Malakand, Water Harvesting & Check Dams, Carbon Credits & Ecosystem Restoration)
- Verified activities explorer with filters + detail dialog with photo evidence
- Interactive activity map (Leaflet/OSM, category legend, district/category/date filters)
- Campaigns with join progress and verified-activity counts
- Impact & statistics page with charts + public leaderboards (verified-only figures)
- Gallery of approved photographs, contact page with FAQ
- Volunteer registration, login, EN/UR/PS language switch with full RTL

### Volunteer workspace
- Personal dashboard: contribution summary, trend charts, achievements, reviewer feedback
- **Submit Activity**: 5-section guided form — activity info, location (admin hierarchy + optional GPS + map picker), participation & campaign linkage, conditional impact measurements, before/during/after photo upload with client-side compression
- Offline-tolerant drafting (auto-saved to the device), resubmission after corrections
- My Activities (status tabs, search), Activity detail with edit/resubmit/delete
- Campaigns (join/withdraw), notifications, achievements/badges, profile & password management

### Coordinator / administrator workspace
- Role-scoped dashboards (division / district / tehsil) with KPI cards and charts
- **Verification queue**: new submissions, in-review, corrected/resubmitted — approve, reject with reason, request corrections; self-verification is impossible; every action is audited
- Map monitoring (public + review scopes)
- Reports & analytics: daily/weekly/monthly/quarterly/annual, district/tehsil/locality-wise, volunteer contribution, plantation and waste reports — printable government-style template + CSV export
- User & volunteer management (approve, suspend, roles, jurisdiction assignment, verification permission)
- Geography management (districts → tehsils → union councils → localities)
- Pillar & category management (incl. per-category impact measurement fields)
- Campaign management (create, update status, coordinators, public visibility)
- System settings (branding, contact, vision/mission, registration mode, leaderboards, AI toggle)
- AI assistant configuration (with platform guardrails), audit log explorer

### Trust & safety
- Only **VERIFIED** activities enter public statistics and maps
- Complete verification trail per activity (who, when, what)
- Role-based access enforced server-side on every endpoint
- Photos of unverified records are access-controlled; volunteer private data is never public
- Rate limiting on auth and AI endpoints; same-origin enforcement on mutations; audit logs for administrative actions

---

## 4. Scripts

| Command | Purpose |
|---|---|
| `bun run dev` | Start the development server on port 3000 |
| `bun run lint` | ESLint across the project |
| `bun run db:push` | Push `prisma/schema.prisma` to the database |
| `bun run db:generate` | Regenerate the Prisma client |
| `bun prisma/seed.ts` | Reseed demo data (clears existing records) |

---

## 5. Environment variables

See `.env.example`. Only two variables matter:

- `DATABASE_URL` — SQLite file URL (default `file:/home/z/my-project/db/custom.db`); swap to a Postgres URL for production.
- `AUTH_SECRET` — HMAC secret for session tokens. **Set a strong random value in production.**

The AI assistant uses `z-ai-web-dev-sdk`, which manages its credentials securely on the server; no additional key configuration is required in this environment. Unsplash photography is stored locally under `public/images` (credit: Unsplash contributors).

---

## 6. Project structure

```
prisma/schema.prisma       # database schema (18 models)
prisma/seed.ts             # demo data seeder (fictional, clearly labelled)
db/custom.db               # SQLite database file
public/images/             # locally stored Unsplash photography
public/sw.js, manifest.json, icon.svg
src/app/page.tsx           # the single user-visible route (SPA shell)
src/app/api/**             # REST API routes (auth, activities, review, dashboard,
                           #  map, users, campaigns, notifications, reports, settings,
                           #  pillars/categories, geography, photos, avatar, AI, audit)
src/lib/                   # auth (sessions), api helpers (RBAC, rate limit, audit,
                           #  settings), badges engine, shared constants, client
                           #  api/store/i18n/image helpers
src/components/shared/     # AppRoot (hash router), shells, map, charts, photo
                           #  uploader, activity detail dialog, AI chat, primitives
src/components/public/     # public website views
src/components/app/        # volunteer views
src/components/admin/      # coordinator/admin views
AGENT_GUIDE.md             # frontend conventions + API contract reference
docs/ARCHITECTURE.md       # technical architecture document
```

## 7. Deployment notes

1. Set `DATABASE_URL` to a managed database and `AUTH_SECRET` to a 64-char random string.
2. `bun run build` then `bun run start` (the build script produces the standalone server).
3. Run `bun run db:push` against the production database, then seed once and secure the seeded super admin.
4. Serve behind HTTPS — session cookies are `secure` in production and `SameSite=Lax`.
5. Put an object-storage/CDN in front of `/api/photos/:id` if photo traffic grows; the schema stores binary data in SQLite for portability.
6. Back up the database file/volume daily; audit logs and activity photos are part of the official record.

## 8. Credits & attribution

- Photography: Unsplash contributors (Unsplash License) — stored locally in `public/images`.
- Map tiles: © OpenStreetMap contributors.
- All demo records, names, contact details and figures in this deployment are fictional and are marked as demo data in the UI footer and seed script.

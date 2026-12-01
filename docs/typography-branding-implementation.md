# Premium Typography, Branding & Layout Implementation Record

Master prompt: "Premium Typography, Professional Website Branding, Favicon Design &
Responsive Layout Optimization" — implemented directly in source code.

## 1. UI/UX Audit (findings before implementation)

| Area | Finding | Action taken |
|---|---|---|
| Fonts | Single family (Manrope) for headings + body; no hierarchy | Two-family system: **Plus Jakarta Sans** (display) + **Inter** (UI/body) |
| Urdu/RTL | `var(--font-urdu)` in plain CSS never resolved (`@theme inline` does not emit runtime vars) — RTL font switch was silently broken | Runtime `--font-urdu-runtime` stack; RTL font switching now verified working |
| Type scale | Static breakpoint sizes only (`text-2xl sm:text-3xl`); no `clamp()` anywhere | Fluid scale `.t-display/.t-h1/.t-h2/.t-h3/.t-page/.t-lead/.t-eyebrow` |
| Favicon | Only a basic `icon.svg` (plain circle + tree); no `.ico`, PNG sizes, apple-touch or manifest icons; unused generic Z-letter `logo.svg` present | Professional leaf emblem system (see §3); `logo.svg` removed |
| Buttons | Generic `font-medium` | `font-semibold` + `tracking-[0.01em]` |
| Layout | Public pages consistent `max-w-7xl` (good); admin/volunteer `<main>` had **no max-width** (stretched on ultrawide); no large-desktop gutters | `max-w-[1400px]` container in AppShell; `lg:px-8` gutters on all public containers |
| Tables | All wrapped in `overflow-x-auto` (verified, mobile-safe) | None needed |
| Headings | 50+ ad-hoc class strings across 35 files | Normalized to the scale classes (see §2) |

## 2. Typography System (src/app/layout.tsx + src/app/globals.css)

- **Fonts (self-hosted WOFF2 via next/font, `display: swap`):**
  - `Plus_Jakarta_Sans` (500–800) → `--font-jakarta` → headings/display
  - `Inter` (400–700) → `--font-inter` → body/interface (`font-sans`)
  - `Noto_Naskh_Arabic` (400–700) → `--font-naskh` → Urdu/Pashto (RTL)
- **Fluid scale (clamp-based):**
  - `.t-display` — hero H1, `clamp(2.35rem → 4.3rem)`, lh 1.06, ls −0.035em, w800
  - `.t-h1` — page/hero headings, `clamp(1.85rem → 2.9rem)`
  - `.t-h2` — section headings, `clamp(1.4rem → 2.05rem)` (used by `SectionTitle`)
  - `.t-h3` — card/subsection headings, `clamp(1.125rem → 1.35rem)`
  - `.t-page` — dashboard page titles, `clamp(1.45rem → 1.9rem)` (restrained for app UI)
  - `.t-lead` — intro paragraphs, `clamp(1rem → 1.17rem)`, lh 1.7
  - `.t-eyebrow` — small-caps section badges, ls 0.16em
- **Element defaults (base layer):** h1–h6 use the display face, `letter-spacing −0.02em`,
  `text-wrap: balance`; paragraphs use `text-wrap: pretty`; brand-green `::selection`.
- **RTL/Urdu refinements (unlayered, specificity wins over utilities):** Noto Naskh applied to
  body + headings on `html[dir="rtl"]`, all Latin `letter-spacing` neutralised
  (incl. arbitrary-value tracking), line-heights raised (body 1.9, display 1.6), eyebrows
  un-tracked/un-uppercased. Arabic script must never receive letter-spacing.
- **Heading normalisation:** bulk class-string migration across 30 component files
  (`text-2xl font-extrabold tracking-tight …` → `t-h1/t-page/t-h3` variants).
  Display font also applied to stat values (`font-display tabular-nums`) via StatCard,
  HomeView and hero stat strip.

## 3. Favicon & Brand Identity

Design: **leaf emblem** — fresh-green gradient leaf with white midrib and gold stem on a
deep-forest squircle with subtle radial glow and inner light ring. Clear at 16 px.
Source of truth: `design/icon-emblem.svg`; generator: `design/generate-icons.js` (sharp).

| Asset | Path | Purpose |
|---|---|---|
| favicon.ico (16/32/48) | `src/app/favicon.ico` | Browser tabs / bookmarks |
| icon.svg | `src/app/icon.svg` + `public/icon.svg` | Modern favicon + header brand mark |
| apple-icon.png 180×180 | `src/app/apple-icon.png` | iOS home screen |
| icon-192.png / icon-512.png | `public/icons/` | PWA manifest (incl. maskable) |

- Wired via **App Router file conventions** (auto-injected `<link>`s; verified in DOM).
- `public/manifest.json` updated with all PNG sizes + maskable entry.
- Unused generic `public/logo.svg` (Z-letter placeholder) removed.
- Verified URLs: `/favicon.ico`, `/icon.svg`, `/apple-icon.png`, `/icons/icon-192.png`,
  `/icons/icon-512.png` → all HTTP 200.

## 4. Layout, Width & Spacing

- `.container-page` utility (max-w 80rem, responsive gutters) added for future use.
- Public site: every container `max-w-7xl px-4 sm:px-6 lg:px-8` (common grid, balanced
  margins on desktop/laptop/tablet/mobile).
- Admin/volunteer shell: `<main>` content now wrapped in `mx-auto w-full max-w-[1400px]`.
- Sticky footers preserved (flex column + `mt-auto`) on both shells.
- Spacing scale unchanged (Tailwind 4px-base); consistent `gap`/`padding` audited visually.

## 5. Preservation & Performance

- No API route, Prisma model, auth flow, route or business logic modified — typography,
  icon assets and layout classes only. Regression-tested endpoints: `/api/public/stats`,
  `/api/pillars`, `/api/map`, `/api/public/campaigns`, `/api/dashboard` (auth: 401 via bare
  curl, 200 in-session), `/api/auth/login|logout|me` — all healthy.
- Fonts load as two WOFF2 subsets each with `display: swap`; no webfont CDNs; no new runtime
  dependencies (sharp used once for asset generation, from existing node_modules).
- `eslint.config.mjs`: `design/**` excluded (asset-generation tooling, not app code).

## 6. Verification Results (agent-browser, actually executed)

- Desktop 1440×900 — hero, sections, footer, admin & volunteer dashboards, Impact charts
  (6 Recharts SVGs), campaigns — all render; `Plus Jakarta Sans` confirmed via computed
  styles on h1/t-page elements; Inter on body.
- No horizontal overflow at 1440 / 768 / 390 (`scrollWidth === clientWidth` at all three).
- Mobile 390×844 — hero, stacked CTAs, stat strip, drawer nav with 3D icon chips OK.
- Urdu switch — `dir=rtl`, Noto Naskh Arabic on body/headings/nav, mirrored layout,
  raised line-heights, zero letter-spacing residue; no overflow.
- Sticky footer verified (bottom-anchored on short content, pushed naturally on long pages).
- Lint: clean. No hydration errors in `dev.log`. Earlier transient parse errors were
  mid-bulk-edit artefacts; final compiles and browser runs are clean.

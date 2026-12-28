# Sagor Chandra Roy — Professional IT Portfolio

A full-stack personal portfolio web application built for **Sagor Chandra Roy** (IT Support Engineer | IT Infrastructure & Systems Support Specialist), featuring a responsive public portfolio, searchable project showcase, Markdown technical blog, printable CV modal, contact form, GitHub integration, and a hidden, protected administrative dashboard at `/admin`.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Full Development Process (How This Project Was Built)](#full-development-process-how-this-project-was-built)
- [Local Setup & Commands](#local-setup--commands)
- [Environment Variables](#environment-variables)
- [Deployment on Vercel](#deployment-on-vercel)
- [Database Persistence & Supabase Migration](#database-persistence--supabase-migration)
- [Troubleshooting & Notes](#troubleshooting--notes)

---

## Features

### Public Portfolio (`/`)
- **Responsive Navbar (`src/components/Navbar.tsx`)**
  - Desktop: Sticky header with active section tracking and Light/Dark theme toggle.
  - Mobile (`< lg`): Replaces full text name with a custom inline SVG **SCR** monogram logo, keeps primary navigation links in a single horizontal scrollable strip (`.no-scrollbar`), and provides compact theme/menu controls.
  - No public **Admin** button is displayed anywhere in the navigation or page copy—access the admin panel directly via `/admin`.
- **Hero Section (`src/components/HeroSection.tsx`)**
  - Desktop: Split-screen layout with typing role animation, career metrics strip, action buttons, and a crisp transparent-background portrait aligned upward cleanly without hazy blur overlays.
  - Mobile: Full-color portrait positioned on the upper-right with a smooth left-edge fade mask for readability, concise mobile bio text, and **Download CV**, **Contact Me**, and **View Projects** arranged on a single horizontal row.
- **Portfolio Sections (`src/components/PublicPortfolio.tsx`)**
  - Compact **About** section, expandable chronological **Experience** timeline, **Education & Training**, categorized **Technical Skills**, searchable **Projects Showcase** with category/tag filtering and detail modals, **Technical Blog** with safe React JSX Markdown rendering (`MarkdownRenderer.tsx`), **Resume Modal** (`ResumeModal.tsx`), optional **GitHub** repo section, and a validated, rate-limited **Contact Form** with honeypot spam protection.

### Protected Admin Panel (`/admin`)
- **Split-Card Login UI (`src/components/AdminLogin.tsx`)**
  - Royal-blue split-card layout with 3 interactive illustrated slides (*Infrastructure Control*, *Content & Technical Blog*, *Direct Message Inbox*).
  - Password visibility toggle, *Remember email* checkbox (stores email only in `localStorage` under `scr-admin-remember-email`), dark mode support, and back-to-portfolio navigation.
- **Responsive Sidebar Dashboard (`src/components/AdminDashboard.tsx`, `src/components/AdminOverviewPanel.tsx`)**
  - Left sidebar navigation (`w-64`, collapsible drawer on mobile), breadcrumb header, and live Refresh button.
  - Overview tab displays real KPI cards, Quick Actions bar, Project Performance bar chart, Content Overview distribution, Technical Articles table, and Recent Inquiries list.
- **Full Content Management (`src/components/AdminCrudEditors.tsx`)**
  - CRUD editors for Projects, Blog Posts (Markdown editor + live preview), Skills & Categories, Experience, Education, Training, Achievements, Message Inbox (search, mark read/unread, delete), Media Manager (magic-byte verified image uploads up to 5 MB), and Profile/Social/GitHub Settings.
- **Security**
  - Password hashing with Node `crypto.scrypt` + per-user random salt and timing-safe comparison (`server/auth-utils.ts`).
  - HMAC-SHA256 signed Bearer session tokens held in memory (not persisted in `localStorage`/`sessionStorage`).
  - Zod input validation and in-memory rate limiting on auth and contact endpoints.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, Framer Motion, Lucide React |
| **Backend** | Express 4, Zod 4, Node `crypto` (`scrypt` + HMAC-SHA256), `dotenv` |
| **Persistence** | JSON store (`data/portfolio-db.json` & `data/uploads/`) with Vercel `/tmp` fallback; optional Supabase PostgreSQL schema (`supabase/migrations/0001_initial_schema.sql`) |
| **Deployment** | Node.js server (`server.ts`) & Vercel Serverless Functions (`api/index.ts` + `vercel.json`) |
| **Testing & Lint** | Built-in `node:test` via `tsx`, TypeScript type checking (`tsc --noEmit`) |

---

## Project Structure

```text
.
├── api/
│   └── index.ts                    # Vercel serverless entrypoint exporting Express API app
├── data/
│   └── portfolio-db.json           # Bundled seed/local portfolio database
├── public/
│   └── assets/aistudio/
│       └── sagor_portrait_transparent.png  # Transparent portrait cutout used in Hero
├── server/
│   ├── auth-utils.ts               # scrypt hashing, HMAC session tokens, rate limiter
│   ├── auth-utils.test.ts          # Unit tests for auth & rate limiting
│   ├── create-app.ts               # Express API routes & middleware (shared by Node & Vercel)
│   └── store.ts                    # Atomic JSON DB layer with VERCEL /tmp fallback
├── src/
│   ├── assets/                     # Static images copied to dist/src/assets on build
│   ├── components/
│   │   ├── AdminCrudEditors.tsx    # CRUD forms for portfolio collections & media
│   │   ├── AdminDashboard.tsx      # Sidebar admin shell & tab routing
│   │   ├── AdminLogin.tsx          # Split-card royal-blue admin login screen
│   │   ├── AdminOverviewPanel.tsx  # KPI cards, charts, tables & quick actions
│   │   ├── DetailModals.tsx        # Project & blog detail modals
│   │   ├── HeroSection.tsx         # Desktop & mobile hero layouts + portrait
│   │   ├── MarkdownRenderer.tsx    # Safe React JSX Markdown renderer
│   │   ├── Navbar.tsx              # Desktop header & mobile SCR logo + scrollable nav
│   │   ├── ProjectVisual.tsx       # Project thumbnail/visual card component
│   │   ├── PublicPortfolio.tsx     # Main public portfolio sections & contact form
│   │   └── ResumeModal.tsx         # Printable/downloadable CV modal
│   ├── lib/
│   │   ├── markdown.ts             # Markdown parser & URL sanitizer
│   │   ├── markdown.test.ts        # Unit tests for Markdown parsing & sanitization
│   │   ├── portfolio-utils.ts      # Filtering, reading time & form validation helpers
│   │   └── portfolio-utils.test.ts # Unit tests for portfolio utilities
│   ├── types/                      # Shared TypeScript interfaces
│   ├── App.tsx                     # Root routing (/ and /admin) & theme management
│   ├── index.css                   # Tailwind v4 styles & .no-scrollbar utility
│   └── main.tsx                    # React DOM entry point
├── supabase/
│   └── migrations/
│       └── 0001_initial_schema.sql # Optional 18-table PostgreSQL schema with RLS
├── server.ts                       # Local dev (Vite middleware) & Node production server
├── vercel.json                     # Vercel build, function includeFiles & rewrite rules
├── vite.config.ts                  # Vite config (0.0.0.0:3000, allowedHosts, asset copy)
├── package.json                    # Scripts & dependencies (esbuild aligned to ^0.28.0)
├── .env.example                    # Required environment variable template (no secrets)
└── README.md
```

---

## Full Development Process (How This Project Was Built)

1. **Project Migration & Runtime Normalization**
   - Configured the imported repository to run cleanly under `npm` on port `3000`.
   - Updated `vite.config.ts` with `host: '0.0.0.0'`, `port: 3000`, and `allowedHosts: true as const` to prevent HTTP `403` errors behind reverse proxies.
   - Kept the custom `copy-unbundled-src-assets` Vite plugin so root-relative `/src/assets/...` images continue resolving in production builds.

2. **Environment Setup & Hidden `/admin` Route**
   - Stored sensitive credentials (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET`) inside a gitignored `.env` file instead of hardcoding anything in source code.
   - Simplified `.env.example` to contain only the 3 empty keys actually used by the backend.
   - Removed all visible **Admin** / **Admin Dashboard** links and mentions from `Navbar.tsx` and `PublicPortfolio.tsx` so the admin panel is accessed exclusively by navigating directly to `/admin`.

3. **Transparent Portrait & Hero Refinements**
   - Processed the uploaded headshot (`public/assets/aistudio/300-300.jpg_ba853360.jpeg`) into a clean transparent cutout (`public/assets/aistudio/sagor_portrait_transparent.png`) using edge-aware flood-fill background removal and anti-aliased feathering while keeping the shirt interior 100% opaque.
   - Updated `photoUrl` in both `data/portfolio-db.json` and the seed data in `server/store.ts`.
   - Removed extra bottom caption/gradient haze overlays and background blur glows from `HeroSection.tsx`, lifting the desktop portrait upward (`lg:-mt-6`) for balanced framing.

4. **Mobile UX Polish (Navbar & Hero)**
   - Added a `.no-scrollbar` utility in `src/index.css`.
   - Updated `Navbar.tsx` so mobile screens show a crisp inline SVG **SCR** monogram logo alongside a horizontal single-row scrollable navigation strip and compact theme/menu icons.
   - Refined the mobile hero in `HeroSection.tsx` so the portrait renders crisp at full opacity on the upper-right with a smooth left-edge fade mask, concise bio text sits cleanly beside/above it, and **Download CV**, **Contact Me**, and **View Projects** fit on a single row (`flex-nowrap`).

5. **Content & Layout Cleanup**
   - Tuned typography proportions in the **About** section of `PublicPortfolio.tsx`.
   - Removed the redundant `#achievements` (*Featured Professional Recognition*) section from the public landing page while keeping achievement data intact inside `data/portfolio-db.json`, `AdminCrudEditors.tsx`, and `ResumeModal.tsx`.

6. **Admin Login UI & Sidebar Dashboard**
   - Built `src/components/AdminLogin.tsx` with a split-card royal-blue design, 3 interactive illustrated feature slides, password visibility toggle, optional *Remember email*, and dark mode support.
   - Built `src/components/AdminOverviewPanel.tsx` and upgraded `src/components/AdminDashboard.tsx` into a responsive sidebar layout featuring live KPI cards, Quick Actions, a Project Performance bar chart, Content Overview breakdown, Technical Articles table, and Recent Inquiries feed.

7. **Vercel Serverless Architecture Refactor**
   - Vercel serves static files from `dist/` and does not run a long-lived `server.ts` process, which previously caused `"Could not load portfolio"` errors on deployment.
   - Extracted all Express routes (without importing `vite`) into `server/create-app.ts`.
   - Slimmed `server.ts` to a thin Node/dev runner that mounts Vite in dev and serves `dist/` in production.
   - Added `api/index.ts` exporting `createApiApp()` for Vercel Serverless Functions.
   - Updated `server/store.ts` to write runtime data to `/tmp/portfolio-data` when `VERCEL` is set, fall back to the bundled `data/portfolio-db.json`, and guard filesystem calls against read-only errors (`EROFS`).
   - Added `vercel.json` to bundle `data/portfolio-db.json` into `api/index.ts` via `includeFiles` and rewrite `/api/(.*)`, `/robots.txt`, `/sitemap.xml`, and `/uploads/(.*)` to `/api/index.ts` with SPA fallback to `/index.html`.

8. **Dependency Conflict Fix (`ERESOLVE` on Vercel)**
   - Vercel's strict `npm install` failed with `ERESOLVE` because root `devDependencies.esbuild` was pinned to `"^0.25.0"` while `vite@8.x` declared `peerOptional esbuild@"^0.27.0 || ^0.28.0"` and `tsx` depended on `esbuild@0.28.2`.
   - Upgraded `"esbuild"` to `"^0.28.0"` in `package.json`, deduplicating `vite`, `tsx`, and root onto `esbuild@0.28.2` with zero peer dependency conflicts.

9. **Verification**
   - Verified `npm install --dry-run` and `npm ls --all --depth=1` pass with no peer conflicts.
   - Verified production build (`npm run build`), TypeScript lint (`npm run lint` / `tsc --noEmit`), and unit tests (`npm test` — 10/10 passing).
   - Verified serverless API behavior locally under `VERCEL=1` (`/api/portfolio` and `/api/auth/status`).

---

## Local Setup & Commands

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env` from template:**
   ```bash
   cp .env.example .env
   ```
   Fill in your own values (never commit `.env` to Git):
   ```env
   ADMIN_EMAIL=your-admin-email@example.com
   ADMIN_PASSWORD=your-strong-password
   SESSION_SECRET=your-long-random-hex-secret
   ```
   You can generate a secure `SESSION_SECRET` with:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. **Run in development mode:**
   ```bash
   npm run dev
   ```
   App runs at `http://localhost:3000` (Admin panel at `http://localhost:3000/admin`).

4. **Available scripts:**
   - `npm run dev` — Start Express + Vite dev server (`tsx server.ts`)
   - `npm run build` — Build frontend bundle into `dist/` (`vite build`)
   - `npm start` — Run Node production server (`tsx server.ts`)
   - `npm run lint` — TypeScript check (`tsc --noEmit`)
   - `npm test` — Run unit tests (`tsx --test server/*.test.ts src/lib/*.test.ts`)
   - `npm run clean` — Remove `dist` and `server.js`

---

## Environment Variables

Defined in `.env.example`:

| Variable | Required | Purpose |
| --- | --- | --- |
| `ADMIN_EMAIL` | Yes (for env login) | Administrator login email for `/admin` |
| `ADMIN_PASSWORD` | Yes (for env override) | Administrator password (overrides first-run setup password when set) |
| `SESSION_SECRET` | Yes | HMAC-SHA256 secret used to sign and verify admin session tokens |

> **Security:** Never commit `.env` or paste real credentials into `README.md`, `.env.example`, or source files.

---

## Deployment on Vercel

1. Push the repository (including `package.json`, `vercel.json`, `api/index.ts`, and `server/create-app.ts`) to GitHub.
2. Import the repository into Vercel (framework preset: **Vite**, output directory: `dist`, build command: `npm run build` — already configured in `vercel.json`).
3. In **Vercel Project Settings → Environment Variables**, add:
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD`
   - `SESSION_SECRET`
4. Deploy. Routing works automatically via `vercel.json`:
   - `/api/*`, `/robots.txt`, `/sitemap.xml`, `/uploads/*` → `api/index.ts` (Express serverless function)
   - All other routes (including `/admin`) → `index.html` (React SPA)

---

## Database Persistence & Supabase Migration

- **Default (Zero-Config):** Uses `data/portfolio-db.json` locally. On Vercel, runtime writes go to `/tmp/portfolio-data`, which is **ephemeral**—changes made via the Admin UI on Vercel will reset on cold starts/redeploys unless connected to an external database.
- **PostgreSQL / Supabase Ready:** To persist edits permanently in the cloud, apply the included normalized 18-table migration at:
  `supabase/migrations/0001_initial_schema.sql`
  (includes indexes, foreign keys, and Row Level Security policies).

---

## Troubleshooting & Notes

- **Vercel `npm install` fails with `ERESOLVE` on `esbuild`:** Ensure `package.json` uses `"esbuild": "^0.28.0"` so it matches `vite@8.x` (`peerOptional esbuild@"^0.27.0 || ^0.28.0"`) and `tsx`'s dependency.
- **Changes to `data/portfolio-db.json` not appearing in dev:** `server/store.ts` caches the loaded JSON database in memory—restart the dev server after manual edits to `data/portfolio-db.json`.
- **Admin login shows `"Could not load portfolio"` on Vercel:** Verify `vercel.json` and `api/index.ts` are committed and pushed so `/api/portfolio` is handled by the serverless function instead of serving `index.html`.
- **No fabricated portfolio data:** Experience, education, training, skills, and award details reflect Sagor Chandra Roy's CV without fake metrics, fake repositories, or fabricated skill percentages.

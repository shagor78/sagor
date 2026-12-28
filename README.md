# Sagor Chandra Roy — Professional IT Portfolio

A full-stack personal portfolio web application built for **Sagor Chandra Roy**, IT Support Engineer & IT Infrastructure Specialist, featuring a public portfolio, dynamic project showcase, Markdown technical blog, printable CV modal, contact form, GitHub API integration, and a protected administrative dashboard.

## Features

- **Public Portfolio (`/`)**
  - Sticky responsive navigation with active section indicator, accessible mobile drawer, and Light/Dark theme toggle (OS preference detection + persisted preference, zero theme flash).
  - Split-screen hero section with portrait, dynamic typing role animation, downloadable/printable CV modal, and verified career metrics strip.
  - About section, expandable chronological Experience timeline, Education & Professional Training cards, categorized Technical Skills (no fabricated proficiency percentages), and featured **Pioneers Award** section with certificate upload slot.
  - Database-backed **Projects Showcase** with live search, category filter tabs, multi-tag filtering, view counter, and project detail modal (gallery, overview, responsibilities, challenges, solutions, architecture notes, and conditional links).
  - **Technical Blog** with search, category filtering, reading time estimator, view counter, and safe React JSX Markdown renderer with syntax-highlighted code blocks and copy button.
  - **GitHub Integration** powered by the GitHub REST API (displays verified repositories only when a GitHub username is configured in Admin Settings).
  - Validated, rate-limited **Contact Form** with honeypot spam protection stored on the server.
- **Protected Admin Dashboard (`/admin`)**
  - First-run admin setup claim form (locks once claimed or overridden by `ADMIN_PASSWORD` env var).
  - Password hashing via Node `scrypt` with random per-user salts and timing-safe comparison.
  - Signed Bearer session tokens held in memory (never stored in `localStorage`/`sessionStorage`).
  - Overview analytics (real visits, projects, published/draft articles, unread messages, most-viewed project, recent inbox messages).
  - Full CRUD for **Projects**, **Blog Posts** (split Markdown editor + live safe preview), **Skills & Categories**, **Experience**, **Education**, **Professional Training**, and **Achievements**.
  - **Message Inbox** (search, mark read/unread, delete).
  - **Media Manager** (magic-byte verified image uploads up to 5 MB for PNG, JPEG, WebP, GIF).
  - **Profile & Links** editor for contact info, portrait URL, social links, and GitHub username.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Lucide React
- **Backend:** Express.js (`server.ts`), Zod validation, Node `crypto` (`scrypt` + HMAC-SHA256)
- **Persistence:** Atomic server-side JSON database (`data/portfolio-db.json` & `data/uploads/`) ready to run immediately with zero external setup, plus a full **Supabase PostgreSQL migration** (`supabase/migrations/0001_initial_schema.sql`) with Row Level Security policies for cloud PostgreSQL deployment.
- **Testing:** Built-in `node:test` + `tsx` unit tests for Markdown sanitization, filtering/validation, and server auth/rate-limiting.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set optional secrets:
   ```bash
   cp .env.example .env
   ```
   - If `ADMIN_PASSWORD` is left blank, visit `/admin` to complete the one-time first-run administrator setup form.
   - If `ADMIN_PASSWORD` is configured, it always overrides any stored setup password.
3. Run unit tests:
   ```bash
   npm test
   ```
4. Start development server:
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run build
   npm start
   ```

## Environment Variables

See `.env.example` for placeholder variable names:
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — Optional env override for admin login
- `SESSION_SECRET` — HMAC secret for signing admin session tokens
- `GITHUB_TOKEN` — Optional GitHub personal access token for higher public API rate limits
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_NOTIFY_TO` — Optional email notification configuration
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` — Optional Supabase PostgreSQL configuration

## Database Migration (Supabase / PostgreSQL)

To run against Supabase PostgreSQL instead of the built-in file store, run the normalized SQL migration included at:

`supabase/migrations/0001_initial_schema.sql`

It creates all 18 normalized tables, indexes, foreign keys, and Row Level Security policies ensuring public visitors can read only published content while authenticated admins manage content and contact messages.

## Assignment Verification Notes

- Verified personal details, experience, education, training, technical skills, and Pioneers Award details match Sagor Chandra Roy's CV.
- No fake GitHub repositories, fake social URLs, fake skill percentages, fake project links, or fabricated analytics numbers are seeded.

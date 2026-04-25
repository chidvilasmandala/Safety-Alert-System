# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

Primary product: **Aegis — Smart Volunteer & Crisis Coordination Platform**, a premium dark-themed glassmorphism React+Vite web app for matching volunteers to tasks and broadcasting GPS-aware emergency alerts.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React 19, Vite, Wouter v3, TanStack Query, Tailwind, shadcn UI, Framer Motion, Sonner, Lucide
- **Auth**: Clerk (`@clerk/react`, `@clerk/themes` dark) — email + Google
- **Audio**: Web Audio API (custom siren via sawtooth + LFO)

## Artifacts

- `artifacts/api-server` — Express API at `/api`. Routes: profile (auto-bootstrap from Clerk), volunteers, tasks (auto-assign + ranked matches), alerts (active w/ bearing/direction), stats, activity. Matching uses Haversine + weighted score (skill 50 / location 30 / availability 20). `pnpm run dev` is build+start (not hot reload) — restart workflow on change.
- `artifacts/aegis` — Aegis web app at `/`. Pages: Landing (glass-video hero with HUD overlay), SignIn/SignUp (dual role-preview panel), AppHome (role router → redirects to `/app/onboarding` if profile incomplete), Onboarding (2-step: role choice + details with skills chips, GPS auto-detect, availability, org name for admins), VolunteerDashboard (tasks include distance + bearing + compass arrow + Open in Maps for assigned tasks via geoMath), AdminDashboard, TaskDetail, Profile, AlertsPage, TasksList, VolunteersPage, NotFound. Wired with ClerkProvider + EmergencyBoundary + AppShell.
- `lib/geoMath.ts` — Haversine `distanceKm`, `bearingDeg`, `compassFromBearing`, `formatDistance`, `mapsUrl` shared by VolunteerDashboard navigation cards and admin views.
- `artifacts/mockup-sandbox` — component preview server.

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/aegis exec tsc --noEmit` — typecheck the web app

## Conventions

- **Wouter v3 Link**: `<Link>` always renders an `<a>`. Never nest an inner `<a>` inside `<Link>`. Apply `className`/`data-testid` directly on `<Link>`. To wrap a `<Button>` in a link, use `<Button asChild><Link href="…">label</Link></Button>` (shadcn Button uses Radix Slot).
- **Stats endpoint** requires auth — public landing falls back to defaults on 401.
- **No emojis** anywhere in UI. CSS art only — no generated images.

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

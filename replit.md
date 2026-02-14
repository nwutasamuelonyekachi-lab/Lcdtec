# LCOTEC Solar Load Calculator

## Overview

This is a **Solar Load Calculator** web application for LCOTEC. Users enter household appliances (with wattage, quantity, and hours used), select a battery type, and get recommendations for inverter size, battery count, and solar panel count. The app has two pages: the main calculator and an "About/How it works" page.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side router)
- **State/Data Fetching**: TanStack React Query v5 with a custom mutation hook (`useCalculateSolarLoad`)
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming, custom fonts (Manrope for sans, Fraunces for serif)
- **Build Tool**: Vite with React plugin
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`, `@assets/` maps to `attached_assets/`

### Backend
- **Runtime**: Node.js with Express 5
- **Language**: TypeScript, executed via `tsx`
- **API Pattern**: Single POST endpoint at `/api/solar-load/calculate` — all calculation logic runs server-side
- **Validation**: Zod schemas shared between client and server (in `shared/schema.ts`)
- **API Contract**: Defined in `shared/routes.ts` with typed input/output schemas and error shapes
- **Storage**: Currently uses `MemoryStorage` (no persistence needed for calculations). Database infrastructure (Drizzle + PostgreSQL) is wired up but the schema has no tables — it exists for future use.

### Shared Code (`shared/`)
- `schema.ts` — Zod schemas for appliance input, battery types, calculate request/response
- `routes.ts` — API route definitions with method, path, input schema, and response schemas. Used by both client hooks and server route handlers.

### Build System
- **Dev**: `tsx server/index.ts` with Vite dev server middleware (HMR via WebSocket)
- **Production Build**: `script/build.ts` uses Vite for client bundle and esbuild for server bundle. Server output goes to `dist/index.cjs`, client to `dist/public/`.
- **Database Migrations**: Drizzle Kit with `db:push` command, configured for PostgreSQL via `DATABASE_URL`

### Key Design Decisions

1. **Server-side calculation**: All solar load math (surge calculation, inverter sizing, battery count, panel count) happens on the server. The client sends appliance data and battery type, receives complete results. This keeps business logic centralized and testable.

2. **Shared Zod schemas**: Input/output validation is defined once in `shared/schema.ts` and used by both frontend (pre-flight validation, response parsing) and backend (request validation). This prevents type drift.

3. **No database tables needed currently**: The app is stateless — no user accounts, no saved calculations. Drizzle/PostgreSQL infrastructure is scaffolded but empty. The `DATABASE_URL` environment variable is required by the existing code.

4. **Component architecture**: Custom components (`NumberInput`, `Field`, `ResultLine`, `AppShell`) wrap shadcn/ui primitives for the calculator-specific UI. The `AppShell` provides consistent layout with a top navigation bar.

## External Dependencies

- **PostgreSQL**: Required via `DATABASE_URL` environment variable. Used with Drizzle ORM (`drizzle-orm/node-postgres`) and `connect-pg-simple` for potential session storage. Currently no tables are defined.
- **Drizzle ORM**: Schema definition and database access layer. Config in `drizzle.config.ts`, schema in `shared/schema.ts`.
- **No external APIs**: All calculations are self-contained. No third-party API keys needed.
- **Key npm packages**: Express 5, React 18, Vite, TanStack Query, Zod, shadcn/ui (Radix primitives), Tailwind CSS, Wouter, Lucide icons.
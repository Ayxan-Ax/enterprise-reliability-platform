# Enterprise Deployment Platform
 
Production deployment of an **E-commerce platform** (Next.js + Prisma) with a CI/CD pipeline, a serverless SQLite database (Turso), security headers, and monitoring.
 
- **Live app:** `https://enterprise-deployment-platform-beige.vercel.app/`
- **Repository:** https://github.com/Ayxan-Ax/enterprise-deployment-platform
 
## Why E-commerce
 
The platform already existed from the previous project (05 Backend Integration): authentication, role-based access, products, orders with stock control, an audit log, and a payment webhook. It maps directly to the E-commerce requirements of this task: customer data protection, secure order processing, and inventory consistency.
 
## Architecture
 
```
Browser ──► Vercel (Next.js 16, Edge/Node runtime)
                │
                ├─ proxy.ts           route protection
                ├─ app/api/*          REST API (auth, products, reports, webhook)
                ├─ app/actions        server actions (orders, transaction)
                └─ lib/prisma.ts ──► Prisma 7 + libSQL adapter ──► Turso (SQLite)
 
GitHub ──► GitHub Actions (lint + build)
GitHub ──► Vercel (automatic production + preview deployments)
```
 
| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Database | Turso (hosted libSQL / SQLite) |
| ORM | Prisma 7 with `@prisma/adapter-libsql` |
| Hosting | Vercel |
| CI | GitHub Actions |
| Monitoring | Vercel Analytics, Speed Insights, Vercel Logs |
 
## Deployment decision: Vercel + Turso
 
The original app stored data in a local `dev.db` SQLite file. Serverless platforms do not keep files between requests, so that file would not survive on Vercel.
 
Two options were compared:
 
1. **Vercel + Turso** (chosen). The SQLite schema and all queries stay the same; only the Prisma adapter changes. Vercel gives preview deployments, environment variables per environment, and one-click rollback.
2. **Docker + Railwa# Enterprise Reliability Platform
 
Production debugging and monitoring layer for an **E-commerce** platform.
This project continues `enterprise-deployment-platform` (06 Deployment) and adds error handling, logging, performance monitoring and troubleshooting tools on top of it.
 
**Chosen platform:** E-commerce (orders, payments, inventory, API integration, UI).
 
## Tech stack
 
- Next.js 16 (App Router, Turbopack, Cache Components), React, TypeScript
- Vercel Analytics and Speed Insights
- No external monitoring service: logging, buffering and the dashboard are implemented locally
 
## Setup
 
```bash
npm install
cp .env.example .env   # PowerShell: Copy-Item .env.example .env
npm run dev
```
 
- App: http://localhost:3000
- Monitoring dashboard: http://localhost:3000/monitoring
 
> The dashboard reads logs from browser memory. Open it through an in-app link (client-side navigation). A full page reload (F5 or typing the URL) clears the buffer.
 
## Architecture
 
| File | Purpose |
|---|---|
| `src/lib/logger.ts` | Log levels, categories, environment filter, sensitive-field masking, in-memory buffer (last 200 entries) |
| `src/lib/perf.ts` | `measure()` times any operation and warns when it exceeds a per-category threshold |
| `src/lib/http.ts` | `fetch` wrapper: timeout, retry with exponential backoff, one token refresh on 401 |
| `src/lib/memory.ts` | `useMemoryMonitor()` samples JS heap usage, warns on high usage and repeated growth |
| `src/lib/useRenderTracker.ts` | Warns when a component renders too often (render loops) |
| `src/lib/useIsClient.ts` | Safe way to read browser-only values without hydration mismatches |
| `src/components/ErrorBoundary.tsx` | Reusable boundary with default and custom fallback, retry button, logging |
| `src/components/GlobalErrorHandler.tsx` | Captures `error` and `unhandledrejection` events that boundaries cannot catch |
| `src/components/MemoryMonitor.tsx` | Mounts the memory monitor |
| `src/components/HydrationMonitor.tsx` | Detects hydration mismatch messages and logs them with the route |
| `src/app/monitoring/page.tsx` | Dashboard: error/warning/slow-operation counts, level filter, log list, clear |
| `src/components/BrokenClock.tsx`, `FixedClock.tsx` | Hydration demo: broken version and its fix |
 
### Layout integration
 
```tsx
<AuthProvider>
  <GlobalErrorHandler />
  <MemoryMonitor />
  <HydrationMonitor />
  <ErrorBoundary category="ui" name="RootLayout">
    {children}
  </ErrorBoundary>
  <Analytics />
  <SpeedInsights />
</AuthProvider>
```
 
## E-commerce reliability requirements
 
**Log categories:** `order`, `payment`, `inventory`, `api`, `ui`.
 
**What counts as "slow" (warning threshold):**
 
| Category | Threshold |
|---|---|
| order | 1000 ms |
| payment | 2000 ms |
| inventory | 800 ms |
| api | 1500 ms |
| ui | 100 ms |
 
**Development vs production:**
 
- Development: all levels (`debug`, `info`, `warn`, `error`)
- Production: only `warn` and `error`
 
**Sensitive data:** the fields `password`, `token`, `cardNumber`, `cvv` and `email` are replaced with `***` before anything is logged or stored in the buffer.
 
**Network policy (`http.ts`):**
 
- Timeout: 5 seconds by default
- Retries (3, backoff 300/600/1200 ms) for network errors, `5xx` and `429`
- Retries are enabled by default only for `GET`, `HEAD`, `PUT`, `DELETE`. `POST` (orders, payments) is **not** retried by default, because a repeated request could charge a customer twice
- `4xx` responses are never retried
- On `401`, one token refresh is attempted through the `onUnauthorized` callback
 
## How to verify
 
| Feature | Test |
|---|---|
| Logger and masking | `logger.debug('ui', 'Test', { password: 'abc' })` prints `password: '***'` |
| Slow operation | `await measure('api', 'test', () => new Promise(r => setTimeout(r, 2000)))` logs a warning |
| Error boundary | A component that throws shows the fallback and logs `Crash in ...` |
| Global handler | A button that throws or rejects a promise logs `Unhandled error` / `Unhandled promise rejection` |
| Retry and timeout | `await http('http://localhost:9999')` logs 3 retry warnings, then an error |
| Render tracker | A component that updates its own state in a loop logs `Too many renders` |
| Hydration | `BrokenClock` triggers a mismatch, `FixedClock` does not |
 
## Known limitations
 
- The log buffer lives in browser memory: it is lost on reload and does not include server-side logs
- Masking checks only top-level keys of the context object, not nested objects
- Memory monitoring uses `performance.memory`, which exists only in Chromium browsers
- The hydration monitor starts after the first mount, so a mismatch on the very first load can be missed
- Error boundaries do not catch event-handler, asynchronous or server-component errors; the global handler covers the first two
- `/monitoring` is not access-controlled and should be restricted to admins in a real deployment
 y/Render.** Keeps `better-sqlite3`, but needs a Dockerfile and a persistent volume, and has fewer built-in review and rollback features.
 
`lib/prisma.ts` uses the libSQL adapter. If `TURSO_DATABASE_URL` is set it connects to Turso; otherwise it falls back to a local `dev.db` file, so local development still works offline.
 
## Environment variables
 
Secrets are never committed (`.env` is in `.gitignore`). They are configured in Vercel under Settings → Environment Variables.
 
| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Local SQLite path (`file:./dev.db`), used by the Prisma CLI |
| `TURSO_DATABASE_URL` | Turso database URL |
| `TURSO_AUTH_TOKEN` | Turso access token |
| `JWT_SECRET` | Signs session tokens (use a long random value in production) |
| `WEBHOOK_SECRET` | Verifies the payment webhook (random value in production) |
| `ALLOWED_ORIGIN` | Origin allowed by the API's CORS headers (the production URL) |
 
Random secrets can be generated with:
 
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
 
## Local setup
 
```bash
npm install
cp .env.example .env      # fill in the values
npx prisma migrate deploy
npx prisma db seed
npm run dev
```
 
Open http://localhost:3000.
 
## Database setup on Turso
 
```bash
# 1. export the schema as SQL
npx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script > init.sql
# 2. create tables in Turso
node scripts/push-schema.mjs
# 3. copy the seed data from the local database
node scripts/copy-data.mjs
```
 
## CI/CD pipeline
 
`.github/workflows/ci.yml` runs on every push and pull request to `main`:
 
1. `npm ci`
2. `npx prisma generate`
3. `npm run lint`
4. `npm run build` (with placeholder environment values, never real secrets)
 
If any step fails, the check turns red on the commit or pull request.
 
Deployment is handled by Vercel's GitHub integration:
 
- push to `main` → production deployment
- push to any other branch / pull request → preview deployment with its own URL
 
## Environments
 
| Environment | Trigger | Database |
|---|---|---|
| Development | `npm run dev` | local `dev.db` |
| Preview | any non-`main` branch or PR | Turso (shared with production) |
| Production | merge to `main` | Turso |
 
Note: preview and production currently share one Turso database. A separate database for preview would be the safer next step.
 
## Rollback
 
In Vercel → Deployments, the previous healthy deployment can be restored with **Instant Rollback**. No rebuild is needed, so recovery takes seconds. Database schema changes are additive in this project, so code rollbacks do not require a data rollback.
 
## Security
 
- **Authentication and roles:** session-based login with `admin` and `customer` roles. Product creation and reports are admin-only; the server returns `403` for customers, and admin-only UI is hidden with the `AdminOnly` component.
- **Security headers** (`next.config.ts`): `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`.
- **CORS:** the API only allows the origin set in `ALLOWED_ORIGIN`.
- **Rate limiting** on login and registration.
- **Input validation** with Zod on API routes and server actions.
- **Webhook verification** with `WEBHOOK_SECRET`.
- **Audit log:** important actions (such as order creation) are recorded.
- **Stock consistency:** orders run in a database transaction, so stock cannot go negative.
- **Secrets:** stored only in Vercel and local `.env`, never in the repository.
 
## Monitoring
 
- **Vercel Analytics:** page views and visitors.
- **Speed Insights:** Core Web Vitals from real users.
- **Vercel Logs:** server and API errors (the API logs `[API ERROR]` entries).
- **Error boundary:** `app/error.tsx` shows a friendly page instead of a crash.
 
## Known limitations and next steps
 
- No Content-Security-Policy yet. Next.js needs nonces for inline scripts, so it should first be tried in `Content-Security-Policy-Report-Only` mode.
- CI runs lint and build only; there are no automated tests yet.
- No automated dependency vulnerability scanning (Dependabot or `npm audit` in CI would be the next step).
- No separate staging database.
- The payment flow is simulated through a webhook endpoint; no real payment provider is connected.
 
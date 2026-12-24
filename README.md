# Enterprise Reliability Platform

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
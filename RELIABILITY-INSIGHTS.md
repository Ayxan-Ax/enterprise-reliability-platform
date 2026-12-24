# Enterprise Reliability Insights

## Overview

In this project I took my E-commerce platform from the previous deployment project and added a reliability layer. Before, my goal was "the app works". Now the goal is "the app keeps working, and when it does not, I can see why quickly". I chose the E-commerce platform because my code already had that domain: orders, payments, inventory and API calls.

## What I built

1. **Structured logger** with four levels and five E-commerce categories, filtered by environment and with sensitive fields masked.
2. **Performance utility** that measures operations and warns when they are slower than a threshold chosen per category.
3. **Error boundary and global handlers** so a crash shows a recovery screen instead of a white page, and errors outside React rendering are still recorded.
4. **Monitoring tools**: memory monitor, render tracker and a `/monitoring` dashboard with counts and filters.
5. **Resilient HTTP client** with timeout, retry with backoff and token refresh.
6. **Hydration tools**: a deliberate hydration bug, its fix, and a monitor that logs mismatches.

## What I learned

### Logging is a design decision, not `console.log`

A log without a level and a category is just noise. With levels I can show everything in development and only `warn` and `error` in production. With categories I can ask "show me only payment problems". The most important part was masking: logs travel to files and monitoring services, so a card number in a log is a security incident. My `mask` function only checks top-level keys. Nested objects can still leak, and I learned that a safe version would need to walk the whole object.

### Error boundaries have clear limits

A boundary only catches errors thrown while React renders its children. It does not catch errors in `onClick`, in `fetch` or `setTimeout`, or in server components. That is why I also needed `window` listeners for `error` and `unhandledrejection`. Two mechanisms are needed to cover the whole app. I also learned to place boundaries around critical blocks like checkout, not only at the root, so a payment form crash does not take down the whole page.

### "Slow" depends on the business operation

One threshold for everything does not make sense. A 150 ms UI update is a problem, while a 1.5 s payment is normal. Per-category thresholds made the warnings meaningful. These numbers are my own starting estimates and should be tuned with real data.

### Retry can be dangerous

The retry logic looked simple, but the key insight was about `POST`. If an order request reaches the server but the response is lost, a retry creates a duplicate order or a double charge. So retries are on by default only for idempotent methods. For payments, retry would be safe only with an idempotency key. Backoff (300, 600, 1200 ms) also matters, because instant retries can overload a service that is already struggling.

### Hydration errors come from "unstable" values

Server and browser must produce the same first render. Values like the current time, random numbers, `window` or `localStorage` break that. The fix depends on the kind of value:

- A value that changes over time: keep it in `useState` and update it in `useEffect`
- A value that exists only in the browser: read it after `useIsClient()` is true

## Problems I met

- **PowerShell:** `rm -rf` does not work. I had to use `Remove-Item -Recurse -Force`.
- **Cache Components error:** Next.js 16 blocked `new Date()` in a component during prerender. This is an earlier and stricter check than the browser hydration warning, and it shows up in the terminal, not in the browser console.
- **Clock that changed on every render:** my first "fixed" clock called `new Date()` in the render body. It was only correct after I moved the time into state and updated it with `setInterval` inside `useEffect`.
- **Infinite loop risk in HydrationMonitor:** it wraps `console.error`, and the logger also calls `console.error`. I added a `busy` flag to prevent recursion.

## Development vs production

| | Development | Production |
|---|---|---|
| Log levels | all | `warn`, `error` |
| Dashboard | all entries | only warnings and errors in the buffer |
| Error messages | full detail in console | friendly fallback for users, details only in logs |
| Sensitive data | masked | masked |

Masking is on in both environments because development logs are often pasted into chats and tickets.

## Limitations

- Logs are kept in browser memory, so they disappear on reload and server logs are not included
- The memory monitor works only in Chromium browsers, and "5 rises in a row" is a rough heuristic for leaks
- The hydration monitor can miss a mismatch that happens before it mounts
- The dashboard has no access control
- No external service (Sentry, DataDog) was connected, everything is local

## What I would do next

- Send logs to a backend endpoint or a service such as Sentry, with sampling
- Recursive masking for nested objects
- Idempotency keys for order and payment requests
- Admin-only access to `/monitoring`
- Alert rules, for example "more than 5 payment errors in one minute"
# Architecture

```
src/app            Routes. Each page is a thin file that renders a view
src/app/api        Login, Shopee and shipping endpoints
src/views          Page contents
src/components     Animated scenes and shared parts
src/lib            Product data, drawings, dashboard maths, shipping estimates
src/lib/server     Server-only code: settings, session, database, Shopee, RajaOngkir
supabase           Database schema
tests              Unit tests, browser tests and the fake Shopee server
```

## How data moves

1. The daily job or the dashboard button calls `/api/shopee/sync`.
2. `sync.ts` reads Shopee through `shopee.ts` and saves rows through `db.ts`.
3. `/dasbor` checks the session, reads the rows with `ready.ts` and passes them to the view.
4. `dash.ts` does the maths in the browser, so switching periods needs no new request.

Visitors never reach Shopee through the site. Product pages read the saved price and are cached for an hour.

## Security

- Files in `src/lib/server` import `server-only`, so a build fails if browser code uses them.
- The session cookie is signed, HTTP-only and lasts 14 days. The signature includes the password.
- Five wrong passwords block an address for 15 minutes. The count is kept per server process, so a long password is still the main protection.
- Connecting Shopee needs a signed-in owner, a one-time state value and the configured shop ID.
- Every table has row-level security with no public policies.

## Language

Text lives next to where it is used as `{ id, en }` pairs, read with `tx()` from [`i18n.tsx`](../src/lib/i18n.tsx). The dashboard is in Indonesian only.

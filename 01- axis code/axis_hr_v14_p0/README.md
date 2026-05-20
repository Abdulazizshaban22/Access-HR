# Axis HR v14 P0 — Monorepo scaffold with Employee Portal, API Route Handlers (Next.js App Router), Gov stubs (Qiwa/WPS/GOSI), Evidence Pack PDF, and Monitoring.

## Run
```bash
npm i
npm run dev
# http://localhost:3000 → /ar
```

## PDF Export (Evidence)
```bash
npx playwright install
BASE_URL=http://localhost:3000 LOCALE=ar npm run pdf:evidence
```

## ENV
```
RESEND_API_KEY=
CONTACT_TO=you@domain.com
```

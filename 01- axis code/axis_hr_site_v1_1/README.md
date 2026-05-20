# Axis HR — v1.1 Patch (/contact + Pricing Calculator)

## New
- `/[locale]/contact` page: contact form posts to **App Router route handler** `/api/contact` using **Resend** (if `RESEND_API_KEY` is set) or logs to console.
- Pricing **Calculator** component added to landing & `/pricing` (yearly discount, add-ons, sovereign floor).

## Run
```bash
npm i
npm run dev
# http://localhost:3000 → /ar
```

## Configure Email (Resend)
- Set `RESEND_API_KEY` and `CONTACT_TO` in environment (see `.env.example`).  
- Route handler lives at `app/api/contact/route.ts` (App Router) and uses the official Web Request/Response APIs.

## Docs
- Next.js **Route Handlers** (App Router).  
- **Resend** — send emails with Next.js (App Router/Server Actions).  
- `next-intl` middleware-based routing for locales.

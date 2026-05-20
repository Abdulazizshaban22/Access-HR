
# Axis HR v14 — P2 Bundle (Product & Experience)

**Modules delivered**
1) **Onboarding & Offboarding** (wizards + APIs)  
2) **Performance & Goals** (OKRs + 360 reviews)  
3) **HR Marketplace v2** (providers, listings, orders, invoices)  
4) **SQL schemas** for Postgres tables

## How to use (Next.js App Router)
Copy `web_patch` into your Next.js project (keeping the same paths), then run:
```
npm run dev
# Pages:
#  /[locale]/hr/onboarding
#  /[locale]/manager/performance
#  /[locale]/marketplace
# APIs start with /api/*
```

## Database
Apply `db/sql/axis_p2.sql` to your Postgres (requires pgcrypto or `gen_random_uuid()` extension).

## Stripe Connect (optional)
See `server_examples/stripe_connect_stub.ts` for Express endpoints demonstrating:
- Account onboarding links
- Checkout with application fee + transfer to provider

Set `STRIPE_SECRET` to your key to test.

## Notes
- In-memory stores are used for demo. Replace with ORM/DB calls.
- VAT is computed at 15% in order API as KSA example. Adjust for your context.

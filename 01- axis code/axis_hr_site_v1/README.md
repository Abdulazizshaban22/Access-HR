# Axis HR — Landing, Company Profile & Pricing (Next.js 14 + App Router)

## Quickstart
```bash
npm i
npm run dev
# open http://localhost:3000 (auto-redirects to /ar by middleware)
```

- Locales: **ar** (default, RTL) & **en** via `next-intl` (App Router).  
- Styling: Tailwind (Glass theme). Animations: **Motion** (Framer Motion successor).  
- Pages:
  - `/[locale]` — Landing (Hero, Features, Pricing)
  - `/[locale]/company` — Company Profile
  - `/[locale]/pricing` — Plans & Pricing

### Compliance notes
- PDPL obligations: purpose limitation, transparency, data subject rights, cross-border transfer restrictions (see SDAIA PDPL guides).
- Saudi HR integrations: Qiwa (employment contracts), WPS via Mudad, and GOSI for social insurance files.

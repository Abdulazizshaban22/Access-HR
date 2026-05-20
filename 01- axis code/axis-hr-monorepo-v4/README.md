# Axis HR — Monorepo v2 (HR-only)

> بنية عمل احترافية (Workspaces + Turborepo) مع Next.js (App Router) + NestJS + Prisma + Postgres (pgvector)
> تاريخ: 2025-10-18 13:42

## الحزم
- apps/web — واجهة HR (Next.js 14 + Tailwind)
- services/api — API (NestJS 10 + Prisma) مع وحدات HR فعلية
- packages/ui — مكونات React مشتركة
- packages/config — إعدادات TypeScript مشتركة
- infra — Docker Compose + Dockerfiles
- docs — وثائق التشغيل والامتثال
- scripts — سكربتات الترحيل والتشغيل

## تشغيل محلي
```bash
cp .env.example .env
docker compose -f infra/docker-compose.yml up -d
pnpm -C services/api i && pnpm -C services/api prisma:generate && pnpm -C services/api prisma:migrate && pnpm -C services/api start:dev
pnpm -C apps/web i && pnpm -C apps/web dev
```

> راجع docs/GO-LIVE.md و docs/MIGRATION_GUIDE.md


## وحدات مضافة
- Planner (توزيع تلقائي أولي)
- Minutes (قناة إدخال محاضر — Stub)
- AI Service (FastAPI) لمسار ASR/Summarize/Assign (Placeholder)

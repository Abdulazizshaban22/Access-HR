# Axis HR — Unified v2 (Attendance Engine + Insights + Copilot + FinCore + Marketplace)

## Quick start (delta على v1)
1) `cd infra && docker compose up -d db keycloak`
2) `pnpm i`
3) `pnpm -C apps/api prisma:migrate && pnpm -C apps/api seed && pnpm -C apps/api dev`
4) `pnpm -C apps/web dev`

## Endpoints
- POST `/api/attendance/clock-in` { employeeId, lat?, lng?, timestamp? }
- GET  `/api/attendance/policies`
- GET  `/api/insights/kpis?from&to`
- POST `/api/fincore/eosb/calc` { basicWage, years, months?, days?, reason: 'termination'|'resignation' }
- POST `/api/fincore/bonus/compute` { type: 'flat'|'percentage', base, value }
- GET  `/api/marketplace/services` + POST `/api/marketplace/subscribe`
- POST `/api/copilot/ask` { query }

## صفحات الواجهة
- `/insights`, `/attendance`, `/copilot`, `/market`

## ملاحظات
- EOSB: مبني على المادة 84 (نصف شهر/سنة لأول 5 سنوات، شهر/سنة لما بعدها) والمادة 85 (نِسَب الاستقالة).
- insights: absence % هنا proxy مبسّط، الصيغة الرسمية: غيابات غير مخطط ÷ أيام العمل × 100 (تعريفات SHRM).

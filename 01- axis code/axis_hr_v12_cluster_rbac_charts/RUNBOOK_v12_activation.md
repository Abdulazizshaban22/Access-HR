# Axis HR — v12 Activation (Cluster + Real Data + RBAC + Charts)

## 1) نفس الكلاستر (Compose)
ادمج الملف التالي مع compose الإنتاجي لديك:
```
infra/docker-compose.merge.yml
```
ثم:
```
docker compose -f infra/docker-compose.prod.yml -f infra/docker-compose.merge.yml up -d --build ai-payroll
```

اضبط المتغيرات:
```
AI_PAYROLL_HOST=ai-payroll.axis.yourco.com
AXIS_API_BASE=https://api.axis.internal
AXIS_API_TOKEN=***
```

## 2) ECS (اختياري)
استخدم `infra/ecs/ai_payroll_taskdef.json` و `infra/ecs/service.tf` كقالب. ادفع صورة `axis/ai-payroll` إلى ECR، ثم طبّق Terraform.

## 3) تمكين البيانات الحقيقية
اجعل الـAPI الخلفي يوفّر:
```
GET /payroll/actuals?month=YYYY-MM -> { total_payroll: number }
```
ثم فعّل المجمع:
- داخل ai-payroll استخدم `ingestors/axis_api.py` لمناداة الـAPI أعلاه وإدراج القيم في DuckDB (payroll_ts).

## 4) RBAC مع Keycloak
- تأكد من عمل NextAuth مع موفّر Keycloak (كما في v11).
- الـProxy routes تحت: `apps/web-admin/app/api/smart-payroll/[...path]/route.ts` تتحقق من أدوار: `admin` أو `finance_analyst` قبل تمرير الطلب إلى خدمة `ai-payroll`.
- اضبط: `AI_PAYROLL_INTERNAL_URL=http://ai-payroll:8001` في بيئة الويب.

## 5) الواجهة — رسوم تفاعلية
- صفحة `/smart-payroll` تعرض:
  - خط التنبؤ + حزام ثقة (Upper/Lower) عبر Chart.js
  - أعمدة أعلى الحالات شذوذًا
- تتصل عبر `/api/smart-payroll/*` (محمي بالأدوار).

## 6) اختبار سريع
1) أدخل بيانات فعلية أو استورد عينة.
2) نادِ:
```
POST /api/smart-payroll/forecast/train  { "algo":"sarimax" }
POST /api/smart-payroll/forecast/predict { "horizon": 12 }
POST /api/smart-payroll/anomaly/detect   { "top_k": 20 }
```
3) افتح `/smart-payroll` وتحقق من الرسوم.

## 7) ملاحظات إنتاجية
- DuckDB مناسب كبداية؛ إن رغبت باستبداله بPostgres Feature Store، غيّر التخزين داخل `feature_store.py` أو أضف طبقة ORM.
- اربط Grafana بلوحة `infra/grafana/dashboards/smart_payroll_overview.json` إذا لديك Datasource جاهز.

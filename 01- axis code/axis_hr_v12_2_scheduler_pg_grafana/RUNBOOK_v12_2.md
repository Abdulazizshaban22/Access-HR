# Axis HR — v12.2 (Scheduler + Postgres + Live Grafana)

## 1) Postgres Feature Store
- اضبط متغيّر البيئة:
```
DATABASE_URL=postgresql+psycopg://axis:axis@postgres:5432/axis
```
- الخدمة ستنشئ الجداول تلقائيًا (`payroll_ts`, `payroll_features`) عند بدء التشغيل.

## 2) جدولة السحب (APScheduler)
- تعمل يوميًا 02:10 بالتوقيت `SCHED_TZ` (افتراضي: Asia/Riyadh) لسحب الشهر الماضي والحالي من Axis API.
- بيئات مطلوبة:
```
AXIS_API_BASE=https://api.axis.internal
AXIS_API_TOKEN=***
SCHED_TZ=Asia/Riyadh
```

## 3) Prometheus + Grafana
```
docker compose -f infra/docker-compose.monitoring.yml up -d
```
- Prometheus سيكشط `/metrics` من ai-payroll وفق `monitoring/prometheus/prometheus.yml`.
- Grafana يProvision تلقائيًا الـDatasource + Dashboard (admin/admin).

## 4) بديل الإنتاج: EventBridge Scheduler
- استخدم `infra/ecs/scheduled_task.tf` لتشغيل مهمة ECS وفق cron شهري. يفضّل UTC في الإنتاج.

## 5) Smoke Test
- `/health`
- تدريب/تنبؤ: `/forecast/train` → `/forecast/predict`
- كشف الشذوذ: `/anomaly/train` → `/anomaly/detect`
- راقب المترِكات: `axis_ai_request_seconds_*`, `axis_payroll_anomalies_total`, `axis_payroll_forecast_runs_total` في Grafana.

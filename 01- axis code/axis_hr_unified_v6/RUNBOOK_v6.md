
# Axis HR — v6

## الجديد
1) **Zero‑downtime** عبر Traefik Weighted Services (blue/green) بملف ديناميكي: `infra/traefik/dynamic/bluegreen.yaml` + سكربت `scripts/blue_green_deploy.sh` (دعم ramp).
2) **مراقبة جاهزة**: Prometheus + Grafana + cAdvisor + جسر `hr-metrics-bridge` لتحويل KPIs إلى /metrics.
3) **WPS templating**: محرّك قوالب مرن (YAML) لتكييف تنسيقات البنوك فور استلام دليلهم، بجانب القوالب المدمجة.

## التشغيل
- نشر الإنتاج (كما في v5) ثم:
```bash
# تشغيل المراقبة
docker compose -f infra/docker-compose.prod.yml -f infra/docker-compose.monitoring.yml up -d prometheus grafana cadvisor hr-metrics-bridge

# نشر blue/green (مثال التحويل إلى الأخضر مع ramp)
./scripts/blue_green_deploy.sh green --ramp
```
- Grafana: http://localhost:3002 (admin / admin) — ستجد لوحة "Axis HR — Ops + HR KPIs".
- Prometheus: http://localhost:9090

## تخصيص قالب بنك
- أرسل ملف YAML مشابهًا لـ `apps/api/src/modules/wps/bank-presets/alinma.sample.yml` أو أدرج النص في الطلب:
```jsonc
POST /api/wps/generate
{ "configText": "<yaml here>", "employees": [...] }
```

## ملاحظات
- تأكد من ضبط Traefik File Provider (مفعل) ومجلد `infra/traefik/dynamic/` مركّب إلى الحاوية.
- لضمان التحويل السلس، يمكنك تفعيل healthchecks على خدمات web/api (اختياري).

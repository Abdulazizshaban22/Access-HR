
# Axis HR + Axis AI — v8

## الجديد
1) **SHAP Explainability** لنموذج الانسحاب (Attrition) — TreeExplainer على XGBoost مع `POST /explain/attrition`.
2) **Feature Store خفيف (DuckDB)** — `POST /features/upsert` و `GET /features/get?employee_id=` لتخزين/قراءة ميزات آنية.
3) **Attrition ML (XGBoost)** — تدريب (`/train/attrition`) وتنبؤ (`/predict/attrition`) مع إنذارات Slack/Email عند تجاوز العتبة.
4) **تكامل Slack/Email** — Webhook أو `chat.postMessage`، وSMTP TLS للبريد.

## إعداد البيئة
- `docker-compose.prod.yml` يحتوي على متغيرات Axis AI + Volume `ai_data` لتخزين النماذج وDuckDB.
- اضبط:
```
SLACK_WEBHOOK_URL=
SLACK_BOT_TOKEN=
SLACK_CHANNEL=#alerts
SMTP_HOST= SMTP_PORT=587 SMTP_USER= SMTP_PASS= EMAIL_FROM= EMAIL_TO=
ATTRITION_ALERT_THRESHOLD=0.7
```

## أمثلة
- تدريب:
```bash
curl -X POST https://$AI_HOST/train/attrition -H 'Content-Type: application/json' -d '{
  "X":[{"engagement":0.7,"burnout":0.2,"tenure_months":18,"avg_lateness":3,"overtime_hours":1.5,"n_absences_30d":0,"salary":9000,"department_id":3}],
  "y":[0]
}'
```
- تنبؤ + إنذار:
```bash
curl -X POST https://$AI_HOST/predict/attrition -H 'Content-Type: application/json' -d '{
  "X":[{"engagement":0.35,"burnout":0.8,"tenure_months":4,"avg_lateness":25,"overtime_hours":12,"n_absences_30d":3,"salary":6000,"department_id":2}]
}'
```
- تفسير:
```bash
curl -X POST https://$AI_HOST/explain/attrition -H 'Content-Type: application/json' -d '{
  "X":[{"engagement":0.35,"burnout":0.8,"tenure_months":4,"avg_lateness":25,"overtime_hours":12,"n_absences_30d":3,"salary":6000,"department_id":2}]
}'
```

## ملاحظات تقنية
- **SHAP TreeExplainer** سريع ودقيق لنماذج الأشجار.
- **DuckDB** قاعدة داخلية خفيفة (in-process) مثالية للـfeature store المحلي.
- **Feast** مضافة تجريبيًا (Local Registry) ويمكن تفعيلها لاحقًا.
- **Slack**: Webhook بسيط، أو توكن Bot مع `chat.postMessage`.

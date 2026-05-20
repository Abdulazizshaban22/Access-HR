# Axis HR — v12.2 Alerting Pack

## Prometheus + Alertmanager
1) حمّل القواعد:
   - `monitoring/prometheus/alerts/axis_rules.yml`
2) فعّل Alertmanager وأشّر له من Prometheus:
   - `monitoring/prometheus/prometheus.yml` (قسم alerting)
   - `monitoring/alertmanager/alertmanager.yml` (استبدل Webhook Slack/SMTP)
3) شغّل المكدس:
```bash
docker compose -f infra/docker-compose.monitoring.yml up -d
```
زر Prometheus: :9090 — زر Alertmanager: :9093 — Grafana: :3000 (admin/admin)

## Grafana Alerts (اختياري بجانب Alertmanager)
- تم تضمين `monitoring/grafana/provisioning/alerting/rules.yaml`
- يتطلب Datasource uid=prometheus (مهيأ تلقائيًا)

## عتبات افتراضية
- HighLatencyP95: p95 > 1.5s لمدّة 5 دقائق
- AnomalyRateSpike: rate(anomalies[5m]) > 0.5

## AWS EventBridge → SNS → Slack/Email
- استخدم `infra/alerts/eventbridge_sns.tf` لإنشاء:
  - SNS topic + اشتراك Email
  - تكوين AWS Chatbot لقناة Slack
  - قواعد EventBridge:
    - فشل مهمة ECS (ai-payroll)
    - فشل جدولة EventBridge Scheduler

**ملاحظة:** Prometheus alerts تُرسل مباشرةً لـSlack/Email عبر Alertmanager؛ EventBridge يُغطي إشعارات البنية (ECS/Scheduler).

## اختبار سريع
- افتح Grafana وتحقق من الرسوم؛ حرّك الحمل لتجاوز p95>1.5s أو أرسل `inc_anomalies()` صناعيًا لتفعيل القاعدة.
- أوقف حاوية ai-payroll لترى إشعار ECS في Slack/Email عبر EventBridge→SNS (بعد تطبيق Terraform).

# Axis HR — Qiwa Contracts + WPS KPIs (v13)

## تشغيل محلي
```
cd apps/qiwa-bridge-api
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8005
```
Endpoints:
- POST `/qiwa/contracts` — إنشاء عقد (مرجع Qiwa مبدئي QW-... ، حالة pending_submission)
- PUT `/qiwa/contracts/{id}/renew` — تجديد العقد (renew_pending)
- GET `/qiwa/contracts/{id}` — استعلام حالة
- GET `/qiwa/contracts` — قائمة العقود
- GET `/wps/compliance?month=YYYY-MM` — نسبة الالتزام WPS (Gauge Prometheus: `wps_compliance_rate`)

## قواعد
- هذا الجسر **تنسيقي**: الربط الرسمي مع Qiwa يتطلب قناة شركاء وتوثيقًا رسميًا.
- مؤشّر WPS يُحتسب عادة من ملفات الأجور البنكية (WPS) وتقارير منصة **مُدد**.
- الخدمة تُعرّض `/metrics` تلقائيًا (Prometheus Instrumentator).

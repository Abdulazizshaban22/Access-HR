# Axis HR — v12 Smart Payroll AI

## ماذا يشمل الإصدار؟
- **Forecast**: SARIMAX أو Prophet لتوقع إجمالي الرواتب شهريًا (mean + فترات ثقة).
- **Anomaly**: IsolationForest على ميزات الرواتب (gross/net/OT/absence) مع SHAP لتفسير.
- **Feature Store**: DuckDB لتخزين السلاسل والميزات.
- **واجهة ويب**: صفحة /smart-payroll لتشغيل التدريب والكشف.
- **مقاييس مراقبة**: لوحة Grafana (عينة JSON).

## تشغيل خدمة الذكاء (محليًا)
```bash
cd apps/ai-payroll
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python load_sample.py
uvicorn main:app --host 0.0.0.0 --port 8001
```

## استخدام الـAPI
- صحة: `GET /health`
- إدخال بيانات TS: `POST /ts/upsert` → [{ds, total_payroll}]
- تدريب توقع: `POST /forecast/train`  body: `{algo:'sarimax'| 'prophet', order?, seasonal_order?}`
- توقع: `POST /forecast/predict` body: `{horizon: 6}`
- إدخال ميزات: `POST /features/upsert` → [{employee_id, month, gross, net, overtime_hours, absence_hours}]
- تدريب شذوذ: `POST /anomaly/train` body: `{contamination:0.03}`
- كشف شذوذ: `POST /anomaly/detect` body: `{top_k:20}`
- تفسير حالة: `POST /anomaly/explain` body: `{index:0}`

## Docker Compose
```bash
docker compose -f infra/docker-compose.smart.yml up -d --build
```

## ربط الويب
اضبط:
```
NEXT_PUBLIC_AI_PAYROLL=http://localhost:8001
```
ثم افتح صفحة: `/smart-payroll` في واجهة Axis Web.

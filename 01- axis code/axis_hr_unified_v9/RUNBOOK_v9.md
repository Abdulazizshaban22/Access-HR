
# Axis HR + Axis AI — v9 (Gap-Closure)

## الجديد
- Payroll Engine (حساب صافي/إجمالي + غياب/ساعات إضافية) — `POST /api/payroll/compute`
- Leave Manager (سياسات/احتساب أيام) — `POST /api/leave/accrual`, `POST /api/leave/days`
- Expenses (نماذج + تصدير CSV) — `POST /api/expenses/export/csv`
- Government Connectors (Qiwa/GOSI/Muqeem stubs) + **WPS Export** — `POST /api/gov/wps/export`
- ERP Adapters (QuickBooks/Xero/Zoho/SAP) — stubs صحية الآن، جاهزة للـOAuth والتوسعة
- Talent (ATS + 360 + LMS-lite) — `POST /api/talent/rank`, `POST /api/talent/avg360`
- Web PWA + Offline + SW
- Compliance (PDPL/ISO27001/SOC2) + Audit-as-Code
- Grafana Dashboards (Payroll/Leave)
- Zero-downtime script: `scripts/deploy-bluegreen.sh`

## تجربة سريعة (WPS)
```bash
curl -X POST https://$API_HOST/api/gov/wps/export -H 'Content-Type: application/json' -d '{
  "rows":[{"employee_id":"E-100","iqama_id":"2012345678","iban":"SA4420000001234567891234","period":"2025-10","net":9000.50}]
}'
```

## هام
- رفع ملف الـWPS يتم عبر خدمة HRSD الرسمية (مُدد) وفق صيغة محددة وملف مختوم إلكترونيًا — هذه المولّدة CSV للاختبار وت mapping أولي، غايتها مواءمة الحقول قبل الختم/الرفع.
- تكامل Qiwa/GOSI/Muqeem يتطلب اشتراكًا وصلاحيات رسمية؛ وفّرنا موصلات stubs ووحدات تحويل/تبادل بيانات (CSV/JSON) إلى حين تفعيل مفاتيح الإنتاج.

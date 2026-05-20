# Axis HR — v12.5 HR Marketplace (Providers + Quotes + RBAC Proxy)

## تشغيل محلي
### خدمة الـAPI
```
cd apps/marketplace-api
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8002
```
### ربط الواجهة
- اضبط: `MARKETPLACE_INTERNAL_URL=http://marketplace-api:8002`
- افتح `/marketplace` من واجهة الويب.

## أدوار الوصول
- استعراض المزودين: عام
- طلب عرض سعر / إرسال أوامر: يتطلب دور `admin` أو `hr_manager` (JWT يحتوي `realm_access.roles`)

## الموصلات (قابلة للاستبدال لاحقًا بمكالمات حقيقية)
- **Doroob (HRDF)**: `courses/enrollments` (استعلام دورات، إنشاء طلب تدريب).
- **Bupa Arabia / Tawuniya**: `group_health_quote` (حساب أولي لاعتماد التسعير المبدئي).

## ملاحظات
- استبدل التخزين بـPostgres لاحقًا، وضع الاعتمادات الحقيقية لمزوّديك داخل Secrets Manager.

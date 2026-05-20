
# Axis HR — Unified v4

## الجديد
1) **SSO MinIO عبر Keycloak (OIDC)** — مفعّل في `docker-compose.yml` عبر متغيرات `MINIO_IDENTITY_OPENID_*`.
   - بعد إنشاء عميل OIDC في Keycloak باسم `minio` (نوع: Confidential) ووضع السر، استبدل `MINIO_IDENTITY_OPENID_CLIENT_SECRET` في الـcompose ثم أعد التشغيل.
2) **تقويم عطلات KSA تلقائي** — مستورد ICS:
   - صفحة `/holidays` → أدخل رابط iCal (ICS) وسيتم إدخاله إلى جدول `Holiday`.
3) **テンプレيتات WPS** — اختر بنكك:
   - `template`: `generic_wps_tab` (مواصفة HRSD)، `snb_tab` (نفس البنية مع تسمية ملف)، `alrajhi_csv` (CSV مبسّط للبوابة).
   - Endpoint: `POST /api/wps/generate` مع الحقل `template`.

## مفاتيح/إعدادات
- Keycloak → Realm `axis` → Client `minio` (Confidential) Redirect URI: `http://localhost:9001/oauth_callback` و Enable Service Accounts إذا أردت السياسات.
- MinIO ENV (موجودة في compose):
  - `MINIO_IDENTITY_OPENID_CONFIG_URL=http://keycloak:8080/realms/axis/.well-known/openid-configuration`
  - `MINIO_IDENTITY_OPENID_CLIENT_ID=minio`
  - `MINIO_IDENTITY_OPENID_CLIENT_SECRET=...`
  - `MINIO_IDENTITY_OPENID_SCOPES=openid,profile,email`
  - `MINIO_IDENTITY_OPENID_REDIRECT_URI=http://localhost:9001/oauth_callback`

## مثال ICS
- استخدم أي رابط iCal عام لعطلات السعودية (يمكن وضعه من لوحة `/holidays`).

## أمثلة سريعة
- **WPS (Al Rajhi CSV)**:
```bash
curl -X POST http://localhost:3001/api/wps/generate -H 'Content-Type: application/json' -d '{
  "destId":"RJHI","estbId":"1234567890","bankAccount":"SA00...",
  "valueDate":"20250125","fileRef":"JAN2025","molEstbId":"01-1234567",
  "employees":[{"name":"A","ibanOrPrn":"SA...","basic":8000,"housing":2000,"otherEarnings":500,"deductions":250,"molId":"123"}],
  "template":"alrajhi_csv"
}'
```

## ملاحظات
- قد تختلف «التنسيقات الدقيقة» من بنك لآخر (الفاصل/اسم الحقول/الترويسة). استخدم `generic_wps_tab` حسب مواصفة HRSD، ثم خصّص عبر `templates.ts` إذا أرسل بنكك قالبًا مختلفًا.

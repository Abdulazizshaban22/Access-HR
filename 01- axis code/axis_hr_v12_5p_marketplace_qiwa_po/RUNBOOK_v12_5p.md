# Axis HR — v12.5p Marketplace Pro (Providers + Qiwa + PO/Invoice + Bundle Configurator)

## تشغيل
```
cd apps/marketplace-pro
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8004
```
- `MARKETPLACE_PRO_INTERNAL_URL=http://marketplace-pro:8004`
- صفحات الواجهة: 
  - `/marketplace/bundle` (حساب تجميعي بالخصم)
- API:
  - POST `/quote` — مفتاح: provider/service (bupa/tawuniya/doroob)
  - POST `/bundle/quote` — قائمة بنود + خصم نسبي
  - POST `/po/pdf` و `/invoice/pdf` — ترجع PDF Base64
  - POST `/qiwa/contract/create` و GET `/qiwa/contract/verify?ref=...`

## الموصلات
- Bupa & Tawuniya: تتطلب اتفاقية شراكة/مفاتيح — تم إعداد هيكل موحّد؛ فعّل `BUPA_API_*`/`TAWUNIYA_API_*` لاحقًا.
- Doroob/HRDF: التسلسل المؤسسي للوصول إلى كتالوج/تسجيل الموظفين — Stub جاهز.

## ملاحظات Qiwa
- APIs غير عامة؛ ربط الإنتاج يتم عبر قناة الشركاء. هذا الجسر ينسّق خطوات Axis ويُحفظ مرجع Qiwa محليًا إلى حين الدفع رسميًا.

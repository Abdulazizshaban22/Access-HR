
# Axis Oasis Theme (v1)
لوحة ألوان مريحة نفسيًا (أزرق-أخضر)، متوافقة مع WCAG 2.2، بصيغة OKLCH مع دعم Light/Dark وRTL.

## الدمج السريع
1) انسخ `packages/design-tokens/tokens.css` إلى مشروعك واستورده في `app/globals.css`.
2) أضف تعريفات الألوان في `tailwind.config.js` (الملف `docs/tailwind.config.patch.js`).
3) ضع `<ThemeToggle />` في Navbar.
4) تأكد من أن الصفحة الجذرية تحمل `dir="rtl"` للواجهة العربية.

## القياس
- استعمل أداة فحص التباين (WCAG AA/AAA) وتوصية APCA لاحقًا.
- اجعل الخلفيات Off-White وتجنّب الأحمر كخلفية.

## المخططات البيانية
- استخدم لوحات ColorBrewer الآمنة لعمى الألوان (ملف charts/palette.json).

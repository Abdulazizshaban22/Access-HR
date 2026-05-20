
# Axis HR — Unified v3 (Shifts + Official Absence + MinIO Files + LLM Copilot + WPS)

## What’s new
- **Shifts/Absence**: تعريف ورديات وتعيينها واحتساب الغياب الرسمي بناءً على أيام العمل المجدولة (يستثني العطلات).
- **MinIO Files**: مخزن ملفات الموظف خاص (S3/MinIO) + روابط موقّتة (Presigned) للرفع/التنزيل.
- **LLM Copilot**: تكامل OpenAI (أو Azure عبر baseURL) — فعِّل بمفتاحك.
- **WPS**: مُولِّد ملف الأجور وفق مواصفة WPS (سطر رأس + مجموعة محتوى لكل موظف، مفصول بـ TAB، مع علامة نهاية «-»).

## Quick start
```bash
cd infra && docker compose up -d db keycloak minio
# نافذة جديدة
pnpm -C apps/api prisma:migrate
pnpm -C apps/api seed
cp apps/api/.env.example apps/api/.env   # املأ المفاتيح إذا لزم
pnpm -C apps/api dev
pnpm -C apps/web dev
```

## Endpoints (الجديد)
- **Shifts**
  - `POST /api/shifts` { name, startTime, endTime, daysOfWeek: ['SUN','MON','TUE','WED','THU'], timezone? }
  - `POST /api/shifts/assign` { employeeId, shiftId, validFrom?, validTo? }
  - `GET  /api/shifts/absences?from&to` → { totals(absenceRate), employees[...] }
- **Files (MinIO)**
  - `POST /api/files/presign` { employeeId, key, mode: 'put'|'get', contentType?, sizeBytes? } → { url }
- **Copilot (LLM)**
  - يستخدم OPENAI_* إن توفرت. وإلا يعود للوضع القواعدي.
- **WPS**
  - `POST /api/wps/generate`
    ```json
    {
      "destId":"SNB","estbId":"1234567890","bankAccount":"SA..",
      "valueDate":"20250125","fileRef":"JAN2025","molEstbId":"01-1234567",
      "employees":[{"name":"Emp A","ibanOrPrn":"SA...","basic":8000,"housing":2000,"otherEarnings":500,"deductions":250,"molId":"1234567890"}]
    }
    ```
    يعيد {fileName, mime, content} (TXT مفصول بـTAB).

## Notes
- **غياب رسمي**: المعدّل = (أيام الغياب غير المخطط ÷ أيام العمل المجدولة) × 100. (تعريفات وأدوات SHRM). 
- **WPS**: اعتمدنا ترتيب الحقول كما بالمواصفة (Header ثم Content). ملف الإخراج TXT/CSV بـ TAB. إجمالي [32A-AMT] يساوي مجموع [32B-AMT] للمعاملات.
- **MinIO Presigned**: الروابط الموقّتة تنتهي صلاحيتها افتراضيًا خلال ساعة. إذا كنت خلف Proxy/Domain خارجي استخدم `MINIO_PUBLIC_URL` لإعادة كتابة المضيف.


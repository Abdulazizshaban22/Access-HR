# Axis HR — v13 Copilot Pro (Chat + Voice)

## تشغيل محلي
### خدمة الذكاء (Copilot)
```
cd apps/ai-copilot
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8003
```
- اضبط `OPENAI_API_KEY` لاستخدام نماذج المحادثة/الكتابة (اختياري؛ الكود يعمل بأسلوب قواعد بسيط إذا لم يتوفر المفتاح).

### ربط الواجهة
- `COPILOT_INTERNAL_URL=http://ai-copilot:8003`
- افتح `/copilot` من واجهة الويب.

## أدوات جاهزة (Tools)
- `create_leave` — إنشاء طلب إجازة
- `attendance_summary` — ملخص حضور
- `generate_payroll_report` — تقرير رواتب ذكي

يمكنك ربطها ببوابة Axis الحقيقية بدل stubs داخل `apps/ai-copilot/tools/actions.py`.

## STT (الصوت إلى نص)
- نُقطة `/speech/stt` جاهزة لتوصيل موفر STT (Whisper أو بديل). ترسل صوت `webm` وتسترجع نصًا.

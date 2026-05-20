# Axis HR — v13.1 Copilot Pro (Whisper STT + LLM Orchestration)

## البيئة
- OPENAI_API_KEY=sk-...
- اختياري:
  - STT_MODEL=gpt-4o-transcribe | gpt-4o-mini-transcribe | whisper-1
  - ORCH_MODEL=gpt-4o-mini

## تشغيل
```
cd apps/ai-copilot
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8003
```
- `/speech/stt` يقبل `audio/webm` ويُرجع نصًا باستخدام OpenAI Audio API.
- `/chat` يمر عبر مُنسِّق (LLM) يختار الأداة وينفّذها.

## ربط الواجهة
- `COPILOT_INTERNAL_URL=http://ai-copilot:8003`
- صفحة `/copilot` الحالية تعمل كما هي.


# Axis HR + Axis AI — v7

## الجديد
- **Axis AI** (FastAPI):
  - `/insights/compute` → يحسب Engagement/Burnout/Attrition.
  - `/forecast/payroll` → SARIMAX لتنبؤ تكاليف الرواتب + MAPE اختباري.
  - `/rag` → pgvector (HNSW + cosine) + OpenAI Embeddings (text-embedding-3-large).
  - `/metrics` → مؤشرات Prometheus.
  - APScheduler لمهام مجدولة.
- **API Integration**: وحدة AiModule (NestJS) لطلب التحليلات/التوقعات.
- **Traefik**: خدمة `ai` على نطاق `AI_HOST` (TLS).

## التشغيل السريع
```bash
cd infra
export WEB_HOST=hr.example.com API_HOST=api.hr.example.com MINIO_CONSOLE_HOST=files.hr.example.com AI_HOST=ai.hr.example.com LETSENCRYPT_EMAIL=you@example.com
export DATABASE_URL="postgresql://axis:axis@db:5432/axis?schema=public"
export OPENAI_API_KEY=sk-...
docker compose -f docker-compose.prod.yml up -d --build reverse-proxy db keycloak minio api-blue web-blue ai
```
**RAG (مرة أولى):**
```bash
curl -X POST https://$AI_HOST/rag/ensure
curl -X POST https://$AI_HOST/rag/upsert -H 'Content-Type: application/json' -d '{"docs":[{"doc_id":"policy-001","content":"سياسة العمل عن بُعد..."}]}'
curl -X POST https://$AI_HOST/rag/ask -H 'Content-Type: application/json' -d '{"query":"ما سياسة العمل عن بعد؟"}'
```

## مراجع
- FastAPI (APIs Python عالية الأداء).
- pgvector (بحث متجهي داخل Postgres — cosine/HNSW).
- OpenAI Embeddings (text-embedding-3-large).
- SARIMAX (statsmodels).
- Prometheus client (Python).
- APScheduler (مجدول خفيف).
- Traefik (Weighted/Dynamic).

## أمان
- مفاتيح OpenAI في أسرار البيئة.
- قيود وصول على جدول `ai_documents` + تسجيل وصول PDPL.
- راجع NIST AI RMF/ISO 42001 لحوكمة النماذج.

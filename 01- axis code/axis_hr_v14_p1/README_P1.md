# Axis HR v14 — P1 Bundle

This bundle adds **AI Intelligence Layer**:

- Attrition ML (XGBoost fallback to GradientBoosting) + SHAP explainability
- Feature Store (Postgres preferred, DuckDB fallback)
- Graph HR metrics (NetworkX) endpoints
- RAG Search with embeddings (Sentence Transformers; optional OpenAI embeddings) stored in Postgres + pgvector
- Prometheus metrics at `/metrics`

## Run AI Core

```bash
cd apps/ai
docker build -t axis-ai-core .
docker run --rm -p 8009:8000 -e DATABASE_URL=postgresql+psycopg2://USER:PASS@HOST:PORT/DB axis-ai-core
# or use docker-compose.override.yml at repo root: docker compose -f docker-compose.yml -f docker-compose.override.yml up -d
```

## Next.js proxy

Copy `web_patch/app/api/ai/[...path]/route.ts` into your Next.js App Router project to proxy `/api/ai/*` → `AI_CORE_URL`.

Set:
```
AI_CORE_URL=http://localhost:8009
```

Optional UI demo page at `/[locale]/manager/attrition` included in `web_patch`.

## Feature sync job

```bash
python jobs/sync_features.py
```

## RAG
Requires Postgres with `pgvector` extension:
- Create extension automatically on first ingest.
- Set env: `EMBED_BACKEND=sentence` and `SENTENCE_MODEL=all-MiniLM-L6-v2` (dim 384), or use `EMBED_BACKEND=openai` with `OPENAI_API_KEY` and `OPENAI_EMBED_MODEL`.

Ingest:
```bash
curl -X POST http://localhost:8009/ai/rag/ingest -H "Content-Type: application/json" -d '[{"doc_id":"pdpl1","text":"..."}]'
```

Search:
```bash
curl -X POST http://localhost:8009/ai/rag/search -H "Content-Type: application/json" -d '{"q":"ما هي مهلة رفع ملف الأجور؟","top_k":5}'
```

## Prometheus
Scrape `ai-core` at `/metrics`.

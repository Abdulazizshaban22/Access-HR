from typing import List, Dict
import psycopg2
from openai import OpenAI

DDL = """
CREATE TABLE IF NOT EXISTS ai_documents (
  id SERIAL PRIMARY KEY,
  doc_id TEXT UNIQUE,
  content TEXT NOT NULL,
  embedding VECTOR(3072)
);
CREATE INDEX IF NOT EXISTS ai_documents_embedding_idx ON ai_documents USING hnsw (embedding vector_cosine_ops);
"""

UPSERT_SQL = """
INSERT INTO ai_documents (doc_id, content, embedding) VALUES (%s,%s,%s)
ON CONFLICT (doc_id) DO UPDATE SET content=EXCLUDED.content, embedding=EXCLUDED.embedding;
"""

def ensure_tables(conn):
    with conn.cursor() as cur:
        cur.execute(DDL)

def embed_chunks(client, texts: List[str], model: str):
    res = client.embeddings.create(model=model, input=texts)
    return [item.embedding for item in res.data]

def upsert_docs(conn, docs: List[Dict[str,str]]):
    from .config import Config
    client = OpenAI(api_key=Config.OPENAI_API_KEY) if Config.OPENAI_API_KEY else None
    if not client:
        raise RuntimeError("OPENAI_API_KEY missing")
    chunks = [d["content"] for d in docs]
    embs = embed_chunks(client, chunks, Config.OPENAI_EMBED_MODEL)
    with conn.cursor() as cur:
        for d, e in zip(docs, embs):
            cur.execute(UPSERT_SQL, (d["doc_id"], d["content"], e))

def search(conn, query: str, topk: int = 5):
    from .config import Config
    client = OpenAI(api_key=Config.OPENAI_API_KEY) if Config.OPENAI_API_KEY else None
    if not client:
        raise RuntimeError("OPENAI_API_KEY missing")
    q_emb = embed_chunks(client, [query], Config.OPENAI_EMBED_MODEL)[0]
    with conn.cursor() as cur:
        cur.execute("SELECT doc_id, content, 1 - (embedding <=> %s) AS score FROM ai_documents ORDER BY embedding <=> %s LIMIT %s", (q_emb, q_emb, topk))
        rows = cur.fetchall()
    return [{"doc_id": r[0], "content": r[1], "score": float(r[2])} for r in rows]

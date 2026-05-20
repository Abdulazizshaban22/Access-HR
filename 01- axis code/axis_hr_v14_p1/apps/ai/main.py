import os
import io
import json
import time
import base64
import numpy as np
import pandas as pd
from typing import List, Optional, Dict, Any

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from prometheus_client import CollectorRegistry, Counter, Histogram, generate_latest, CONTENT_TYPE_LATEST

from fastapi.responses import PlainTextResponse

# ML imports (with graceful fallback for xgboost/shap if not present at runtime)
USING_XGB = True
try:
    import xgboost as xgb
except Exception:
    USING_XGB = False
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score

try:
    import shap
except Exception:
    shap = None

# Feature store helper
from sqlalchemy import create_engine, text

app = FastAPI(title="Axis HR — AI Core (P1)")

# Prometheus metrics
REG = CollectorRegistry()
REQS = Counter('axis_ai_requests_total', 'AI requests', registry=REG, labelnames=['endpoint','method'])
LAT = Histogram('axis_ai_latency_seconds', 'AI latency', registry=REG, labelnames=['endpoint'])

MODEL_PATH = os.getenv("ATTRITION_MODEL_PATH", "/data/models/attrition_model.json")
os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)

class TrainPayload(BaseModel):
    records: List[Dict[str, Any]] = Field(default_factory=list)
    target: str = "left"
    exclude: List[str] = Field(default_factory=lambda: ["employee_id"])

class PredictPayload(BaseModel):
    records: List[Dict[str, Any]] = Field(default_factory=list)

class GraphPayload(BaseModel):
    edges: List[List[str]] = Field(default_factory=list)  # [[manager, employee], ...]

class RAGDoc(BaseModel):
    doc_id: str
    text: str

class RAGQuery(BaseModel):
    q: str
    top_k: int = 5

def make_df(records: List[Dict[str,Any]]) -> pd.DataFrame:
    if not records:
        return pd.DataFrame()
    df = pd.DataFrame.from_records(records)
    # simple type handling
    for c in df.columns:
        if df[c].dtype == 'O':
            try:
                df[c] = pd.to_numeric(df[c])
            except Exception:
                df[c] = df[c].astype(str)
    return df

def save_model(meta: Dict[str,Any], model_obj: Any):
    payload = {"meta": meta}
    if USING_XGB and isinstance(model_obj, xgb.XGBClassifier):
        payload["xgb_json"] = model_obj.save_raw("json").decode("utf-8")
    else:
        # sklearn fallback via joblib-agnostic minimal pickle using base64
        import pickle
        payload["sk_pickle_b64"] = base64.b64encode(pickle.dumps(model_obj)).decode("utf-8")
    with open(MODEL_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f)

def load_model():
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError("model not trained")
    with open(MODEL_PATH, "r", encoding="utf-8") as f:
        payload = json.load(f)
    if "xgb_json" in payload and USING_XGB:
        model = xgb.XGBClassifier()
        model.load_model(bytearray(payload["xgb_json"], 'utf-8'))
        return payload.get("meta", {}), model
    else:
        import pickle
        model = pickle.loads(base64.b64decode(payload["sk_pickle_b64"]))
        return payload.get("meta", {}), model

@app.get("/health")
def health():
    return {"ok": True, "using_xgboost": USING_XGB}

@app.get("/metrics")
def metrics():
    return PlainTextResponse(generate_latest(REG), media_type=CONTENT_TYPE_LATEST)

@app.post("/ai/attrition/train")
def train(payload: TrainPayload):
    start = time.time()
    REQS.labels(endpoint="/ai/attrition/train", method="POST").inc()
    df = make_df(payload.records)
    if df.empty or payload.target not in df.columns:
        raise HTTPException(400, "No data or target missing")
    y = df[payload.target].astype(int)
    X = df.drop(columns=[payload.target] + [c for c in payload.exclude if c in df.columns])
    # very simple numeric encoding
    for c in X.columns:
        if X[c].dtype == "O":
            X[c] = X[c].astype("category").cat.codes
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
    if USING_XGB:
        model = xgb.XGBClassifier(
            n_estimators=200, max_depth=4, learning_rate=0.08, subsample=0.9, colsample_bytree=0.9,
            eval_metric="logloss", random_state=42
        )
        model.fit(X_train, y_train)
    else:
        model = GradientBoostingClassifier(random_state=42)
        model.fit(X_train, y_train)
    meta = {"features": list(X.columns), "target": payload.target}
    save_model(meta, model)
    # AUC
    try:
        proba = model.predict_proba(X_test)[:,1]
        auc = float(roc_auc_score(y_test, proba))
    except Exception:
        auc = None
    LAT.labels(endpoint="/ai/attrition/train").observe(max(0.0, time.time()-start))
    return {"ok": True, "auc": auc, "features": meta["features"], "using_xgboost": USING_XGB}

@app.post("/ai/attrition/predict")
def predict(payload: PredictPayload):
    start = time.time()
    REQS.labels(endpoint="/ai/attrition/predict", method="POST").inc()
    meta, model = load_model()
    X = make_df(payload.records)
    # align columns
    for f in meta["features"]:
        if f not in X.columns:
            X[f] = 0
    X = X[meta["features"]]
    for c in X.columns:
        if X[c].dtype == "O":
            X[c] = X[c].astype("category").cat.codes
    try:
        proba = model.predict_proba(X)[:,1]
    except Exception:
        proba = getattr(model, "predict_proba", lambda Z: np.zeros((len(Z),2))) (X)[:,1]
    # SHAP explain
    expl = None
    if shap is not None:
        try:
            if hasattr(model, "get_booster"):
                explainer = shap.TreeExplainer(model)
            else:
                explainer = shap.Explainer(model, X)
            vals = explainer(X)
            # mean absolute shap per feature
            maf = np.abs(vals.values).mean(axis=0).tolist()
            expl = [{"feature": f, "mean_abs_shap": maf[i]} for i,f in enumerate(meta["features"])]
        except Exception:
            expl = None
    LAT.labels(endpoint="/ai/attrition/predict").observe(max(0.0, time.time()-start))
    return {"ok": True, "proba": list(map(float, proba)), "explain": expl}

# Feature store simple endpoints
@app.get("/ai/features/preview")
def features_preview():
    # Read from Postgres if DATABASE_URL, else from DuckDB file
    url = os.getenv("DATABASE_URL")
    if url:
        eng = create_engine(url)
        with eng.connect() as con:
            try:
                res = con.execute(text("SELECT * FROM feature_store_employee_features ORDER BY updated_at DESC LIMIT 5"))
                rows = [dict(r._mapping) for r in res]
                return {"ok": True, "backend": "postgres", "rows": rows}
            except Exception as e:
                return {"ok": False, "error": str(e)}
    else:
        # duckdb
        import duckdb
        db = duckdb.connect("/data/fs.duckdb")
        try:
            rows = db.execute("SELECT * FROM feature_store_employee_features ORDER BY updated_at DESC LIMIT 5").fetchall()
            cols = [x[0] for x in db.execute("DESCRIBE feature_store_employee_features").fetchall()]
        except Exception:
            return {"ok": False, "error": "no table"}
        return {"ok": True, "backend": "duckdb", "rows": rows, "columns": cols}

# Graph HR endpoints (NetworkX)
import networkx as nx

@app.post("/ai/graph/metrics")
def graph_metrics(payload: GraphPayload):
    REQS.labels(endpoint="/ai/graph/metrics", method="POST").inc()
    G = nx.DiGraph()
    for edge in payload.edges:
        if len(edge) == 2:
            G.add_edge(edge[0], edge[1])
    deg = dict(G.degree())
    between = nx.betweenness_centrality(G) if G.number_of_nodes() > 1 else {}
    return {"ok": True, "nodes": list(G.nodes()), "degree": deg, "betweenness": {k: float(v) for k,v in between.items()}}

# RAG minimal (pgvector optional)
EMBED_BACKEND = os.getenv("EMBED_BACKEND", "sentence")  # sentence|openai
EMBED_DIM = int(os.getenv("EMBED_DIM", "384"))  # all-MiniLM-L6-v2 dim

def embed_texts(texts: List[str]) -> np.ndarray:
    if EMBED_BACKEND == "openai":
        from openai import OpenAI
        client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        model_name = os.getenv("OPENAI_EMBED_MODEL", "text-embedding-3-small")
        out = client.embeddings.create(model=model_name, input=texts)
        return np.array([d.embedding for d in out.data], dtype=float)
    else:
        from sentence_transformers import SentenceTransformer
        model_name = os.getenv("SENTENCE_MODEL", "all-MiniLM-L6-v2")
        model = SentenceTransformer(model_name)
        return np.array(model.encode(texts, normalize_embeddings=True))

@app.post("/ai/rag/ingest")
def rag_ingest(docs: List[RAGDoc]):
    url = os.getenv("DATABASE_URL")
    if not url:
        raise HTTPException(400, "DATABASE_URL required for RAG")
    eng = create_engine(url)
    dim = EMBED_DIM
    texts = [d.text for d in docs]
    vecs = embed_texts(texts)
    if vecs.shape[1] != dim:
        raise HTTPException(400, f"Embedding dim {vecs.shape[1]} != EMBED_DIM {dim}")
    with eng.begin() as con:
        con.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
        con.execute(text(f"""            CREATE TABLE IF NOT EXISTS rag_documents(
                doc_id text primary key,
                content text,
                embedding vector({dim})
            )
        """))
        for d, v in zip(docs, vecs):
            con.execute(text("INSERT INTO rag_documents(doc_id, content, embedding) VALUES (:id, :c, :e) ON CONFLICT (doc_id) DO UPDATE SET content=:c, embedding=:e"),
                        {"id": d.doc_id, "c": d.text, "e": list(map(float, v))})
    return {"ok": True, "ingested": len(docs)}

@app.post("/ai/rag/search")
def rag_search(q: RAGQuery):
    url = os.getenv("DATABASE_URL")
    if not url:
        raise HTTPException(400, "DATABASE_URL required for RAG")
    eng = create_engine(url)
    q_emb = embed_texts([q.q])[0]
    dim = EMBED_DIM
    with eng.connect() as con:
        res = con.execute(text("""            SELECT doc_id, content, 1 - (embedding <=> :q) AS score
            FROM rag_documents
            ORDER BY embedding <=> :q
            LIMIT :k
        """), {"q": list(map(float, q_emb)), "k": q.top_k})
        rows = [dict(r._mapping) for r in res]
    return {"ok": True, "hits": rows}

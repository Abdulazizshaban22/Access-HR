from fastapi import FastAPI, Body, Response
from typing import List, Dict, Any
from .config import Config
from .metrics import metrics_bytes
from .insights import compute_insights
from .forecast import forecast_payroll
from .db import get_pg_conn
from .rag import ensure_tables, upsert_docs, search
from . import attrition
from .feature_store import upsert_rows, latest_for
from .alerts import send_slack, send_email
import os
from . import scheduler

app = FastAPI(title="Axis AI", version="1.0.0")

@app.on_event("startup")
def _startup():
    if Config.SCHED_ENABLED:
        scheduler.start()

@app.on_event("shutdown")
def _shutdown():
    scheduler.shutdown()

@app.get("/health")
def health():
    return {"ok": True}

@app.get("/metrics")
def metrics():
    data, ctype = metrics_bytes()
    return Response(content=data, media_type=ctype)

@app.post("/insights/compute")
def insights_compute(events: List[Dict[str, Any]] = Body(...)):
    return compute_insights(events)

@app.post("/forecast/payroll")
def forecast_endpoint(series: Dict[str, Any] = Body(...)):
    steps = int(series.get("steps", 3))
    values = list(map(float, series.get("values", [])))
    return forecast_payroll(values, steps=steps)

@app.post("/rag/ensure")
def rag_ensure():
    conn = get_pg_conn(Config.DATABASE_URL)
    ensure_tables(conn)
    return {"ok": True}

@app.post("/rag/upsert")
def rag_upsert(payload: Dict[str, Any] = Body(...)):
    conn = get_pg_conn(Config.DATABASE_URL)
    upsert_docs(conn, payload.get("docs", []))
    return {"ok": True}

@app.post("/rag/ask")
def rag_ask(payload: Dict[str, str] = Body(...)):
    conn = get_pg_conn(Config.DATABASE_URL)
    res = search(conn, payload.get("query",""))
    return {"results": res}


# -------- Feature Store (DuckDB) --------
@app.post("/features/upsert")
def features_upsert(payload: Dict[str, Any] = Body(...)):
    # { "rows": [{ "employee_id": "...", "ts": "...", "features": {...}}] }
    n = upsert_rows(payload.get("rows", []))
    return {"inserted": n}

@app.get("/features/get")
def features_get(employee_id: str):
    return latest_for(employee_id)

# -------- Attrition ML --------
@app.post("/train/attrition")
def train_attrition(payload: Dict[str, Any] = Body(...)):
    # { "X": [ {feature:value,...}, ...], "y": [0/1,...] }
    res = attrition.train(payload.get("X", []), payload.get("y", []), payload.get("params", {}))
    return res

@app.post("/predict/attrition")
def predict_attrition(payload: Dict[str, Any] = Body(...)):
    rows = payload.get("X", [])
    res = attrition.predict(rows)
    thr = float(os.getenv("ATTRITION_ALERT_THRESHOLD") or "0.7")
    alerts = []
    for i, p in enumerate(res.get("probabilities", [])):
        if p >= thr:
            msg = f":rotating_light: Axis AI – High attrition risk {p:.2f} for row #{i}"
            if send_slack(msg): alerts.append({"row": i, "channel": "slack"})
            if send_email("Axis AI – High attrition risk", msg): alerts.append({"row": i, "channel":"email"})
    res["alerts"] = alerts
    return res

@app.post("/explain/attrition")
def explain_attrition(payload: Dict[str, Any] = Body(...)):
    rows = payload.get("X", [])
    return attrition.explain(rows)

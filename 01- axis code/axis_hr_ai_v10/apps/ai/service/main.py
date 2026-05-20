from fastapi import FastAPI, Body
from typing import Any, Dict
from .feature_store import upsert_rows, latest_for
from .alerts import send_slack, send_email
from . import attrition
import os

app = FastAPI(title="Axis AI")

@app.post("/features/upsert")
def features_upsert(payload: Dict[str, Any] = Body(...)):
    n = upsert_rows(payload.get("rows", [])); return {"inserted": n}

@app.get("/features/get")
def features_get(employee_id: str): return latest_for(employee_id)

@app.post("/train/attrition")
def train_attrition(payload: Dict[str, Any] = Body(...)):
    return attrition.train(payload.get("X", []), payload.get("y", []), payload.get("params", {}))

@app.post("/predict/attrition")
def predict_attrition(payload: Dict[str, Any] = Body(...)):
    rows = payload.get("X", []); res = attrition.predict(rows)
    thr = float(os.getenv("ATTRITION_ALERT_THRESHOLD") or "0.7")
    alerts = []
    for i, p in enumerate(res.get("probabilities", [])):
        if p >= thr:
            msg = f":rotating_light: Axis AI – High attrition risk {p:.2f} for row #{i}"
            if send_slack(msg): alerts.append({"row": i, "channel": "slack"})
            if send_email("Axis AI – High attrition risk", msg): alerts.append({"row": i, "channel": "email"})
    res["alerts"] = alerts; return res

@app.post("/explain/attrition")
def explain_attrition(payload: Dict[str, Any] = Body(...)):
    return attrition.explain(payload.get("X", []))

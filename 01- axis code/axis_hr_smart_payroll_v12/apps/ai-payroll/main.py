from fastapi import FastAPI, Body
from pydantic import BaseModel
from typing import List, Optional
import pandas as pd, numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from statsmodels.tsa.statespace.sarimax import SARIMAX
from prophet import Prophet
import shap
from feature_store import init, upsert_ts, upsert_features, read_ts, read_features
from models import save, load

app = FastAPI(title="Axis AI — Smart Payroll v12", version="1.0")

@app.get("/health")
def health(): return {"ok": True, "service":"ai-payroll","version":"1.0"}

# ---------- Schemas ----------
class TSPoint(BaseModel):
    ds: str
    total_payroll: float

class FeatureRow(BaseModel):
    employee_id: str; month: str; gross: float; net: float
    dept: Optional[str]=None; overtime_hours: Optional[float]=0.0; absence_hours: Optional[float]=0.0

class ForecastTrainIn(BaseModel):
    algo: str = "sarimax"  # "sarimax" | "prophet"
    order: Optional[List[int]] = [1,1,1]
    seasonal_order: Optional[List[int]] = [0,0,0,0]

class ForecastPredictIn(BaseModel):
    horizon: int = 12

class AnomalyTrainIn(BaseModel):
    contamination: float = 0.03

class AnomalyDetectIn(BaseModel):
    top_k: int = 20

# ---------- Init ----------
init()

# ---------- Timeseries endpoints ----------
@app.post("/ts/upsert")
def ts_upsert(points: List[TSPoint]):
    df = pd.DataFrame([p.model_dump() for p in points])
    upsert_ts(df)
    return {"ok": True, "rows": len(df)}

@app.post("/features/upsert")
def features_upsert(rows: List[FeatureRow]):
    df = pd.DataFrame([r.model_dump() for r in rows])
    upsert_features(df)
    return {"ok": True, "rows": len(df)}

@app.post("/forecast/train")
def forecast_train(cfg: ForecastTrainIn = Body(...)):
    ts = read_ts()
    if ts.empty: return {"ok":False, "error":"no timeseries data"}
    ts["ds"] = pd.to_datetime(ts["ds"])
    ts = ts.set_index("ds").asfreq("MS").fillna(method="ffill")
    if cfg.algo.lower()=="prophet":
        df = ts.reset_index().rename(columns={"ds":"ds","total_payroll":"y"})
        m = Prophet()  # default trend + seasonality
        m.fit(df)
        save(m, "forecast_prophet")
        return {"ok":True, "algo":"prophet", "rows":len(df)}
    else:
        order = tuple(cfg.order or [1,1,1])
        seasonal_order = tuple(cfg.seasonal_order or [0,0,0,0])
        model = SARIMAX(ts["total_payroll"], order=order, seasonal_order=seasonal_order, enforce_stationarity=False, enforce_invertibility=False)
        res = model.fit(disp=False)
        save(res, "forecast_sarimax")
        return {"ok":True, "algo":"sarimax", "nobs":int(res.nobs)}

@app.post("/forecast/predict")
def forecast_predict(inp: ForecastPredictIn = Body(...)):
    try:
        res = load("forecast_sarimax")
        pred = res.get_forecast(steps=inp.horizon)
        mean = pred.predicted_mean.tolist()
        conf = pred.conf_int().values.tolist()
        return {"ok":True, "algo":"sarimax", "mean":mean, "conf_int":conf}
    except Exception:
        try:
            m = load("forecast_prophet")
            future = m.make_future_dataframe(periods=inp.horizon, freq="MS")
            fc = m.predict(future).tail(inp.horizon)
            return {"ok":True, "algo":"prophet", "mean":fc["yhat"].tolist(),
                    "conf_int": list(map(list, zip(fc["yhat_lower"].tolist(), fc["yhat_upper"].tolist()))) }
        except Exception as e:
            return {"ok":False, "error":str(e)}

# ---------- Anomaly endpoints ----------
@app.post("/anomaly/train")
def anomaly_train(cfg: AnomalyTrainIn = Body(...)):
    f = read_features()
    if f.empty: return {"ok":False, "error":"no features"}
    cols = ["gross","net","overtime_hours","absence_hours"]
    X = f[cols].fillna(0.0).values
    scaler = StandardScaler().fit(X)
    Xs = scaler.transform(X)
    iso = IsolationForest(contamination=cfg.contamination, random_state=42)
    iso.fit(Xs)
    save({"model":iso,"scaler":scaler,"cols":cols}, "anomaly_iforest")
    return {"ok":True, "algo":"isolation_forest", "n":int(len(X))}

@app.post("/anomaly/detect")
def anomaly_detect(inp: AnomalyDetectIn = Body(None)):
    bundle = load("anomaly_iforest")
    f = read_features()
    cols = bundle["cols"]
    Xs = bundle["scaler"].transform(f[cols].fillna(0.0).values)
    scores = (-bundle["model"].score_samples(Xs)).tolist()  # higher = more anomalous
    f = f.assign(anomaly_score=scores).sort_values("anomaly_score", ascending=False)
    top = f.head(inp.top_k if inp and inp.top_k else 20)
    return {"ok":True, "rows": top.to_dict(orient="records")}

@app.post("/anomaly/explain")
def anomaly_explain(body: dict = Body(...)):
    # SHAP for tree models (IsolationForest) using TreeExplainer
    idx = int(body.get("index",0))
    bundle = load("anomaly_iforest")
    model = bundle["model"]; cols = bundle["cols"]
    f = read_features()
    X = bundle["scaler"].transform(f[cols].fillna(0.0).values)
    explainer = shap.TreeExplainer(model)
    sv = explainer.shap_values(X[idx:idx+1])
    contributions = dict(zip(cols, sv[0].tolist()))
    return {"ok":True, "index":idx, "shap":contributions}

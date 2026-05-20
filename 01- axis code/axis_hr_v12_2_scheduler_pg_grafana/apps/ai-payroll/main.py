from fastapi import FastAPI, Body
from pydantic import BaseModel
from typing import List, Optional
import pandas as pd, numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from statsmodels.tsa.statespace.sarimax import SARIMAX
from prophet import Prophet
import shap
from prometheus_fastapi_instrumentator import Instrumentator

from .feature_store_pg import init_pg, upsert_ts, upsert_features, read_ts, read_features
from .metrics import REQUEST_LATENCY, FORECAST_RUNS, inc_anomalies
from .scheduler import start_scheduler

app = FastAPI(title="Axis AI — Smart Payroll v12.2", version="1.2")
Instrumentator().instrument(app).expose(app)

@app.on_event("startup")
def _startup():
    init_pg()
    start_scheduler()

class TSPoint(BaseModel):
    ds: str
    total_payroll: float

class FeatureRow(BaseModel):
    employee_id: str; month: str; gross: float; net: float
    dept: Optional[str]=None; overtime_hours: Optional[float]=0.0; absence_hours: Optional[float]=0.0

class ForecastTrainIn(BaseModel):
    algo: str = "sarimax"
    order: Optional[List[int]] = [1,1,1]
    seasonal_order: Optional[List[int]] = [0,0,0,0]

class ForecastPredictIn(BaseModel):
    horizon: int = 12

class AnomalyTrainIn(BaseModel):
    contamination: float = 0.03

class AnomalyDetectIn(BaseModel):
    top_k: int = 20

@app.get("/health")
def health(): return {"ok": True, "service":"ai-payroll","version":"1.2"}

@app.post("/ts/upsert")
def ts_upsert(points: List[TSPoint]):
    with REQUEST_LATENCY.labels("/ts/upsert").time():
        df = pd.DataFrame([p.model_dump() for p in points])
        upsert_ts(df.to_dict(orient="records"))
        return {"ok": True, "rows": len(df)}

@app.post("/features/upsert")
def features_upsert(rows: List[FeatureRow]):
    with REQUEST_LATENCY.labels("/features/upsert").time():
        df = pd.DataFrame([r.model_dump() for r in rows])
        upsert_features(df.to_dict(orient="records"))
        return {"ok": True, "rows": len(df)}

@app.post("/forecast/train")
def forecast_train(cfg: ForecastTrainIn = Body(...)):
    with REQUEST_LATENCY.labels("/forecast/train").time():
        ts_rows = read_ts()
        if not ts_rows: return {"ok":False, "error":"no timeseries data"}
        df = pd.DataFrame([{"ds": r.ds, "total_payroll": r.total_payroll} for r in ts_rows])
        df["ds"] = pd.to_datetime(df["ds"])
        ts = df.set_index("ds").asfreq("MS").fillna(method="ffill")
        if cfg.algo.lower()=="prophet":
            f = ts.reset_index().rename(columns={"ds":"ds","total_payroll":"y"})
            m = Prophet()
            m.fit(f)
            from .models import save
            save(m, "forecast_prophet")
            FORECAST_RUNS.inc()
            return {"ok":True, "algo":"prophet", "rows":len(f)}
        else:
            order = tuple(cfg.order or [1,1,1])
            seasonal_order = tuple(cfg.seasonal_order or [0,0,0,0])
            model = SARIMAX(ts["total_payroll"], order=order, seasonal_order=seasonal_order, enforce_stationarity=False, enforce_invertibility=False)
            res = model.fit(disp=False)
            from .models import save
            save(res, "forecast_sarimax")
            FORECAST_RUNS.inc()
            return {"ok":True, "algo":"sarimax", "nobs":int(res.nobs)}

@app.post("/forecast/predict")
def forecast_predict(inp: ForecastPredictIn = Body(...)):
    with REQUEST_LATENCY.labels("/forecast/predict").time():
        try:
            from .models import load
            res = load("forecast_sarimax")
            pred = res.get_forecast(steps=inp.horizon)
            mean = pred.predicted_mean.tolist()
            conf = pred.conf_int().values.tolist()
            return {"ok":True, "algo":"sarimax", "mean":mean, "conf_int":conf}
        except Exception:
            try:
                from .models import load
                m = load("forecast_prophet")
                future = m.make_future_dataframe(periods=inp.horizon, freq="MS")
                fc = m.predict(future).tail(inp.horizon)
                return {"ok":True, "algo":"prophet", "mean":fc["yhat"].tolist(),
                        "conf_int": list(map(list, zip(fc["yhat_lower"].tolist(), fc["yhat_upper"].tolist()))) }
            except Exception as e:
                return {"ok":False, "error":str(e)}

@app.post("/anomaly/train")
def anomaly_train(cfg: AnomalyTrainIn = Body(...)):
    with REQUEST_LATENCY.labels("/anomaly/train").time():
        rows = read_features()
        if not rows: return {"ok":False, "error":"no features"}
        f = pd.DataFrame([{
            "employee_id": r.employee_id,
            "month": r.month,
            "gross": r.gross,
            "net": r.net,
            "overtime_hours": r.overtime_hours,
            "absence_hours": r.absence_hours
        } for r in rows])
        cols = ["gross","net","overtime_hours","absence_hours"]
        X = f[cols].fillna(0.0).values
        scaler = StandardScaler().fit(X)
        Xs = scaler.transform(X)
        iso = IsolationForest(contamination=cfg.contamination, random_state=42)
        iso.fit(Xs)
        from .models import save
        save({"model":iso,"scaler":scaler,"cols":cols}, "anomaly_iforest")
        return {"ok":True, "algo":"isolation_forest", "n":int(len(X))}

@app.post("/anomaly/detect")
def anomaly_detect(inp: AnomalyDetectIn = Body(None)):
    with REQUEST_LATENCY.labels("/anomaly/detect").time():
        from .models import load
        bundle = load("anomaly_iforest")
        rows = read_features()
        f = pd.DataFrame([{
            "employee_id": r.employee_id,
            "month": r.month,
            "gross": r.gross,
            "net": r.net,
            "overtime_hours": r.overtime_hours,
            "absence_hours": r.absence_hours
        } for r in rows])
        cols = bundle["cols"]
        Xs = bundle["scaler"].transform(f[cols].fillna(0.0).values)
        scores = (-bundle["model"].score_samples(Xs)).tolist()
        f = f.assign(anomaly_score=scores).sort_values("anomaly_score", ascending=False)
        top = f.head(inp.top_k if inp and inp.top_k else 20)
        inc_anomalies(len(top))
        return {"ok":True, "rows": top.to_dict(orient="records")}

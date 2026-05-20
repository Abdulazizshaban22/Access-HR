import numpy as np
from typing import List, Dict, Any
from statsmodels.tsa.statespace.sarimax import SARIMAX
from .metrics import forecast_mape_g

def mape(y_true, y_pred):
    y_true = np.array(y_true, dtype=float); y_pred = np.array(y_pred, dtype=float)
    return float(np.mean(np.abs((y_true - y_pred) / np.maximum(1e-9, np.abs(y_true)))))

def forecast_payroll(series: List[float], steps: int = 3, order=(1,0,0), seasonal_order=(0,1,1,12)):
    if len(series) < 8:
        mean = float(np.mean(series)) if series else 0.0
        pred = [mean]*steps
        return {"forecast": pred, "mape": None}
    try:
        model = SARIMAX(series, order=order, seasonal_order=seasonal_order, enforce_stationarity=False, enforce_invertibility=False)
        res = model.fit(disp=False)
        pred = list(map(float, res.forecast(steps=steps)))
        m = None
        if len(series) >= 6:
            split = len(series)-3
            train, test = series[:split], series[split:]
            model2 = SARIMAX(train, order=order, seasonal_order=seasonal_order, enforce_stationarity=False, enforce_invertibility=False).fit(disp=False)
            test_pred = list(map(float, model2.forecast(steps=len(test))))
            m = mape(test, test_pred)
            forecast_mape_g.set(m if m is not None else 0)
        return {"forecast": pred, "mape": m}
    except Exception as e:
        return {"forecast": [], "error": str(e)}

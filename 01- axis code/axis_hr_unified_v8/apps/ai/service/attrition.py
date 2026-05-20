import os, json, numpy as np
from typing import List, Dict, Any
from xgboost import XGBClassifier
import shap

MODEL_PATH = os.getenv("ATTRITION_MODEL_PATH", "/app/data/attrition_model.json")
FEATURES_PATH = os.getenv("ATTRITION_FEATURES_PATH", "/app/data/attrition_features.json")

DEFAULT_FEATURES = [
    "engagement","burnout","tenure_months","avg_lateness","overtime_hours",
    "n_absences_30d","salary","department_id"
]

def _ensure_feature_order(cols: List[str]):
    with open(FEATURES_PATH, "w", encoding="utf-8") as f:
        json.dump(cols, f, ensure_ascii=False)

def _load_feature_order():
    if os.path.exists(FEATURES_PATH):
        try:
            return json.loads(open(FEATURES_PATH, "r", encoding="utf-8").read())
        except Exception:
            pass
    return DEFAULT_FEATURES

def _to_matrix(rows: List[Dict[str, Any]], cols: List[str]):
    X = []
    for r in rows:
        X.append([float(r.get(c, 0.0)) for c in cols])
    return np.array(X, dtype=float)

def train(X_rows: List[Dict[str, Any]], y: List[int], params: Dict[str, Any] = None):
    cols = sorted(set().union(*[set(r.keys()) for r in X_rows]) or set(DEFAULT_FEATURES))
    X = _to_matrix(X_rows, cols)
    y = np.array(y, dtype=int)
    model = XGBClassifier(
        n_estimators=200, max_depth=4, learning_rate=0.08, subsample=0.9,
        colsample_bytree=0.9, reg_lambda=1.0, random_state=42, n_jobs=2, **(params or {})
    )
    model.fit(X, y)
    model.save_model(MODEL_PATH)
    _ensure_feature_order(cols)
    from sklearn.metrics import roc_auc_score, log_loss
    proba = model.predict_proba(X)[:,1]
    metrics = {"auc": float(roc_auc_score(y, proba)), "logloss": float(log_loss(y, proba))}
    return {"ok": True, "metrics": metrics, "features": cols}

def predict(rows: List[Dict[str, Any]]):
    cols = _load_feature_order()
    X = _to_matrix(rows, cols)
    model = XGBClassifier()
    if not os.path.exists(MODEL_PATH):
        raise RuntimeError("Model not trained")
    model.load_model(MODEL_PATH)
    proba = model.predict_proba(X)[:,1].tolist()
    return {"probabilities": proba, "features": cols}

def explain(rows: List[Dict[str, Any]]):
    cols = _load_feature_order()
    X = _to_matrix(rows, cols)
    model = XGBClassifier()
    if not os.path.exists(MODEL_PATH):
        raise RuntimeError("Model not trained")
    model.load_model(MODEL_PATH)
    explainer = shap.TreeExplainer(model)
    shap_values = explainer.shap_values(X)
    try:
        base_value = float(explainer.expected_value)
    except Exception:
        base_value = None
    return {"base_value": base_value, "shap_values": (np.array(shap_values)).tolist(), "features": cols}

import os, requests, pandas as pd
from ..feature_store import upsert_ts

AXIS_API_BASE = os.getenv("AXIS_API_BASE")
AXIS_API_TOKEN = os.getenv("AXIS_API_TOKEN")

def fetch_month_total(yyyymm: str) -> float:
    # Expected backend endpoint: /payroll/actuals?month=YYYY-MM
    url = f"{AXIS_API_BASE.rstrip('/')}/payroll/actuals"
    headers = {"Authorization": f"Bearer {AXIS_API_TOKEN}"}
    r = requests.get(url, params={"month": yyyymm}, headers=headers, timeout=30)
    r.raise_for_status()
    js = r.json()
    return float(js.get("total_payroll", 0.0))

def ingest_months(months: list[str]):
    rows = []
    for m in months:
        val = fetch_month_total(m)
        rows.append({"ds": f"{m}-01", "total_payroll": val})
    if rows:
        upsert_ts(pd.DataFrame(rows))
    return {"ok": True, "ingested": len(rows)}

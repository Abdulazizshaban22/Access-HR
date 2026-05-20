import os, json
import duckdb
from datetime import datetime

DB_PATH = os.getenv("FEATURES_DB", "/app/data/features.duckdb")

def get_conn():
    return duckdb.connect(DB_PATH)

def ensure():
    con = get_conn()
    con.execute("""CREATE TABLE IF NOT EXISTS employee_features (
        employee_id VARCHAR,
        ts TIMESTAMP,
        features_json TEXT,
        PRIMARY KEY (employee_id, ts)
    );""")
    con.close()

def upsert_rows(rows):
    ensure()
    con = get_conn()
    inserted = 0
    for r in rows:
        eid = r.get("employee_id")
        ts = r.get("ts") or datetime.utcnow().isoformat()
        fj = json.dumps(r.get("features", {}), ensure_ascii=False)
        con.execute("INSERT INTO employee_features VALUES (?, ?, ?)", [eid, ts, fj])
        inserted += 1
    con.close()
    return inserted

def latest_for(employee_id):
    ensure()
    con = get_conn()
    res = con.execute("SELECT features_json, ts FROM employee_features WHERE employee_id = ? ORDER BY ts DESC LIMIT 1", [employee_id]).fetchone()
    con.close()
    if not res: return None
    fj, ts = res
    return {"employee_id": employee_id, "ts": str(ts), "features": json.loads(fj)}

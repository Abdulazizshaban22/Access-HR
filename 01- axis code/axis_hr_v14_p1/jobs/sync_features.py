import os, time, pandas as pd, numpy as np
from sqlalchemy import create_engine, text
import duckdb

DB_URL = os.getenv("DATABASE_URL")  # postgres preferred
DUCK_PATH = os.getenv("DUCKDB_PATH", "/data/fs.duckdb")

def ensure_tables_postgres(eng):
    with eng.begin() as con:
        con.execute(text("""        CREATE TABLE IF NOT EXISTS feature_store_employee_features(
            employee_id text,
            month date,
            tenure_months int,
            avg_absence float,
            salary float,
            site text,
            updated_at timestamp default now()
        )
        """))

def ensure_tables_duck():
    db = duckdb.connect(DUCK_PATH)
    db.execute("""    CREATE TABLE IF NOT EXISTS feature_store_employee_features(
        employee_id TEXT,
        month DATE,
        tenure_months INTEGER,
        avg_absence DOUBLE,
        salary DOUBLE,
        site TEXT,
        updated_at TIMESTAMP DEFAULT now()
    )
    """)
    db.close()

def upsert_postgres(eng, df):
    with eng.begin() as con:
        for _, r in df.iterrows():
            con.execute(text("""            INSERT INTO feature_store_employee_features(employee_id,month,tenure_months,avg_absence,salary,site)
            VALUES (:eid,:m,:ten,:abs,:sal,:site)
            ON CONFLICT (employee_id,month) DO UPDATE SET
                tenure_months=EXCLUDED.tenure_months,
                avg_absence=EXCLUDED.avg_absence,
                salary=EXCLUDED.salary,
                site=EXCLUDED.site,
                updated_at=now()
            """), {
                "eid": r.employee_id,
                "m": r.month,
                "ten": int(r.tenure_months),
                "abs": float(r.avg_absence),
                "sal": float(r.salary),
                "site": r.site
            })

def upsert_duck(df):
    db = duckdb.connect(DUCK_PATH)
    db.register("src", df)
    db.execute("""        CREATE TABLE IF NOT EXISTS feature_store_employee_features AS SELECT * FROM src LIMIT 0;
    """)
    db.execute("""        INSERT INTO feature_store_employee_features SELECT * FROM src;
    """)
    db.close()

def build_features():
    # synthetic example; in real cluster pull from payroll/attendance tables
    employees = [f"E{1000+i}" for i in range(30)]
    rows = []
    for eid in employees:
        for m in ["2025-08-01","2025-09-01","2025-10-01"]:
            rows.append({
                "employee_id": eid,
                "month": m,
                "tenure_months": np.random.randint(1,120),
                "avg_absence": np.random.rand()*2.0,
                "salary": 8000 + np.random.randint(-500, 1500),
                "site": np.random.choice(["Riyadh","Jeddah","Dammam"])
            })
    return pd.DataFrame(rows)

def main():
    df = build_features()
    if DB_URL:
        eng = create_engine(DB_URL)
        ensure_tables_postgres(eng)
        upsert_postgres(eng, df)
        print("[OK] synced to postgres", len(df))
    else:
        ensure_tables_duck()
        upsert_duck(df)
        print("[OK] synced to duckdb", len(df))

if __name__ == "__main__":
    main()

import duckdb, os, pandas as pd, pathlib

DB_PATH = os.getenv("FEATURES_DB", "/app/data/payroll_features.duckdb")
pathlib.Path(DB_PATH).parent.mkdir(parents=True, exist_ok=True)

def conn():
    return duckdb.connect(DB_PATH)

def init():
    with conn() as c:
        c.execute("""
        CREATE TABLE IF NOT EXISTS payroll_ts (
          ds DATE,
          total_payroll DOUBLE
        );
        CREATE TABLE IF NOT EXISTS payroll_features (
          employee_id VARCHAR,
          month DATE,
          gross DOUBLE,
          net DOUBLE,
          dept VARCHAR,
          overtime_hours DOUBLE,
          absence_hours DOUBLE
        );
        """)
    return True

def upsert_ts(df: pd.DataFrame):
    with conn() as c:
        c.register("df", df)
        c.execute("INSERT INTO payroll_ts SELECT * FROM df")

def upsert_features(df: pd.DataFrame):
    with conn() as c:
        c.register("df", df)
        c.execute("INSERT INTO payroll_features SELECT * FROM df")

def read_ts():
    with conn() as c:
        return c.execute("SELECT * FROM payroll_ts ORDER BY ds").df()

def read_features():
    with conn() as c:
        return c.execute("SELECT * FROM payroll_features").df()

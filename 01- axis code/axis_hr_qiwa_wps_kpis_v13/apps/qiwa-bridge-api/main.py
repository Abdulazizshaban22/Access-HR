import os, time, json
from typing import Optional, List, Dict, Any
from datetime import datetime, date
from fastapi import FastAPI, HTTPException, Query, Body
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, text
from prometheus_fastapi_instrumentator import Instrumentator
from prometheus_client import Gauge, Counter

APP_NAME = os.getenv("APP_NAME", "qiwa-bridge-api")
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./qiwa.db")  # swap to Postgres in prod

engine = create_engine(DATABASE_URL, future=True)

# bootstrap table
with engine.begin() as con:
    con.execute(text("""    CREATE TABLE IF NOT EXISTS qiwa_contracts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      qiwa_reference TEXT,
      employer_id TEXT,
      employee_nid TEXT,
      status TEXT,
      terms_json TEXT,
      start_date TEXT,
      expiry_date TEXT,
      created_at TEXT,
      updated_at TEXT
    );
    """))

# Prometheus custom metrics
WPS_COMPLIANCE = Gauge("wps_compliance_rate", "WPS compliance rate (0..1)", ["month"])
QIWA_CONTRACTS = Counter("qiwa_contracts_total", "Total Qiwa contracts created/renewed", ["action"])

app = FastAPI(title="Axis HR — Qiwa Bridge & WPS KPIs", version="13.0")
Instrumentator().instrument(app).expose(app)

class ContractIn(BaseModel):
    employer_id: str
    employee_nid: str
    start_date: Optional[str] = None  # YYYY-MM-DD
    expiry_date: Optional[str] = None
    terms: Dict[str, Any] = Field(default_factory=dict)

class Contract(BaseModel):
    id: int
    qiwa_reference: str
    employer_id: str
    employee_nid: str
    status: str
    terms: Dict[str, Any]
    start_date: Optional[str]
    expiry_date: Optional[str]
    created_at: str
    updated_at: str

def _row_to_contract(r)->Contract:
    return Contract(
        id=r["id"], qiwa_reference=r["qiwa_reference"], employer_id=r["employer_id"],
        employee_nid=r["employee_nid"], status=r["status"],
        terms=json.loads(r["terms_json"] or "{}"),
        start_date=r["start_date"], expiry_date=r["expiry_date"],
        created_at=r["created_at"], updated_at=r["updated_at"]
    )

@app.get("/health")
def health(): return {"ok": True, "service": APP_NAME}

@app.post("/qiwa/contracts", response_model=Contract)
def create_contract(inp: ContractIn):
    now = datetime.utcnow().isoformat()
    ref = f"QW-{int(time.time())}"
    with engine.begin() as con:
        res = con.execute(text("""            INSERT INTO qiwa_contracts (qiwa_reference, employer_id, employee_nid, status, terms_json, start_date, expiry_date, created_at, updated_at)
            VALUES (:ref, :emp, :nid, 'pending_submission', :terms, :start, :exp, :ca, :ua)
        """), dict(ref=ref, emp=inp.employer_id, nid=inp.employee_nid, terms=json.dumps(inp.terms or {}),
                     start=inp.start_date, exp=inp.expiry_date, ca=now, ua=now))
        cid = res.lastrowid
        row = con.execute(text("SELECT * FROM qiwa_contracts WHERE id=:cid"), {"cid": cid}).mappings().first()
    QIWA_CONTRACTS.labels(action="create").inc()
    return _row_to_contract(row)

@app.put("/qiwa/contracts/{cid}/renew", response_model=Contract)
def renew_contract(cid: int, expiry_date: str = Body(..., embed=True)):
    now = datetime.utcnow().isoformat()
    with engine.begin() as con:
        r = con.execute(text("SELECT * FROM qiwa_contracts WHERE id=:cid"), {"cid": cid}).mappings().first()
        if not r: raise HTTPException(404, "not found")
        con.execute(text("""            UPDATE qiwa_contracts SET expiry_date=:exp, status='renew_pending', updated_at=:ua WHERE id=:cid
        """), dict(exp=expiry_date, ua=now, cid=cid))
        r2 = con.execute(text("SELECT * FROM qiwa_contracts WHERE id=:cid"), {"cid": cid}).mappings().first()
    QIWA_CONTRACTS.labels(action="renew").inc()
    return _row_to_contract(r2)

@app.get("/qiwa/contracts/{cid}", response_model=Contract)
def get_contract(cid: int):
    with engine.begin() as con:
        r = con.execute(text("SELECT * FROM qiwa_contracts WHERE id=:cid"), {"cid": cid}).mappings().first()
        if not r: raise HTTPException(404, "not found")
    return _row_to_contract(r)

@app.get("/qiwa/contracts", response_model=List[Contract])
def list_contracts(limit: int = 50, offset: int = 0):
    with engine.begin() as con:
        rows = con.execute(text("SELECT * FROM qiwa_contracts ORDER BY id DESC LIMIT :l OFFSET :o"),
                           {"l": limit, "o": offset}).mappings().all()
    return [_row_to_contract(r) for r in rows]

class WPSOut(BaseModel):
    month: str
    compliance_rate: float
    paid_on_time: int
    total_employees: int
    method: str

@app.get("/wps/compliance", response_model=WPSOut)
def wps_compliance(month: str = Query(..., regex=r"^\d{4}-\d{2}$")):
    # Placeholder: in production compute from payroll disbursements and WPS bank file statuses.
    # Here: mock formula -> 96% baseline - spike if anomalies present (read env).
    total = int(os.getenv("WPS_TOTAL_EMPLOYEES", "100"))
    ontime = int(total * 0.96)
    rate = ontime / total if total else 0.0
    WPS_COMPLIANCE.labels(month=month).set(rate)
    return WPSOut(month=month, compliance_rate=rate, paid_on_time=ontime, total_employees=total, method="mock-baseline")

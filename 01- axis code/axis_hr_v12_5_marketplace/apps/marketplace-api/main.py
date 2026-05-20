from fastapi import FastAPI, Depends, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Literal, Dict, Any
import os, json, time, jwt

# --- Simple RBAC via Keycloak-like tokens (realm_access.roles) ---
def require_roles(token: Optional[str], roles: list[str]):
    if not token:
        raise HTTPException(status_code=401, detail="missing token")
    try:
        # We don't validate signature here (skeleton). In production: verify JWKS.
        payload = jwt.decode(token.split()[-1], options={"verify_signature": False})
        realm_roles = (payload.get("realm_access", {}) or {}).get("roles", []) or payload.get("roles", [])
        if not any(r in realm_roles for r in roles):
            raise HTTPException(status_code=403, detail={"error":"forbidden","roles":realm_roles})
        return payload
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))

def get_auth(authorization: Optional[str] = None):
    return authorization

app = FastAPI(title="Axis HR — Marketplace API (v12.5)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- In-memory store (replace with Postgres) ---
DATA_PATH = os.getenv("MARKETPLACE_DATA", "data/providers.json")
if not os.path.exists(DATA_PATH):
    os.makedirs(os.path.dirname(DATA_PATH), exist_ok=True)
    with open(DATA_PATH, "w", encoding="utf-8") as f:
        json.dump({
            "providers":[
                {"id":"doroob","name":"Doroob (HRDF)","type":"training","region":"KSA","capabilities":["courses","enrollments"],"status":"active"},
                {"id":"bupa","name":"Bupa Arabia","type":"insurance","region":"KSA","capabilities":["group_health_quote"],"status":"active"},
                {"id":"tawuniya","name":"Tawuniya","type":"insurance","region":"KSA","capabilities":["group_health_quote"],"status":"active"}
            ]
        }, f, ensure_ascii=False, indent=2)

class Provider(BaseModel):
    id: str; name: str; type: Literal["training","insurance","other"]
    region: str = "KSA"
    capabilities: List[str] = []
    status: Literal["active","inactive"] = "active"
    meta: Dict[str, Any] = {}

class QuoteRequest(BaseModel):
    provider_id: str = Field(..., description="e.g., 'bupa', 'tawuniya', 'doroob'")
    service: Literal["group_health_quote","courses","enrollments"]
    payload: Dict[str, Any] = Field(default_factory=dict)

class QuoteResponse(BaseModel):
    provider_id: str; service: str; ts: float; data: Dict[str, Any]

@app.get("/health")
def health(): return {"ok":True,"service":"marketplace","version":"12.5"}

@app.get("/providers", response_model=List[Provider])
def list_providers(authorization: Optional[str] = None):
    # public list
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)["providers"]

@app.post("/providers", response_model=Provider)
def add_provider(p: Provider, authorization: Optional[str] = None):
    require_roles(authorization, ["admin"])
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        db = json.load(f)
    if any(x["id"] == p.id for x in db["providers"]):
        raise HTTPException(400, "id exists")
    db["providers"].append(p.model_dump())
    with open(DATA_PATH, "w", encoding="utf-8") as f:
        json.dump(db, f, ensure_ascii=False, indent=2)
    return p

# --- Connectors (stubs) ---
def connector_doroob(service: str, payload: dict) -> dict:
    # Placeholder: map to HRDF/Doroob establishments APIs to list courses/enrollments.
    if service == "courses":
        return {"courses":[{"id":"fin-101","title":"Financial Analysis Basics"},{"id":"pm-201","title":"Project Management"}]}
    if service == "enrollments":
        return {"status":"submitted","count": payload.get("count", 1)}
    raise HTTPException(400, "unsupported service for doroob")

def connector_bupa(service: str, payload: dict) -> dict:
    if service != "group_health_quote":
        raise HTTPException(400, "unsupported service for bupa")
    # Expect: employee_count, avg_age, class, coverage
    return {"quote_id":"bupa-"+str(int(time.time())),"premiums":{"annual": 2500.0*max(1,int(payload.get("employee_count",1)))}, "currency":"SAR"}

def connector_tawuniya(service: str, payload: dict) -> dict:
    if service != "group_health_quote":
        raise HTTPException(400, "unsupported service for tawuniya")
    return {"quote_id":"tawuniya-"+str(int(time.time())),"premiums":{"annual": 2300.0*max(1,int(payload.get("employee_count",1)))}, "currency":"SAR"}

CONNECTOR_MAP = {
    "doroob": connector_doroob,
    "bupa": connector_bupa,
    "tawuniya": connector_tawuniya
}

@app.post("/quote", response_model=QuoteResponse)
def quote(req: QuoteRequest, authorization: Optional[str] = None):
    require_roles(authorization, ["admin","hr_manager"])
    fn = CONNECTOR_MAP.get(req.provider_id)
    if not fn: raise HTTPException(404, "provider not found")
    data = fn(req.service, req.payload or {})
    return {"provider_id": req.provider_id, "service": req.service, "ts": time.time(), "data": data}

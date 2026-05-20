from fastapi import FastAPI, Body, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from io import BytesIO
import base64, time

from .connectors import CONNECTORS
from .qiwa_bridge import create_contract, verify_contract

app = FastAPI(title="Axis HR — Marketplace Pro (v12.5p)")

class QuoteIn(BaseModel):
    provider: str
    service: str
    payload: Dict[str, Any] = {}

class BundleItem(BaseModel):
    provider: str
    service: str
    qty: int = 1

class BundleQuoteIn(BaseModel):
    items: List[BundleItem]
    discounts: Optional[Dict[str, float]] = None  # e.g., {"tier_pct": 7.5}

class POIn(BaseModel):
    po_number: str
    supplier: str
    items: List[Dict[str, Any]]
    currency: str = "SAR"

class InvoiceIn(BaseModel):
    invoice_number: str
    po_number: str
    supplier: str
    items: List[Dict[str, Any]]
    currency: str = "SAR"

@app.get("/health")
def health(): return {"ok": True, "service": "marketplace-pro", "version": "12.5p"}

@app.post("/quote")
def quote(inp: QuoteIn):
    key = f"{inp.provider}:{inp.service}"
    fn = CONNECTORS.get(key)
    if not fn: raise HTTPException(404, "unsupported provider/service")
    return fn(inp.payload or {})

@app.post("/bundle/quote")
def bundle_quote(inp: BundleQuoteIn):
    details = []
    total = 0.0
    for it in inp.items:
        res = quote(QuoteIn(provider=it.provider, service=it.service, payload={"employee_count": it.qty}))
        price = float(res.get("premiums",{}).get("annual", 0.0))
        details.append({"key": f"{it.provider}:{it.service}", "qty": it.qty, "price": price})
        total += price
    discount = 0.0
    if inp.discounts and inp.discounts.get("tier_pct"):
        discount = total * (inp.discounts["tier_pct"]/100.0)
    net = total - discount
    return {"items": details, "total": total, "discount": discount, "net": net, "currency":"SAR"}

def _pdf_bytes(title: str, meta: Dict[str, Any]) -> bytes:
    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    w, h = A4
    c.setFont("Helvetica-Bold", 14)
    c.drawString(40, h-40, title)
    c.setFont("Helvetica", 10)
    y = h-70
    for k,v in meta.items():
        c.drawString(40, y, f"{k}: {v}")
        y -= 16
        if y < 60:
            c.showPage()
            y = h-60
    c.showPage(); c.save()
    return buf.getvalue()

@app.post("/po/pdf")
def po_pdf(inp: POIn):
    meta = {
        "PO Number": inp.po_number,
        "Supplier": inp.supplier,
        "Currency": inp.currency,
        "Items": ", ".join([f"{x.get('name','?')} x{x.get('qty',1)}" for x in inp.items]),
        "GeneratedAt": time.strftime("%Y-%m-%d %H:%M:%S"),
    }
    data = _pdf_bytes("Purchase Order", meta)
    return {"ok": True, "pdf_b64": base64.b64encode(data).decode("utf-8")}

@app.post("/invoice/pdf")
def invoice_pdf(inp: InvoiceIn):
    meta = {
        "Invoice Number": inp.invoice_number,
        "PO Number": inp.po_number,
        "Supplier": inp.supplier,
        "Currency": inp.currency,
        "Items": ", ".join([f"{x.get('name','?')} x{x.get('qty',1)}" for x in inp.items]),
        "GeneratedAt": time.strftime("%Y-%m-%d %H:%M:%S"),
    }
    data = _pdf_bytes("Invoice", meta)
    return {"ok": True, "pdf_b64": base64.b64encode(data).decode("utf-8")}

class QiwaContractIn(BaseModel):
    employer_id: str
    employee_national_id: str
    terms: Dict[str, Any]

@app.post("/qiwa/contract/create")
def qiwa_contract_create(inp: QiwaContractIn):
    return create_contract({"employer_id": inp.employer_id, "employee_national_id": inp.employee_national_id, **inp.terms})

@app.get("/qiwa/contract/verify")
def qiwa_contract_verify(ref: str):
    return verify_contract(ref)

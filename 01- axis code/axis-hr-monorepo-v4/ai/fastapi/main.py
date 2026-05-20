
from fastapi import FastAPI, UploadFile, File
from fastapi.responses import JSONResponse
import uvicorn, os, numpy as np

app = FastAPI(title="Axis AI Service v4.1")

# Try to init faster-whisper if available
ASR_BACKEND = os.getenv("ASR_BACKEND","faster-whisper")
WHISPER_MODEL = os.getenv("WHISPER_MODEL","small")
_model = None
try:
    if ASR_BACKEND == "faster-whisper":
        from faster_whisper import WhisperModel
        _model = WhisperModel(WHISPER_MODEL, device=os.getenv("WHISPER_DEVICE","cpu"), compute_type=os.getenv("WHISPER_PRECISION","int8"))
except Exception as e:
    _model = None

# CP-SAT
from ortools.sat.python import cp_model

@app.get("/health")
def health():
    return {"ok": True, "asr": bool(_model), "cp_sat": True}

@app.post("/asr")
async def asr(file: UploadFile = File(...), language: str = "ar"):
    if _model is None:
        return JSONResponse({"error": "ASR model not initialized"}, status_code=500)
    content = await file.read()
    tmp = "tmp_audio_" + (file.filename or "audio")
    with open(tmp, "wb") as f:
        f.write(content)
    segments, info = _model.transcribe(tmp, language=language if language else None, beam_size=5)
    text = "".join([seg.text for seg in segments])
    try:
        os.remove(tmp)
    except Exception:
        pass
    return {"text": text, "lang": info.language, "duration": info.duration}

@app.post("/schedule")
async def schedule(payload: dict):
    employees = payload.get("employees", [])
    shifts = payload.get("shifts", [])
    hints = payload.get("assignments", {})

    m = cp_model.CpModel()
    x = {}
    for i, e in enumerate(employees):
        for j, s in enumerate(shifts):
            x[(i,j)] = m.NewBoolVar(f"x_{i}_{j}")

    # each shift covered by one employee
    for j, s in enumerate(shifts):
        m.Add(sum(x[(i,j)] for i,_ in enumerate(employees)) == 1)

    # max hours + skill constraints
    for i, e in enumerate(employees):
        m.Add(sum(x[(i,j)] * int(shifts[j].get("hours",8)) for j,_ in enumerate(shifts)) <= int(e.get("max_hours",40)))
        esk = set(e.get("skills",[]))
        for j, s in enumerate(shifts):
            req = s.get("skill")
            if req and req not in esk:
                m.Add(x[(i,j)] == 0)

    # hints
    for i, e in enumerate(employees):
        mp = hints.get(e.get("id",""),{})
        for j, s in enumerate(shifts):
            sid = str(s.get("id",""))
            if sid in mp:
                if int(mp[sid]) == 1:
                    m.Add(x[(i,j)] == 1)
                elif int(mp[sid]) == 0:
                    m.Add(x[(i,j)] == 0)

    # objective: balance load (approx via absolute deviation to target)
    dev_terms = []
    for i, e in enumerate(employees):
        load = sum(x[(i,j)] * int(shifts[j].get("hours",8)) for j,_ in enumerate(shifts))
        target = int(e.get("max_hours",40)) // 5
        t = m.NewIntVar(0, 1000, f"dev_{i}")
        m.Add(load - target <= t)
        m.Add(target - load <= t)
        dev_terms.append(t)
    m.Minimize(sum(dev_terms))

    solver = cp_model.CpSolver()
    solver.parameters.max_time_in_seconds = float(payload.get("time_limit", 5))
    res = solver.Solve(m)
    if res not in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        return {"status":"infeasible"}
    out = []
    for i, e in enumerate(employees):
        for j, s in enumerate(shifts):
            if solver.Value(x[(i,j)]) == 1:
                out.append({"employee": e.get("id"), "shift": s.get("id")})
    return {"status":"ok", "assignment": out}

@app.post("/forecast")
async def forecast(payload: dict):
    y = payload.get("series", [])
    h = int(payload.get("horizon", 6))
    if len(y) < 2:
        base = y[-1] if y else 0
        return {"forecast": [base]*h}
    y = np.array([float(v) for v in y], dtype=float)
    x = np.arange(len(y))
    A = np.vstack([x, np.ones(len(x))]).T
    m, b = np.linalg.lstsq(A, y, rcond=None)[0]
    fx = np.arange(len(y), len(y)+h)
    fc = list(m*fx + b)
    return {"forecast": fc}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8008)

import re, datetime
AR_VERBS = ['نفّذ','نفذ','أرسل','ارسال','تابع','راجِع','راجع','حدّث','حدث','رتّب','رتب','اتفق','طبّق','طبق','ادمج','حلّل','حلل','اختبر','حدّد','حدد']
EN_VERBS = ['do','send','follow','review','update','arrange','agree','apply','deploy','integrate','analyze','test','define','schedule','prepare']
MONTHS_AR = 'يناير فبراير مارس ابريل أبريل مايو يونيو يوليو اغسطس أغسطس سبتمبر اكتوبر أكتوبر نوفمبر ديسمبر'.split()
MONTHS_EN = 'january february march april may june july august september october november december'.split()

def _find_date(s):
    s0 = s.lower()
    # ISO date
    m = re.search(r'(\d{4}-\d{2}-\d{2})', s0)
    if m: return m.group(1)
    # dd/mm or dd-mm
    m = re.search(r'\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b', s0)
    if m:
        d,mo,y = m.group(1), m.group(2), m.group(3) or str(datetime.date.today().year)
        try:
            return str(datetime.date(int(y), int(mo), int(d)))
        except: pass
    # month name (ar/en) + day
    for mon in MONTHS_AR + MONTHS_EN:
        if mon in s0:
            m2 = re.search(r'(\d{1,2})', s0)
            if m2:
                try:
                    idx = (MONTHS_AR+MONTHS_EN).index(mon) % 12 + 1
                    return str(datetime.date(datetime.date.today().year, idx, int(m2.group(1))))
                except: pass
    return None

def _find_owner(s):
    # @mention or "by NAME" or Arabic "على فلان"
    m = re.search(r'@([A-Za-z0-9_\.\-]+)', s)
    if m: return m.group(1)
    m = re.search(r'\bby\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)', s)
    if m: return m.group(1)
    m = re.search(r'على\s+([\u0621-\u064A]+)', s)
    if m: return m.group(1)
    return None

@app.post("/action_items")
async def action_items(payload: dict):
    text = payload.get("text","")
    lines = [ln.strip(" •-*\t") for ln in text.splitlines() if ln.strip()]
    items = []
    for ln in lines:
        has_verb = any(v.lower() in ln.lower() for v in EN_VERBS) or any(v in ln for v in AR_VERBS)
        if has_verb or ln.startswith(("-", "*", "•")):
            items.append({
                "title": ln[:140],
                "due": _find_date(ln),
                "owner": _find_owner(ln)
            })
    return {"items": items}

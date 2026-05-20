
from fastapi import FastAPI, UploadFile, File
from fastapi.responses import JSONResponse
import uvicorn, os, numpy as np

app = FastAPI(title="Axis AI Service v3.1")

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

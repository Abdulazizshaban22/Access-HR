from fastapi import FastAPI, UploadFile, File
from fastapi.responses import JSONResponse
import uvicorn

app = FastAPI(title="Axis AI Service")

@app.get("/health")
def health():
    return {"ok": True}

@app.post("/asr")
async def asr(file: UploadFile = File(...)):
    # TODO: run Whisper and return transcript (placeholder)
    content = await file.read()
    # placeholder: don't process audio
    return {"transcript": "(placeholder transcript)", "len": len(content)}

@app.post("/summarize")
async def summarize(payload: dict):
    # TODO: LLM summarization
    text = payload.get("text","")
    return {"summary": text[:150] + ("..." if len(text)>150 else "")}

@app.post("/assign")
async def assign(payload: dict):
    # expects cost matrix [[...], [...]]
    cost = payload.get("cost") or []
    # trivial assignment for placeholder
    n = min(len(cost), len(cost[0]) if cost else 0)
    return {"assignment": list(range(n))}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8008)

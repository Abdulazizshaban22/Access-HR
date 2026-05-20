from fastapi import FastAPI, UploadFile, File, Body
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import os
from prometheus_fastapi_instrumentator import Instrumentator
from .tools.actions import TOOLS
from .tools.orchestrator import choose_tool

USE_OPENAI = bool(os.getenv("OPENAI_API_KEY"))

app = FastAPI(title="Axis Copilot Pro (v13.1)")
Instrumentator().instrument(app).expose(app)

@app.get("/health")
def health(): return {"ok": True, "service":"ai-copilot","version":"13.1"}

class ChatIn(BaseModel):
    message: str
    context: Dict[str, Any] = {}
    allowed_tools: Optional[List[str]] = ["create_leave","attendance_summary","generate_payroll_report"]

@app.post("/chat")
def chat(inp: ChatIn):
    plan = choose_tool(inp.message, inp.context or {}, inp.allowed_tools or [])
    tool = plan.get("tool")
    if tool and tool in TOOLS:
        res = TOOLS[tool](plan.get("arguments") or {})
        return {"ok": True, "tool": tool, "result": res}
    return {"ok": True, "tool": None, "text": "I'm ready. Ask for: leave, attendance summary, or payroll report."}

@app.post("/speech/stt")
async def stt(file: UploadFile = File(...)):
    if not USE_OPENAI:
        data = await file.read()
        # Return placeholder when no key configured
        return {"ok": True, "text": "(transcribed text placeholder)"}
    from openai import OpenAI
    client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    audio_bytes = await file.read()
    import io
    f = io.BytesIO(audio_bytes); f.name = "audio.webm"
    # prefer GPT-4o Transcribe if available, else whisper-1
    model = os.getenv("STT_MODEL","whisper-1")
    if model.lower() in ["gpt-4o-transcribe","gpt-4o-mini-transcribe"]:
        # New Audio Transcribe endpoint
        res = client.audio.transcriptions.create(model=model, file=f)
        text = res.text if hasattr(res, "text") else (res.get("text") if isinstance(res, dict) else None)
    else:
        res = client.audio.transcriptions.create(model="whisper-1", file=f)
        text = res.text if hasattr(res, "text") else (res.get("text") if isinstance(res, dict) else None)
    return {"ok": True, "text": text or ""}

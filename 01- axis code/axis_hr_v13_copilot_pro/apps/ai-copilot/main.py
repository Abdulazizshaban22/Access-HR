from fastapi import FastAPI, UploadFile, File, Body
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import base64, os
from .tools.actions import TOOLS
from prometheus_fastapi_instrumentator import Instrumentator

USE_OPENAI = bool(os.getenv("OPENAI_API_KEY"))

app = FastAPI(title="Axis Copilot Pro (v13)")
Instrumentator().instrument(app).expose(app)

@app.get("/health")
def health(): return {"ok": True, "service":"ai-copilot","version":"13.0"}

class ChatIn(BaseModel):
    message: str
    context: Dict[str, Any] = {}
    allowed_tools: Optional[List[str]] = ["create_leave","attendance_summary","generate_payroll_report"]

@app.post("/chat")
def chat(inp: ChatIn):
    # Simple heuristic tool-calling; plug LLM when OPENAI_API_KEY is present.
    m = inp.message.lower()
    if "إجازة" in m or "leave" in m:
        tool = "create_leave"
    elif "حضور" in m or "attendance" in m:
        tool = "attendance_summary"
    elif "رواتب" in m or "payroll" in m:
        tool = "generate_payroll_report"
    else:
        tool = None

    if tool and tool in (inp.allowed_tools or []):
        res = TOOLS[tool](inp.context or {})
        text = f"نفّذت {tool}: {res}"
    else:
        text = "أنا مساعد الموارد البشرية. اطلب: إجازة، ملخص حضور، أو تقرير الرواتب."

    return {"ok": True, "tool": tool, "text": text}

@app.post("/speech/stt")
async def stt(file: UploadFile = File(...)):
    # Skeleton endpoint — in production, call Whisper or another STT provider.
    data = await file.read()
    # Here, you'd forward audio bytes to STT and return text.
    return {"ok": True, "text": "(transcribed text placeholder)"}

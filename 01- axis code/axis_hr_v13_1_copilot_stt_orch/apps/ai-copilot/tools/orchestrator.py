import os, json
from typing import Dict, Any, List
from openai import OpenAI

CLIENT = None
def _client():
    global CLIENT
    if CLIENT is None:
        CLIENT = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    return CLIENT

SYSTEM = (
    "You are Axis Copilot Pro. Decide the best HR tool to call. "
    "Tools: create_leave, attendance_summary, generate_payroll_report. "
    "Return a compact JSON with keys: tool, arguments."
)

def choose_tool(message: str, context: Dict[str, Any], allowed: List[str]) -> Dict[str, Any]:
    if not os.getenv("OPENAI_API_KEY"):
        # fallback heuristic
        m = message.lower()
        if "leave" in m or "إجازة" in m: return {"tool":"create_leave","arguments":context}
        if "attendance" in m or "حضور" in m: return {"tool":"attendance_summary","arguments":context}
        if "payroll" in m or "رواتب" in m: return {"tool":"generate_payroll_report","arguments":context}
        return {"tool":None,"arguments":{}}
    cl = _client()
    prompt = (
        SYSTEM + "\n\n"
        f"Allowed tools: {', '.join(allowed)}\n"
        f"User message: {message}\n"
        f"Context: {json.dumps(context, ensure_ascii=False)}\n"
        "Respond ONLY with a JSON object like: {\"tool\":\"...\",\"arguments\":{...}}"
    )
    resp = cl.responses.create(model=os.getenv("ORCH_MODEL","gpt-4o-mini"), input=prompt)
    txt = resp.output_text
    try:
        data = json.loads(txt.strip())
        if data.get("tool") not in allowed: data["tool"] = None
        return data
    except Exception:
        return {"tool":None,"arguments":{}}

from typing import Dict, Any

def create_leave(payload: Dict[str, Any]) -> Dict[str, Any]:
    # Example: POST to Axis API /leave
    return {"ok": True, "action":"create_leave", "payload": payload}

def attendance_summary(payload: Dict[str, Any]) -> Dict[str, Any]:
    # Example: GET /attendance/summary?employee_id=...
    return {"ok": True, "action":"attendance_summary", "payload": payload, "data": {"days_present": 20, "days_absent": 1}}

def generate_payroll_report(payload: Dict[str, Any]) -> Dict[str, Any]:
    # Example: trigger Smart Payroll endpoints and return PDF url/ref
    return {"ok": True, "action":"generate_payroll_report", "payload": payload, "report_url": "/reports/payroll/latest.pdf"}

TOOLS = {
    "create_leave": create_leave,
    "attendance_summary": attendance_summary,
    "generate_payroll_report": generate_payroll_report
}

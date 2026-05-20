from typing import List, Dict, Any
import numpy as np
from .metrics import engagement_g, attrition_g, burnout_g

def clamp(x: float) -> float:
    return float(max(0.0, min(1.0, x)))

def compute_insights(events: List[Dict[str, Any]]):
    # events: [{employeeId, date, scheduled:1/0, present:1/0, minutesLate:int, overtimeHours:float, excused?:bool}]
    if not events:
        e = 0.8; b = 0.3; a = 0.2
        engagement_g.set(e); burnout_g.set(b); attrition_g.set(a)
        return {"engagement": e, "burnout": b, "attrition": a}

    scheduled = sum(1 for ev in events if ev.get("scheduled",1)==1)
    unplanned_abs = sum(1 for ev in events if ev.get("scheduled",1)==1 and ev.get("present",1)==0 and not ev.get("excused", False))
    avg_late = np.mean([ev.get("minutesLate",0) for ev in events]) if events else 0
    overtime = np.mean([ev.get("overtimeHours",0.0) for ev in events]) if events else 0.0

    engagement = clamp(1.0 - (unplanned_abs/ max(1,scheduled))*0.6 - (avg_late/60.0)*0.4)
    burnout = clamp(min(1.0, overtime/20.0) if overtime>0 else 0.2 + 0.5*(1.0-engagement))
    z = -1.2 + 2.0*(1.0-engagement) + 1.5*burnout
    attrition = clamp(1.0/(1.0 + np.exp(-z)))

    engagement_g.set(engagement); burnout_g.set(burnout); attrition_g.set(attrition)
    return {"engagement": engagement, "burnout": burnout, "attrition": attrition}

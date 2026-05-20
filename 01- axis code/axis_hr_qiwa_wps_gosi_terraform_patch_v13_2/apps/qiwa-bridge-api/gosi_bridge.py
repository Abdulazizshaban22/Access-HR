import csv, io, datetime as dt
from typing import List, Dict, Any

def make_contribution_csv(rows: List[Dict[str, Any]]) -> str:
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["employee_nid","name","nationality","contributory_wage","month","notes"])
    for r in rows:
        writer.writerow([
            r.get("employee_nid"),
            r.get("name"),
            r.get("nationality","SA"),
            r.get("contributory_wage"),
            r.get("month", dt.date.today().strftime("%Y-%m")),
            r.get("notes","")
        ])
    return buf.getvalue()

def make_wage_modification_csv(rows: List[Dict[str, Any]]) -> str:
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["employee_nid","old_wage","new_wage","effective_month","reason"])
    for r in rows:
        writer.writerow([
            r.get("employee_nid"),
            r.get("old_wage"),
            r.get("new_wage"),
            r.get("effective_month"),
            r.get("reason","")
        ])
    return buf.getvalue()

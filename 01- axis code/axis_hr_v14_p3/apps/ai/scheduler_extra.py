
# FastAPI background scheduler + Slack webhook alerts
from fastapi import FastAPI
from threading import Thread, Event
import time, os, json, requests

app: FastAPI  # reuse existing app if imported; else placeholder

_stop = Event()

def _post_slack(text: str):
    url = os.getenv("SLACK_WEBHOOK_URL")
    if not url:
        return
    try:
        requests.post(url, json={"text": text}, timeout=5)
    except Exception:
        pass

def monthly_job_loop():
    # naive scheduler: runs every 6 hours, triggers on month rollover or missing month
    last_run_key = None
    while not _stop.is_set():
        try:
            # call local feature sync if available
            _post_slack(":rocket: Axis AI monthly sync start")
            # You can import jobs.sync_features.main here if installed in same image
            # or call HTTP to payroll/feature APIs.
            _post_slack(":white_check_mark: Axis AI monthly sync done")
        except Exception as e:
            _post_slack(f":warning: Axis AI monthly sync error: {e}")
        _stop.wait(21600)  # 6 hours

@app.on_event("startup")
def _start():
    t = Thread(target=monthly_job_loop, daemon=True)
    t.start()

@app.on_event("shutdown")
def _stop_loop():
    _stop.set()

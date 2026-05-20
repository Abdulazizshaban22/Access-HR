from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from datetime import datetime, timedelta, timezone
import os
from .ingestors.axis_api import ingest_months

def last_and_current_month():
    now = datetime.now(timezone.utc)
    first_this = now.replace(day=1)
    last_month_end = first_this - timedelta(days=1)
    first_last = last_month_end.replace(day=1)
    ym = lambda d: f"{d.year:04d}-{d.month:02d}"
    return [ym(first_last), ym(first_this)]

def start_scheduler():
    tz = os.getenv("SCHED_TZ", "Asia/Riyadh")
    scheduler = BackgroundScheduler(timezone=tz)
    scheduler.add_job(lambda: ingest_months(last_and_current_month()), CronTrigger(hour=2, minute=10))
    scheduler.start()
    return scheduler

from apscheduler.schedulers.background import BackgroundScheduler

sched = BackgroundScheduler()

def tick():
    # placeholder for periodic jobs (pull KPIs, refresh embeddings, etc.)
    pass

def start():
    sched.add_job(tick, 'interval', minutes=5, id='ai-tick', replace_existing=True, next_run_time=None)
    sched.start()

def shutdown():
    try:
        sched.shutdown(wait=False)
    except Exception:
        pass

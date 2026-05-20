from prometheus_client import Counter, Histogram

REQUEST_LATENCY = Histogram("axis_ai_request_seconds", "Latency of AI endpoints", ["route"])
ANOMALIES_TOTAL = Counter("axis_payroll_anomalies_total", "Total anomalies detected")
FORECAST_RUNS = Counter("axis_payroll_forecast_runs_total", "Total forecast computations")

def inc_anomalies(n: int):
    ANOMALIES_TOTAL.inc(n)

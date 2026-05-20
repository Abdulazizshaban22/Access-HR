from prometheus_client import CollectorRegistry, Gauge, generate_latest, CONTENT_TYPE_LATEST
registry = CollectorRegistry()
engagement_g = Gauge("axis_ai_engagement", "Engagement index (0..1)", registry=registry)
attrition_g = Gauge("axis_ai_attrition_risk", "Attrition risk forecast (0..1)", registry=registry)
burnout_g = Gauge("axis_ai_burnout_risk", "Burnout risk proxy (0..1)", registry=registry)
forecast_mape_g = Gauge("axis_ai_payroll_forecast_mape", "Payroll forecast MAPE (0..1)", registry=registry)

def metrics_bytes():
    return generate_latest(registry), CONTENT_TYPE_LATEST

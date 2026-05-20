# Axis HR Luxe v11.1 — Activation Pack

## OAuth (QuickBooks/Xero/Zoho/SAP)
- Start: `GET /oauth/start?provider=quickbooks&client_id=...&redirect_uri=...&scope=...`
- Exchange: `GET /oauth/exchange?provider=quickbooks&code=...&redirect_uri=...&client_id=...&client_secret=...`
- Refresh: `GET /oauth/refresh?provider=quickbooks&refresh_token=...&client_id=...&client_secret=...`

Set TOKEN/AUTH URLs via env if needed:
```
QB_AUTH_URL, QB_TOKEN_URL
XERO_AUTH_URL, XERO_TOKEN_URL
ZOHO_AUTH_URL, ZOHO_TOKEN_URL
SAP_AUTH_URL, SAP_TOKEN_URL
```

## Precision + Reports
- Payroll uses `decimal.js` to avoid float errors.
- Reports:
  - XLSX: `POST /reports/payroll/xlsx` { rows:[{employeeId,gross,net}] }
  - PDF : `POST /reports/payroll/pdf`  { rows:[...] }

## Web behind Traefik
- Set in compose: `WEB_HOST`, `API_HOST`, `AI_HOST`, `ACME_EMAIL`.
- Reverse proxy terminates TLS via ACME (Let's Encrypt).

## Mobile Geofence + Grace
- Uses `expo-location` + `expo-task-manager` (task: `axis-geofence`).
- Helper `withinGrace(start, now, minutes)` to classify arrival.

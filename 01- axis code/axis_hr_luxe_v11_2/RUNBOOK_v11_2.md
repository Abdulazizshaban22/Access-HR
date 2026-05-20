# Axis HR Luxe v11.2 — PKCE + Themed PDFs + Geofence Events

## OAuth PKCE
- Start URL:
  - `GET /oauth/pkce/start?provider=xero|quickbooks&client_id=...&redirect_uri=...&scope=...`
  - Returns `{ url, code_challenge, code_verifier, method:'S256' }`
- Exchange:
  - `GET /oauth/pkce/exchange?provider=...&code=...&redirect_uri=...&client_id=...&code_verifier=...`
  - Optional `client_secret` for confidential-client fallback.

## Reports (Brand)
- Payroll PDF: `POST /reports/payroll/pdf` with body `{ company:{name,logo?}, rows:[{employeeId,gross,net}] }`
- Leave PDF:   `POST /reports/leave/pdf` with body `{ company:{name,logo?}, rows:[{employeeId,type,from,to,days,status}] }`
- XLSX kept at `POST /reports/payroll/xlsx`

## Attendance
- Mobile clamps region radius to `MAX_GEOFENCE_RADIUS_M` (default 150).
- Background task posts `enter/exit` events to `POST /attendance/event`.
- Server validates grace window and radius.

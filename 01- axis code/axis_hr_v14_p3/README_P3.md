
# Axis HR v14 — P3 Bundle (Automation & Mobile & Integrations)

What’s inside:
- **AI Core scheduler** (background monthly sync) + Slack alert hooks
- **Monitoring**: Prometheus rules, Alertmanager -> Slack, Grafana dashboard JSON
- **Auth (Keycloak + NextAuth)**: `/api/auth/[...nextauth]` and `middleware.ts`
- **OAuth PKCE**: Xero & QuickBooks authorize/callback scaffolds
- **Pages**: `/[locale]/pricing`, `/[locale]/contact`
- **Mobile Expo app**: Background geofencing attendance
- **PDPL Evidence templates**

## Run
- Import `web_patch/` files into your web app and set ENV:
  - KEYCLOAK_ID, KEYCLOAK_SECRET, KEYCLOAK_ISSUER
  - XERO_CLIENT_ID, XERO_REDIRECT_URI, XERO_SCOPES
  - QBO_CLIENT_ID, QBO_REDIRECT_URI, QBO_SCOPES
  - SLACK_WEBHOOK_URL
- For monitoring, mount `monitoring/prometheus_rules.yml` and `monitoring/alertmanager.yml` into your stack.
- For mobile, open `mobile_axis/` with Expo and change HQ coordinates.

## Notes
- Replace in-memory stores with your DB/ORM.
- PKCE flows require secure state storage and token persistence.
- Geofencing precision depends on OS constraints and user settings.

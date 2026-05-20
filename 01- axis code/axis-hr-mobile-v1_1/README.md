
# Axis HR — Mobile v1.1 (Expo/React Native)

Features:
- **Auth (OIDC + PKCE)** via `expo-auth-session` (system browser).
- **Secure tokens** with Expo SecureStore (+ MMKV for fast prefs).
- **Push** via Expo Notifications (FCM/APNs).
- **RBAC/ABAC UI** gating via claims & OPA policies (example Rego).
- **Tabs**: Dashboard, Attendance, Leaves, Requests, Planner (CP-SAT), Minutes (ASR→Summary→Action Items), Payslips, Notifications, Profile.

Env:
- `EXPO_PUBLIC_API_URL=https://api.yourdomain.sa/api`
- `EXPO_PUBLIC_AI_URL=https://ai.yourdomain.sa`

Build:
```bash
npm i -g eas-cli
pnpm i || npm i
eas build -p ios --profile preview
eas build -p android --profile preview
```


# Axis HR — Mobile (Expo/React Native)

## Run
```bash
pnpm i || npm i
pnpm start
```

Set endpoints (create `.env` or pass EAS variables):
- `EXPO_PUBLIC_API_URL=https://api.yourdomain.sa/api`
- `EXPO_PUBLIC_AI_URL=https://ai.yourdomain.sa`

## Build & Submit (EAS)
```bash
pnpm dlx expo install
pnpm dlx eas build -p android --profile production
pnpm dlx eas build -p ios --profile production
pnpm dlx eas submit -p android
pnpm dlx eas submit -p ios
```

## Notes
- RTL enabled via `I18nManager` and i18next.
- Theming uses Oasis colors; supports light/dark via system setting.
- For push notifications: configure FCM/APNs (Expo Notifications).
- For authentication: use Authorization Code + PKCE (RFC 8252) via the in-app browser (no embedded webviews).

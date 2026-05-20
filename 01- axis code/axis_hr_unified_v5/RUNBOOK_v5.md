
# Axis HR — Unified v5 (Production)

## ما الجديد؟
- **نشر إنتاجي كامل** عبر `docker-compose.prod.yml` مع Traefik + Let's Encrypt.
- **Dockerfiles** لـ API (NestJS) و Web (Next.js) مع `output: 'standalone'`.
- **SSO**: قوالب Realm لـ Keycloak (clients: web/api/minio، roles: admin/hr/manager/employee).
- **CI/CD**: GitHub Actions تبني وتدفع صور الويب والـAPI إلى GHCR.
- **Terraform Skeleton**: شبكة VPC كبداية لـ ECS/ALB.

## الإعداد السريع
1) حرّر DNS:
   - `WEB_HOST=hr.example.com`
   - `API_HOST=api.hr.example.com`
   - `MINIO_CONSOLE_HOST=files.hr.example.com`
2) حدّث أسرار Keycloak (`KEYCLOAK_CLIENT_SECRET`) و MinIO (`MINIO_OIDC_SECRET`) و NextAuth (`NEXTAUTH_SECRET`).
3) شغّل الإنتاج:
```bash
cd infra
export WEB_HOST=hr.example.com API_HOST=api.hr.example.com MINIO_CONSOLE_HOST=files.hr.example.com LETSENCRYPT_EMAIL=you@example.com MINIO_OIDC_SECRET=***
docker compose -f docker-compose.prod.yml up -d --build
```
4) حرّك بيانات Prisma ثم أعد تشغيل API:
```bash
docker compose -f docker-compose.prod.yml exec api node node_modules/.bin/prisma migrate deploy
docker compose -f docker-compose.prod.yml exec api node dist/prisma/seed-runner.js || true
```

## ملاحظات أمان
- فعّل **Helmet** في NestJS وأغلق Swagger في الإنتاج. 
- اجعل Keycloak وMinIO خلف HTTPS فقط، وحدّد Redirect URIs بدقة.
- غيّر جميع كلمات المرور الافتراضية (DB/Keycloak/MinIO).

## مراجع سريعة
- Next.js `output: 'standalone'`: يقلّل حجم الصورة ويبسّط التشغيل داخل Docker.
- NextAuth + Keycloak: استخدم Client "confidential" واملأ `issuer/clientId/clientSecret`.
- MinIO + OIDC: اضبط متغيرات `MINIO_IDENTITY_OPENID_*` مع رابط .well-known من Keycloak.
- Traefik + ACME: تفعيل Let's Encrypt تلقائيًا يتطلب بريدًا صحيحًا وDNS موجّهًا.


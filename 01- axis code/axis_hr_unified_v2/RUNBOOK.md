## Axis HR — Unified v1
1) `cd infra && docker compose up -d db redis minio keycloak`
2) `pnpm i`
3) `pnpm -C apps/api prisma:migrate && pnpm -C apps/api seed && pnpm -C apps/api dev`
4) `pnpm -C apps/web dev`
Swagger: http://localhost:3001/api/docs
Sign-in: http://localhost:8080 (realm imported). Create user, assign role, then http://localhost:3000

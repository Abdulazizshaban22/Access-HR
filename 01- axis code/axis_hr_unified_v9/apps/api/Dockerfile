
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache dumb-init
ENV NODE_ENV=production
RUN corepack enable
COPY package.json pnpm-lock.yaml* .npmrc* ./
RUN pnpm fetch

FROM base AS build
COPY . .
RUN pnpm install -r --offline
RUN pnpm build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/prisma ./prisma
RUN pnpm install --prod --offline
EXPOSE 3001
ENTRYPOINT ["dumb-init","--"]
CMD ["node","dist/main.js"]


# --- build stage
FROM node:20-alpine AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml* .npmrc* ./
RUN pnpm fetch
COPY . .
RUN pnpm install -r --offline
RUN pnpm build

# --- run stage
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
# next standalone output
COPY --from=deps /app/.next/standalone ./
COPY --from=deps /app/.next/static ./.next/static
COPY --from=deps /app/public ./public
# default port
EXPOSE 3000
CMD ["node","server.js"]

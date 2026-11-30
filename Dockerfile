# syntax=docker/dockerfile:1
# ---------------------------------------------------------------
# SATUARA frontend (Next.js, output "standalone").
# Image multi-arch: di Mac Apple Silicon otomatis linux/arm64.
#
# PENTING:
# - NEXT_PUBLIC_* ditanam ke bundle saat BUILD → diatur lewat build args.
# - API_KEY & API_PROXY_TARGET dibaca saat RUNTIME oleh src/proxy.ts (server)
#   → diatur lewat environment container, BUKAN build args, sehingga tidak
#   pernah masuk ke layer image maupun bundle browser.
# ---------------------------------------------------------------

ARG NODE_VERSION=22-alpine

# 1) Dependensi (di-cache selama package-lock.json tidak berubah)
FROM node:${NODE_VERSION} AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

# 2) Build
FROM node:${NODE_VERSION} AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Docker selalu memakai backend Go sungguhan (bukan data simulasi).
ARG NEXT_PUBLIC_USE_MOCK=false
ARG NEXT_PUBLIC_API_BASE_URL=
ARG NEXT_PUBLIC_API_CASE=camel
ARG NEXT_PUBLIC_API_TIMEOUT_MS=15000
ARG NEXT_PUBLIC_OAUTH_PROVIDER_NAME=Google
ARG NEXT_PUBLIC_ALLOWED_EMAIL_DOMAINS=ub.ac.id,student.ub.ac.id
ARG NEXT_PUBLIC_WS_URL=
ARG NEXT_PUBLIC_SESSION_COOKIE=satuara_session
ARG NEXT_PUBLIC_DEMO_MODE=true

ENV NEXT_PUBLIC_USE_MOCK=$NEXT_PUBLIC_USE_MOCK \
    NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL \
    NEXT_PUBLIC_API_CASE=$NEXT_PUBLIC_API_CASE \
    NEXT_PUBLIC_API_TIMEOUT_MS=$NEXT_PUBLIC_API_TIMEOUT_MS \
    NEXT_PUBLIC_OAUTH_PROVIDER_NAME=$NEXT_PUBLIC_OAUTH_PROVIDER_NAME \
    NEXT_PUBLIC_ALLOWED_EMAIL_DOMAINS=$NEXT_PUBLIC_ALLOWED_EMAIL_DOMAINS \
    NEXT_PUBLIC_WS_URL=$NEXT_PUBLIC_WS_URL \
    NEXT_PUBLIC_SESSION_COOKIE=$NEXT_PUBLIC_SESSION_COOKIE \
    NEXT_PUBLIC_DEMO_MODE=$NEXT_PUBLIC_DEMO_MODE

RUN npm run build

# 3) Runtime minimal, berjalan sebagai user non-root
FROM node:${NODE_VERSION} AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000

COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

USER node
EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3000/ >/dev/null || exit 1

CMD ["node", "server.js"]

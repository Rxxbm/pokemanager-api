# ==============================================================================
# ESTÁGIO 1: Dependências de Produção (deps)
# ==============================================================================
FROM node:24-alpine AS deps
WORKDIR /app

# OpenSSL é necessário para os engines do Prisma no Alpine Linux
RUN apk add --no-cache openssl

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# ==============================================================================
# ESTÁGIO 2: Compilação e Geração de Artefatos (builder)
# ==============================================================================
FROM node:24-alpine AS builder
WORKDIR /app

RUN apk add --no-cache openssl

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json tsconfig.build.json ./
COPY prisma ./prisma
COPY src ./src

# prisma generate + tsc (tsconfig.build.json) + tsc-alias  ->  dist/
RUN npm run build

# ==============================================================================
# ESTÁGIO 3: Imagem Final de Execução (runner)
# ==============================================================================
FROM node:24-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3333
ENV NPM_CONFIG_UPDATE_NOTIFIER=false

RUN apk add --no-cache openssl

# Copia apenas o estritamente necessário: sem src/, testes ou devDependencies
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/prisma ./prisma
COPY --chown=node:node package.json ./

# Hardening: executa como o usuário não-root nativo da imagem Node
USER node

EXPOSE 3333

# Healthcheck profundo (API + PostgreSQL)
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/health" > /dev/null || exit 1

# 1. Aplica as migrations pendentes  2. Cria o ADMIN inicial (se SEED_ADMIN_* definidas)
# 3. "exec" troca o shell pelo Node (PID 1), que recebe o SIGTERM do graceful shutdown
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main/scripts/seedAdmin.js && exec node dist/main/server.js"]

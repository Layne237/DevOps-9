# ---- deps: install all dependencies (cached while package*.json is unchanged)
FROM node:22-alpine AS deps
# openssl: required by the Prisma query engine on Alpine
RUN apk add --no-cache openssl
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma
RUN npm ci

# ---- build: compile TypeScript
FROM deps AS build
COPY . .
RUN npm run build

# ---- runtime: production dependencies only, non-root user
FROM node:22-alpine AS runtime
RUN apk add --no-cache openssl
ENV NODE_ENV=production
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma
# postinstall runs `prisma generate`; prisma is a runtime dependency for `migrate deploy`
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
USER node
ENV PORT=3001
EXPOSE 3001
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:${PORT}/health || exit 1
# apply pending migrations, then start
CMD ["npm", "run", "start:prod"]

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
RUN npm ci --omit=dev && npm cache clean --force \
  # npm and corepack are not needed at runtime; removing them drops their CVEs
  # (e.g. cross-spawn in the base image's bundled npm) from the scanned image.
  && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
            /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack
COPY --from=build /app/dist ./dist
USER node
ENV PORT=3001
EXPOSE 3001
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:${PORT}/health || exit 1
# apply pending migrations, then start (same as `npm run start:prod`, without npm)
CMD ["sh", "-c", "node_modules/.bin/prisma migrate deploy && exec node dist/main.js"]

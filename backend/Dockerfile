# Stage 1: Build & Prepare
FROM node:22-alpine AS builder

WORKDIR /app

# Install openssl for prisma engine
RUN apk add --no-cache openssl

COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci

COPY tsconfig.json ./
COPY src ./src/

RUN npx prisma generate
RUN npm run build

# Stage 2: Production Runner
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

RUN apk add --no-cache openssl curl

# Ensure working directory is owned by node user
RUN chown -R node:node /app

COPY --chown=node:node package*.json ./
COPY --chown=node:node prisma ./prisma/

# Install production dependencies as node user
USER node
RUN npm ci --only=production && npm cache clean --force

# Copy built application and generated prisma clients from builder
COPY --chown=node:node --from=builder /app/dist ./dist
COPY --chown=node:node --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --chown=node:node --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --chown=node:node docker-entrypoint.sh ./

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:5000/health || exit 1

ENTRYPOINT ["sh", "./docker-entrypoint.sh"]
CMD ["node", "dist/server.js"]

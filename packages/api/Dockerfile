# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root workspace files
COPY package.json package-lock.json ./
COPY tsconfig.base.json ./

# Copy API package files
COPY packages/api/package.json ./packages/api/

# Install all dependencies (including devDependencies for build)
RUN npm ci --workspace=packages/api

# Copy API source
COPY packages/api/ ./packages/api/

# Build TypeScript
RUN cd packages/api && npm run build

# Production stage
FROM node:20-alpine AS production

WORKDIR /app

# Copy root workspace files
COPY package.json package-lock.json ./
COPY tsconfig.base.json ./

# Copy API package.json
COPY packages/api/package.json ./packages/api/

# Install production dependencies only
RUN npm ci --workspace=packages/api --omit=dev

# Copy built output from builder
COPY --from=builder /app/packages/api/dist ./packages/api/dist

# Copy migrations (needed at runtime)
COPY packages/api/src/db/migrations ./packages/api/dist/db/migrations

WORKDIR /app/packages/api

ENV NODE_ENV=production

EXPOSE 3000

CMD ["node", "dist/index.js"]

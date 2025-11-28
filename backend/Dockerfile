# ---- Stage 1: Build dependencies ----
FROM node:22-alpine AS build

WORKDIR /app

# Copy only dependency files first to leverage Docker cache
COPY package*.json ./

# Use npm ci for clean reproducible builds (faster than npm install)
RUN npm ci --only=production

# ---- Stage 2: Runtime image ----
FROM node:22-alpine

# Update apk repositories and install curl (for healthcheck)
RUN apk update && apk add --no-cache curl

# Set environment variables
ENV NODE_ENV=production
ENV PORT=4000 \
    CORS_ALLOWED_ORIGIN="http://localhost:30080"

# Create app directory (non-root user for security)
WORKDIR /app
RUN addgroup -S nodejs && adduser -S nodejs -G nodejs

# Copy node_modules and source from builder
COPY --from=build /app/node_modules ./node_modules
COPY src ./src
COPY package*.json ./

# Expose port
EXPOSE 4000

# Healthcheck (optional)
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD wget -qO- http://localhost:4000/api/health || exit 1

# Run as non-root user
USER nodejs

CMD ["node", "src/server.js"]

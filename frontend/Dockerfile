# ---- Stage 1: Build React app ----
FROM node:22-alpine AS build

WORKDIR /app

# Copy dependency files first (for better caching)
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy rest of source code
COPY . .

# Build production assets
RUN npm run build

# ---- Stage 2: Serve with Nginx ----
FROM nginx:alpine

# Install bash
RUN apk update && apk add bash

# Copy built assets from the previous stage
COPY --from=build /app/dist /usr/share/nginx/html

# Copy optional custom nginx config (if you want to handle routing)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose HTTP port
EXPOSE 80

# Healthcheck for production (optional)
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD curl --fail http://localhost || exit 1

COPY docker-entrypoint.sh /usr/local/bin
RUN chmod u+x /usr/local/bin/docker-entrypoint.sh

# Start Nginx
ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]

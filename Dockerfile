FROM node:20-alpine AS dependencies

LABEL maintainer="Golden Raspberry Awards API Team"
LABEL description="Golden Raspberry Awards API - Enterprise Edition"
LABEL version="1.1.0"


WORKDIR /app

RUN apk add --no-cache dumb-init

COPY package*.json ./

RUN npm ci --only=production && npm cache clean --force

#---
    
FROM node:20-alpine AS build

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including dev)
RUN npm ci

# Copy source code
COPY . .

# Run tests to ensure build quality
RUN npm test

#---
FROM node:20-alpine AS production

RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodeuser -u 1001

RUN apk add --no-cache dumb-init curl

WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules

COPY --chown=nodeuser:nodejs src ./src
COPY --chown=nodeuser:nodejs data ./data
COPY --chown=nodeuser:nodejs package*.json ./

RUN mkdir -p logs && chown -R nodeuser:nodejs logs

USER nodeuser

EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000
ENV CACHE_ENABLED=true
ENV RATE_LIMIT_ENABLED=true

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/api/health || exit 1

ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["node", "src/server.js"]
# Stage 1: Build
FROM node:18-alpine AS builder

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install --omit=dev

COPY . .

# Stage 2: Production
FROM node:18-alpine

WORKDIR /usr/src/app

COPY --from=builder /usr/src/app ./

# Create logs directory
RUN mkdir -p logs && chown -R node:node logs

USER node

EXPOSE 5000

CMD ["node", "server.js"]

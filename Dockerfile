# Stage 1: Build React frontend
FROM node:20-alpine AS frontend-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

# Stage 2: Express server
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY server/package*.json ./
RUN npm install --omit=dev

COPY server/ ./

# Copy React build into public directory that Express serves
COPY --from=frontend-build /app/client/build ./public

EXPOSE 3000
CMD ["node", "src/index.js"]

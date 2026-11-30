# Production image for the KulinerKita API.
# Works on any container host (Railway, Zeabur, Back4app, Fly.io, etc.).
# The API listens on $PORT (provided by the platform) and uses the built-in
# node:sqlite module, so Node 22+ is required.
FROM node:22-alpine

WORKDIR /app/server

COPY server/package.json ./
RUN npm install --omit=dev

COPY server/ ./

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "server.js"]

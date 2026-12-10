FROM node:24-bookworm-slim AS api
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY backend ./backend
COPY migrations ./migrations
COPY icons ./icons
COPY *.js *.mjs *.html *.css *.webmanifest ./
USER node
EXPOSE 8000
CMD ["node", "server.mjs"]

FROM api AS worker
USER root
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-pil poppler-utils tesseract-ocr tesseract-ocr-eng && rm -rf /var/lib/apt/lists/*
USER node
CMD ["node", "backend/worker.mjs"]

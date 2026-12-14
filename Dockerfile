FROM node:24-bookworm-slim AS frontend
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend ./frontend
COPY vite.config.mjs tsconfig.json ./
RUN npm run typecheck && npm run build:react \
    && mkdir -p /app/dist/pdf-runtime \
    && cp node_modules/pdfjs-dist/build/pdf.min.mjs /app/dist/pdf-runtime/pdf.min.mjs \
    && cp node_modules/pdfjs-dist/build/pdf.worker.min.mjs /app/dist/pdf-runtime/pdf.worker.min.mjs \
    && cp node_modules/pdf-lib/dist/pdf-lib.min.js /app/dist/pdf-runtime/pdf-lib.min.js \
    && cp node_modules/@pdf-lib/fontkit/dist/fontkit.umd.min.js /app/dist/pdf-runtime/fontkit.umd.min.js \
    && cp -R node_modules/pdfjs-dist/cmaps /app/dist/pdf-runtime/cmaps \
    && cp -R node_modules/pdfjs-dist/standard_fonts /app/dist/pdf-runtime/standard_fonts

FROM node:24-bookworm-slim AS api
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY backend ./backend
COPY migrations ./migrations
COPY icons ./icons
COPY *.js *.mjs *.html *.css ads.txt ./
COPY --from=frontend /app/dist/react-shell.js ./dist/react-shell.js
COPY --from=frontend /app/dist/pdf-runtime ./dist/pdf-runtime
USER node
EXPOSE 8000
CMD ["node", "server.mjs"]

FROM api AS worker
USER root
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-pil poppler-utils tesseract-ocr tesseract-ocr-eng && rm -rf /var/lib/apt/lists/*
USER node
CMD ["node", "backend/worker.mjs"]

FROM python:3.12-slim-bookworm AS ai
WORKDIR /app
COPY requirements-ai.txt ./
RUN pip install --no-cache-dir --index-url https://download.pytorch.org/whl/cpu torch==2.6.0 \
    && pip install --no-cache-dir -r requirements-ai.txt \
    && useradd --uid 10001 --create-home kai-ai \
    && mkdir /models \
    && chown kai-ai:kai-ai /models
COPY backend/ai_service.py ./backend/ai_service.py
ENV HF_HOME=/models HF_HUB_DISABLE_TELEMETRY=1
USER kai-ai
EXPOSE 8001
CMD ["python", "backend/ai_service.py"]

FROM node:24-bookworm-slim AS frontend
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend ./frontend
COPY vite.config.mjs vite.pdf-runtime.config.mjs vite.document-editor.config.mjs tsconfig.json page-routes.mjs ./
RUN npm run typecheck && npm run build:react && npm run build:pdf-runtime && npm run build:document-editor \
    && mkdir -p dist/pdf-runtime/cmaps dist/pdf-runtime/standard_fonts \
    && cp node_modules/pdfjs-dist/build/pdf.worker.min.mjs dist/pdf-runtime/ \
    && cp node_modules/@pdf-lib/fontkit/dist/fontkit.umd.min.js dist/pdf-runtime/ \
    && cp -R node_modules/pdfjs-dist/cmaps/. dist/pdf-runtime/cmaps/ \
    && cp -R node_modules/pdfjs-dist/standard_fonts/. dist/pdf-runtime/standard_fonts/

FROM node:24-bookworm-slim AS api
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY backend ./backend
COPY migrations ./migrations
COPY icons ./icons
COPY *.js *.mjs *.html *.css ads.txt ./
COPY --from=frontend /app/dist/react-shell.js ./dist/react-shell.js
COPY --from=frontend /app/dist/pdf-runtime.js ./dist/pdf-runtime.js
COPY --from=frontend /app/dist/document-editor.js ./dist/document-editor.js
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

FROM python:3.12-slim-bookworm AS docproc
WORKDIR /app
ENV DOC_PROCESSOR_DATA=/data PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
RUN apt-get update && apt-get install -y --no-install-recommends fontconfig fonts-liberation qpdf \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --uid 10002 --create-home kai-docproc \
    && mkdir -p /data \
    && chown kai-docproc:kai-docproc /data
COPY backend/docproc/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/docproc/app.py ./app.py
USER kai-docproc
EXPOSE 8002
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8002", "--workers", "1"]

FROM docproc AS docproc-ocr
USER root
COPY backend/docproc/requirements-ocr.txt ./
RUN pip install --no-cache-dir -r requirements-ocr.txt
ENV PADDLE_HOME=/models
RUN mkdir -p /models \
    && python -c "from paddleocr import PaddleOCR; PaddleOCR(use_doc_orientation_classify=True, use_doc_unwarping=False, use_textline_orientation=True)" \
    && chown -R kai-docproc:kai-docproc /models
USER kai-docproc

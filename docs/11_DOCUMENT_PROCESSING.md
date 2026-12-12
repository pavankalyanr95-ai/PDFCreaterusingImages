# 11 — Document processing workflows

## Browser-only workflows

The browser app is served from `index.html`; `app.js` connects controls and coordinates lazy loading/conversion. `pdf-tools.js` and `pdf-preview-editor.js` provide PDF operations and previews. Word conversion uses Mammoth for DOCX-to-HTML, `docx` for export and JSZip for document package handling; PDF.js parses/renders PDFs. OCR uses the `KaiOcr` API from `ocr.js`, which creates one English Tesseract worker, queues recognition, reports recognition progress and terminates an idle worker after a delay.

The font manager includes a checked-in snapshot of all 1,961 families in the public Google Fonts catalog. `npm run fonts:update` refreshes the metadata from Google before a release; the app does not fetch the catalog dynamically. When importing Word or PDF files for conversion, the app reads their font-family metadata locally, matches recognizable Google Fonts names (including common PDF subset/style suffixes), and downloads only matching font faces/subsets for the preview. Document text is not sent to Google. Generated DOCX files reference Google font family names, but newly downloaded Google fonts are not embedded in those DOCX files; recipients need the font installed or available in their editor. Unmatched fonts and unsupported formats use the existing fallback behavior.

The browser workflow is deliberately local: selected files are handled in browser memory/object URLs; preview edits remain in the page; outputs are downloaded or passed to the browser print dialog. CDN availability and document-specific fidelity are limitations. Do not describe PDF-to-Word as exact layout preservation: editable extraction and visual page-image modes have different tradeoffs.

Generated file downloads include an optional **Optimize and download** action. It rebuilds PDFs with compressed object streams, re-encodes supported images, recompresses Office/ZIP packages, or places text outputs in a compressed ZIP. It keeps the original download, creates a second file only when the result is smaller, and reports the measured size change. PDF optimization preserves selectable content; stronger image-based compression remains a separate opt-in mode because it rasterizes pages. Image re-encoding may reduce JPEG quality. The action and its processing stay in the browser, though first use may load PDF-lib or JSZip from jsDelivr. Files saved through the browser's print-to-PDF dialog are not accessible to the app for automatic optimization; use the PDF compression tool on that saved file.

The homepage displays the available conversion, editing, PDF utility, text/voice and JSON workspaces as selectable cards. Choosing a card opens that feature; the **All tools** header button returns to the homepage. Word-to-Word accepts `.docx` files, previews editable content, then validates the exported Office package before downloading it with the DOCX media type. Word-to-PDF remains a separate print-to-PDF workflow.

The PDF utilities workspace has its own feature menu. Each operation opens a focused tool view. Additional local tools render PDF pages to JPG or PowerPoint, collect selectable text into Excel/Markdown, export basic slide/cell text to PDF, sign pages, add page numbers, crop, compare selectable text, run English OCR, repair readable pages as images, unlock with a user-supplied password by rendering to images, and run a sequence of local PDF workflow steps. These advanced conversions enforce 100 MB per-file and 100-page PDF limits. PptxGenJS, SheetJS, JSZip, PDF.js and PDF-lib are loaded from their existing/on-demand CDN endpoints; internet access is required for those libraries. Compression offers a content-preserving object rebuild and an opt-in image mode that is used only when it reduces file size; image mode rasterizes text and vectors. Other conversions have fidelity limits stated in their UI. HTML input is sanitized and previewed in a script-disabled sandbox before browser print-to-PDF.

AI summarization and translation use Transformers.js with quantized 8-bit ONNX inference in the browser: DistilBART summarization and M2M100 translation across 37 selectable languages. The browser downloads the Transformers.js runtime from jsDelivr and model weights from Hugging Face, then caches models in browser storage when supported. This requires an internet connection and substantial free storage on first use; inference can still be slow on low-resource/mobile devices. Model downloads are not document uploads: PDF text extraction and inference remain in the browser, and no document text is sent to either host. These tools support selectable PDF text only, cap input at 60,000 characters for summarization and 30,000 for translation, and require OCR first for scanned pages. Smaller input chunks reduce the chance of source text being truncated by model token limits; translation output remains subject to model quality and supported language coverage. Results are downloadable as plain text, not rewritten PDF files. PDF/A conversion is likewise not claimed: this browser workflow does not embed and validate the archival profile and color/font requirements needed for compliance.

## Account-backed server job flow

1. `POST /api/files` accepts raw PDF/JPEG/PNG bytes with a URL-encoded name. `validateUpload()` in `backend/processing.mjs` decodes/NFC-normalizes the name, rejects path/control characters, checks non-empty/16 MiB bounds and validates MIME against magic bytes.
2. `lockAccount()` serializes quota usage. `insertFile()` stores bytes in `user_files.content` after per-user quota check; upload counters and audit event are written transactionally.
3. `POST /api/jobs` checks supported kind, UUID, owner, MIME compatibility and at most ten queued/running jobs for the user. It stores a queued row.
4. `claim()` in `backend/worker.mjs` atomically claims the oldest job with `FOR UPDATE SKIP LOCKED`, increments attempts and sets a UUID lease.
5. Worker reads the owner-matched input bytes, creates a private temporary directory and runs `backend/converter.py` via `python3` with a deadline, heartbeat and process-group cancellation.
6. Converter outputs progress lines, checks PDF pages (1–100), image dimensions (25 MP limit), output bytes (16 MiB), and ensures extracted/OCR text is nonempty. It uses `pdfinfo`, `pdftotext`, `pdftoppm`, Tesseract or Pillow depending on input and conversion kind.
7. `finish()` verifies lease ownership, locks owner quota, stores result as a user file, sets `completed`/100%, updates usage and audit data. Failures are normalized to safe user-facing messages.
8. Workspace retrieves owner-scoped jobs/files and polls while jobs are active. Download endpoint returns only the current user's file as attachment with restrictive CSP. `studio.js` renders native `<progress>` and cancel/retry actions.
9. Worker removes the attempt directory in `finally`; periodic `cleanScratch()` removes old matching worker directories. Expired worker leases are requeued until attempt limit, then marked failed.

Supported server kinds (`backend/processing.mjs`): `pdf-text` PDF→text; `ocr-text` PDF/JPEG/PNG→English text; `image-pdf` JPEG/PNG→PDF; `image-png` JPEG/PNG→PNG. Upload types and outputs are not a general document-conversion API.

## Scope and known constraints

- Server PDF OCR is English only, bounded to 100 pages and processing timeout configured by `JOB_TIMEOUT_SECONDS`.
- Max input/output size is 16 MiB; image processing rejects above 25 megapixels. These controls are not a complete malware scanning/sandboxing system.
- PDF password unlocking, complex table extraction, faithful font/layout reconstruction, Word server conversion and arbitrary format conversion are not provided by the worker.
- Browser processing progress can be more granular for OCR than server conversion; server progress is persisted and polled, not pushed.
- On delete, an active input file cannot be deleted until its job is cancelled. Retry is bounded by the schema's three-attempt maximum.
- Conversion animations are separate from conversion logic; there is no dedicated cartoon popup/chase loader.

## Exceptions and validation

Upload validation and limits are in `backend/processing.mjs`; converter errors are reduced to allowlisted messages in `backend/worker.mjs`. Python subprocess stderr is not sent to users. API errors use HTTP status/message handling in `server.mjs`; unexpected 5xx returns a generic message, with server-side console logging. Browser conversion libraries and OCR recognition can fail due to unavailable CDN, browser memory, unsupported inputs or library parsing.

## Test coverage

`tests/processing.test.mjs` checks upload signatures/names, generates image/PDF conversions when the dependencies exist, and tests queue ownership/lifecycle/quota under PostgreSQL. Integration OCR checks are skipped when required binaries are absent. Tests were not executed here due to missing Node/npm.

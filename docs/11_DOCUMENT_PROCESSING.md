# 11 — Document processing workflows

## Browser-only workflows

The browser app is served from `index.html`; `app.js` connects controls and coordinates lazy loading/conversion. `pdf-tools.js` and `pdf-preview-editor.js` provide PDF operations and previews. Word conversion uses Mammoth for DOCX-to-HTML, `docx` for export and JSZip for document package handling; PDF.js parses/renders PDFs. OCR uses the `KaiOcr` API from `ocr.js`, which creates one English Tesseract worker, queues recognition, reports recognition progress and terminates an idle worker after a delay.

The font manager includes a checked-in snapshot of all 1,961 families in the public Google Fonts catalog. `npm run fonts:update` refreshes the metadata from Google before a release; the app does not fetch the catalog dynamically. When importing Word or PDF files for conversion, the app reads their font-family metadata locally, matches recognizable Google Fonts names (including common PDF subset/style suffixes), and downloads only matching font faces/subsets for the preview. Document text is not sent to Google. Generated DOCX files reference Google font family names, but newly downloaded Google fonts are not embedded in those DOCX files; recipients need the font installed or available in their editor. Unmatched fonts and unsupported formats use the existing fallback behavior.

The browser workflow is deliberately local: selected files are handled in browser memory/object URLs; preview edits remain in the page; outputs are downloaded or passed to the browser print dialog. Image-to-PDF crop analysis caches the decoded source image for subsequent crop-preview updates and PDF generation, avoiding repeated file decoding. Image-to-Word offers two outputs: **Word image** places each selected image on its own full-page DOCX section; **Create Word (OCR)** recognizes English text locally and creates editable text paragraphs, estimating left indentation, font size and vertical spacing from OCR line positions. Both honor accepted perspective crops. OCR text/layout are approximate and must be reviewed; handwriting, low-quality images, columns and complex layouts may be recognized or positioned incorrectly. JPEG/PNG bytes are kept intact for the image-preserving export when no crop is applied; other decoded formats and cropped pages are encoded as supported Word images.

PDF-to-Word defaults to **Keep page appearance**, which renders every PDF page (including blank pages) as a full-page image in Word and preserves its visual appearance without making page text editable. Choose **Editable text** to extract and edit text, or **OCR scanned pages** to recognize printed English text; these modes reconstruct content and may change layout, fonts, tables, or spacing. PDF page images are fit to the page without stretching. Visual conversion is still constrained by browser rendering, Word page sizing, memory, and image resolution; it is not a byte-for-byte PDF embedding or a promise of identical pagination across Word applications.

The **Edit PDF** utility keeps its original single-line replacement and also offers **Edit all page text in place**. This mode exposes the page's extractable horizontal text items for direct inline editing; switch pages with the page selector to continue through the document. Text remains at its original page coordinates, so this is not Word-style reflow. Longer text can be reduced to fit its original area. Scanned/image-only text, rotated text, and non-text objects cannot be edited in this mode. Export applies visual white overlays and leaves original PDF text underneath, so it is not secure redaction.

The homepage displays the available conversion, editing, PDF utility, text/voice and JSON workspaces as selectable cards. Choosing a card opens that feature; the **All tools** header button returns to the homepage. Word-to-Word accepts `.docx` files, previews editable content, then validates the exported Office package before downloading it with the DOCX media type. Word-to-PDF remains a separate print-to-PDF workflow.

The PDF utilities workspace has its own feature menu. Each operation opens a focused tool view. Additional local tools render PDF pages to JPG or PowerPoint, collect selectable text into Excel/Markdown, export basic slide/cell text to PDF, sign pages, add page numbers, crop, compare selectable text, run English OCR, repair readable pages as images, unlock with a user-supplied password by rendering to images, and run a sequence of local PDF workflow steps. These advanced conversions enforce 100 MB per-file and 100-page PDF limits. PptxGenJS, SheetJS, JSZip, PDF.js and PDF-lib are loaded from their existing/on-demand CDN endpoints; internet access is required for those libraries. Conversions have fidelity limits stated in their UI; image reconstruction drops text selection and forms. HTML input is sanitized and previewed in a script-disabled sandbox before browser print-to-PDF.

From **All tools → PDF utilities**, open **AI summarizer** and choose either **PDF file** (selectable text) or **Enter or paste text**. Summaries accept up to 30,000 characters from either source and are split into smaller model-sized requests. Choose **Translate PDF** for a PDF with selectable text, select its language and a target language from the 38 supported languages, including Telugu; translations accept up to 20,000 characters. For a scanned PDF, use a copy with a searchable text layer. Give consent before sending text to the configured AI service; a selected PDF file itself remains on the device. The public Cloudflare deployment uses Workers AI. The self-hosted Node API can use the private Python service for these tasks.

From **All tools → Resume builder**, choose a resume PDF with selectable text. Review and edit the extracted text, highlight a passage, choose a destination such as **Experience**, and select **Add text to section**. With no selection, the builder appends the entire reviewed text. Each addition appears in the live preview and can be edited before export. The optional AI assistant sends selected resume content after consent. It excludes the dedicated name, email, phone and location fields. Review imported passages for contact details before adding them to a section used for AI feedback. Resume AI is served by the Cloudflare Functions/Worker adapter and requires its Workers AI binding. Check AI results for accuracy and do not send confidential text. PDF/A conversion is likewise not claimed: this browser workflow does not embed and validate the archival profile and color/font requirements needed for compliance.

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

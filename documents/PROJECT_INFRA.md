> This document is the primary technical navigation and architecture reference for KAI Studio. Before investigating or modifying application functionality, consult this document to identify relevant features, source files, functions, dependencies, line ranges and tests. Read only the relevant sections and source files unless broader investigation is necessary. Update this document whenever application functionality or infrastructure changes.

# KAI Studio — Project infrastructure

## Metadata

- **Last Updated:** 2026-12-17
- **Indexed Git Commit:** generated below; it identifies the base revision, while the index includes current working-tree content.
- **Index Schema Version:** generated below.
- **Source Index Status:** generated source-content fingerprint and freshness result below.
- **Evidence policy:** status describes implemented source/configuration. Runtime and test verification are stated separately; a route or navigation tile alone does not establish a working feature.

## Quick navigation

| Topic | Go to |
|---|---|
| Project identity, stack and limitations | [Overview](#project-overview) |
| Implemented tools and stable IDs | [Feature lookup](#feature-lookup) |
| File, function and dependency navigation | [Generated source index](#generated-source-index-do-not-edit-by-hand) |
| Shared functions and regression boundaries | [Shared services](#shared-functionality-and-regression-boundaries) |
| Data-flow and architecture diagrams | [Architecture](#architecture) |
| API, database, environment and deployment | [Infrastructure](#api-database-and-infrastructure) |
| Tests and commands | [Test mapping](#test-mapping-and-commands) |
| Updating and checking this index | [Index maintenance](#index-maintenance) |
| Architectural changes | [Recent change history](#recent-change-history) |

## Project overview

**Application:** KAI Studio (`package.json` name `kai-studio`, version `1.0.0`).  
**Purpose:** browser-local PDF, image, document, text and developer tools, with an optional self-hosted account workspace and asynchronous document-processing backend.  
**Frontend:** HTML/CSS and browser JavaScript modules; React 19 + TypeScript provides the page/tool navigation shell, bundled by Vite. Existing conversion/editor workflows remain largely framework-free browser modules.
**Backend:** Node.js 22.13+ and Express 4. Optional self-host deployment uses PostgreSQL 17, a Node queue worker, Python document conversion services, Nginx and Docker Compose.
**Database:** PostgreSQL migrations `migrations/001_identity.sql` and `migrations/002_processing.sql`; no Redis or object-storage service is configured. Account file bytes are stored in PostgreSQL.
**Authentication:** optional email/password with emailed OTP verification/reset, Google OIDC, optional Apple OIDC, database-backed opaque sessions, CSRF/origin checks and role checks. OAuth/email services require operator configuration.
**Browser-side processing:** local in-memory File/Blob processing; the bundled PDF.js/pdf-lib runtimes are reused by the PDF editor and browser PDF utilities without a CDN dependency. Other format converters and OCR engines/data may load from configured CDNs. Browser permissions/network availability may affect camera, microphone, fonts, OCR and conversions.
**Cloudflare:** `wrangler.jsonc` deploys the static build plus `cloudflare-worker.mjs`, an `ASSETS` binding, `/api/ai/*` routing and Workers AI binding `AI`. This is not the self-hosted account API. `functions/api/ai/[[path]].js` is a Cloudflare Pages-style handler source, while the active Wrangler config uses the Worker entrypoint. No public tunnel is created by the indexer or CI.
**GitHub integration/CI:** `.github/workflows/platform.yml` runs Node, browser, OCR, PostgreSQL and Compose checks; tagged releases publish API/worker images to GHCR. It does not deploy the hosted application or start a public Cloudflare tunnel.
**Local development:** `npm ci`; `npm run preview` builds and serves browser tools at `127.0.0.1:8001`; `npm start` starts the API only and needs configured services. Full account/worker workflows use the documented Docker Compose or native setup.
**Production environments:** public browser tools use the configured Cloudflare Worker. The account API, database, conversion worker, and optional ONLYOFFICE/document processor are separate self-hosted services. Deployment/configuration is not inferred from source alone.
**Entry points:** `index.html` (public tools), `frontend/main.tsx` (React navigation), `app.js` (browser tools orchestration), `studio.html`/`studio.js` (account workspace), `server.mjs` (Express), `backend/worker.mjs` (job worker), `cloudflare-worker.mjs` (Cloudflare Worker), `backend/docproc/app.py` (optional private document processor).
**Environment variables:** names and purposes are in [README environment reference](../README.md#environment-and-secret-settings), `.env.example`, `compose.yaml`, `ops/local-defaults.mjs` and their consumers. Secret values must remain in secret files/operator configuration and never in this document. The indexing script does not read or index `.env` files.

### Implemented, partial, proposed and unavailable

- **Implemented in source:** browser PDF tools, document/image conversion and editing, font manager, text/voice tools, JSON comparison, resume builder, local previews/exports/downloads, optional account/API/worker features, and static/Compose deployment configuration.
- **Partially implemented or environment-dependent:** backend account and conversions require a deployed/configured API, database, worker and relevant system tools; ONLYOFFICE editing is optional and its live services require configuration; AI calls require the relevant Workers AI or private service binding and consent; OCR requires browser or host-side OCR data/tools.
- **Explicitly unavailable:** standards-compliant PDF/A output. The PDF/A route is an explanatory status view; it does not convert the file. Target-size settings do not guarantee every output format meets the requested size.
- **Planned/placeholders:** AI, Data, Developer and Automation workspace studio tiles do not provide the represented services; subscriptions are plan records without billing. See `docs/17_FUTURE_FEATURES.md`.
- **Known limitations:** browser document reconstruction is heuristic; structured PDF export rebuilds searchable text but does not retain source page images, logos, vector artwork or page backgrounds. It reuses original font bytes or exact Base-14 faces when available and blocks export when required glyphs, licensing or exact font resources cannot be resolved; PDF visual overlays are not secure redaction; OCR and text/layout conversion require review; PDF-to-Excel and office conversions have limited fidelity; account workspace features are unavailable in browser-only preview; there is no Redis, real-time job push, billing, monitoring stack or automatic production deployment.

## Feature lookup

Feature IDs are permanent identifiers; retain them when files or routes move. Detailed behavioral caveats are in `docs/04_IMPLEMENTED_FEATURES.md`, the linked source mappings and tests. Exact file, symbol, import and dependency mappings with line ranges are in [PROJECT_SOURCE_INDEX.md](PROJECT_SOURCE_INDEX.md).

| Feature ID | Feature / sub-feature | Status | Route / UI entry | Primary source and symbol navigation | Relevant tests |
|---|---|---|---|---|---|
| APP-SHELL-001 | React tool launcher and page routing | Implemented | `/`, tool paths | `frontend/main.tsx`, `frontend/ToolCards.tsx`, `page-routes.mjs` | `tests/react-shell.test.mjs`, `tests/page-routes.test.mjs`, `e2e/tool-routes.spec.mjs` |
| IMG-DOC-001 | Image to Document, camera, crop/reorder, PDF and image-DOCX | Implemented in source | `/tools/image-to-document` (`/tools/images-to-pdf` compatibility) | `app.js`, `image-ocr-word-core.mjs`, `document-crop-core.mjs` | `tests/image-word.test.mjs`, `e2e/image-to-document.spec.mjs` |
| IMG-DOC-OCR-001 | Image OCR review and editable OCR exports | Implemented in source; OCR data/network dependent | Image to Document | `app.js`, `ocr.js`, `image-ocr-word-core.mjs` | `tests/image-word.test.mjs`, `e2e/image-to-document.spec.mjs` |
| WORD-PDF-001 | Word to PDF preview/print | Implemented in source | `/tools/word-to-pdf` | `app.js`, `text-converter.js` | `e2e/document-workflows.spec.mjs` |
| PDF-WORD-001 | PDF to Word: appearance, text and OCR modes | Implemented in source | `/tools/pdf-to-word` | `app.js`, `pdf-to-word-core.mjs`, `ocr.js` | `tests/pdf-to-word.test.mjs`, `e2e/document-workflows.spec.mjs` |
| WORD-EDIT-001 | Word to Word editing and export | Implemented in source | `/tools/edit-word` | `app.js`, `frontend/document-editor.ts`, `text-converter.js` | `e2e/document-workflows.spec.mjs` |
| PDF-EDIT-001 | Browser-first structured PDF editor with optional self-hosted reconstruction | Original PDF is the initial view; untouched/default structured export preserves source bytes; edited source-page, page-management and reconstructed exports have documented fidelity limits | `/tools/pdf/edit` | `pdf-preview-editor.js`: `initializeStructuredPdfDocument`, `selectStructuredPdfMode`, `saveStructuredPdf`, `exportStructuredPdf`, `exportEditedPdfPreview`, `exportStructuredDocx`, `applyDirectPdfReplacementsToDocument`, `applyPdfPageOrder`, `insertBlankPdfPage`, `movePdfPage`, `deletePdfPage`, `recordPdfPreviewHistory`, `restorePdfPreviewHistory`, `downloadStructuredArtifact`; `pdf-document-model.mjs`: `reconstructPdfDocument`; `frontend/document-editor.ts`: Tiptap mount/exporters; `document-download-service.js`: `prepare`/`download`; optional API in `pdf-word-editor.js`: `renderPdfWordAnalysis`; Python metadata in `backend/docproc/app.py`: `analyze_pdf`, `inspect_embedded_font`, `normalized_pdf_font_name` | `tests/pdf-document-model.test.mjs`, `tests/document-download-service.test.mjs`, `tests/cloudflare-ai.test.mjs`, `tests/docproc.test.py`, `e2e/pdf-editor.spec.mjs` |
| PDF-DIRECT-EDIT-001 | Source-page fixed-position edits/forms, page insertion/deletion/reordering, plus separately selected experimental structured paragraph editing and reflow export | Browser-local source-page overlays preserve original PDF resources but leave original text underneath; direct edits cannot reflow. Blank pages inherit selected page dimensions; page changes are undoable and original-page edits follow their page through ordering. The last page cannot be deleted. Alternative font selection and explicit font-size reductions are honored while preserving other source formatting. Wider replacements keep the selected size and wrap within available space in original-page mode; missing-glyph errors also remain in that mode. PDF.js font bytes and reusable status are retained together; if the source face cannot load for replacement preview, application requires an explicit font choice rather than silently displaying a fallback | `/tools/pdf/edit`, `/tools/pdf/forms` | `pdf-tools.js` dispatches to `pdf-preview-editor.js`; `pdf-preview-editor.js`: `refreshPdfPageControls`, `updatePdfPageManagerControls`, `renderPdfEditPage`, `renderPdfPageOrderThumbnails`, `applyPdfPageOrder`, `insertBlankPdfPage`, `movePdfPage`, `deletePdfPage`, `loadPdfPreviewSourceFont`, `createPdfFontAppearance`; source and structured edit modes in `pdf-preview-editor.js`; document model in `pdf-document-model.mjs`; editing/export in `frontend/document-editor.ts`; page manager and mode UI in `index.html`; validated artifact service in `document-download-service.js` | `tests/pdf-preview-full-edit.test.mjs`, `tests/pdf-document-model.test.mjs`, `tests/font-manager.test.mjs`, `tests/document-download-service.test.mjs`, `e2e/pdf-editor.spec.mjs` |
| PDF-MERGE-001 | Merge PDFs and reorder input files | Implemented in source | `/tools/pdf/merge` | `pdf-tools.js`: `mergePdfs`, `renderMergePdfFiles`, `moveMergePdf` | `tests/pdf-tools-navigation.test.mjs`, `e2e/pdf-utilities.spec.mjs` |
| PDF-SPLIT-001 | Split PDF by page ranges | Implemented in source | `/tools/pdf/split` | `pdf-tools.js`: `splitPdf`, `parsePdfPageGroups` | `e2e/pdf-utilities.spec.mjs` |
| PDF-REORDER-001 | Reorder PDF pages | Implemented in source | `/tools/pdf/reorder` | `pdf-tools.js`: `organizePdfPages`, `processManagedPdf` | `e2e/pdf-utilities.spec.mjs` |
| PDF-ROTATE-001 | Rotate PDF pages | Implemented in source | `/tools/pdf/rotate` | `pdf-tools.js`: `rotatePdfPages`, `processManagedPdf` | `e2e/pdf-utilities.spec.mjs` |
| PDF-REMOVE-001 | Remove PDF pages | Implemented in source | `/tools/pdf/remove` | `pdf-tools.js`: `removePdfPages`, `processManagedPdf` | `e2e/pdf-utilities.spec.mjs` |
| PDF-EXTRACT-001 | Extract PDF pages | Implemented in source | `/tools/pdf/extract` | `pdf-tools.js`: `extractPdfPages`, `processManagedPdf` | `e2e/pdf-utilities.spec.mjs` |
| PDF-COMPRESS-001 | Best-effort structural or image-based PDF compression with selectable image quality | Implemented in source; not guaranteed smaller; image mode rasterizes content | `/tools/pdf/compress` | `index.html` compression controls; `pdf-tools.js`: `compressPdf`, `convertPdfToPdf` | `tests/pdf-tools-navigation.test.mjs`, `e2e/pdf-utilities.spec.mjs` |
| PDF-RESIZE-001 | PDF page resize and paper size selection | Implemented in source | `/tools/pdf/resize` | `pdf-tools.js`: `resizePdfPages`; `document-size-core.mjs` | `e2e/pdf-utilities.spec.mjs` |
| PDF-WATERMARK-001 | Text watermark | Implemented in source | `/tools/pdf/watermark` | `pdf-tools.js`: `watermarkPdf`, `convertPdfToPdf` | `e2e/pdf-utilities.spec.mjs` |
| PDF-FLATTEN-001 | Rasterize/flatten PDF pages | Implemented in source; quality/size tradeoff | `/tools/pdf/flatten` | `pdf-tools.js`: `flattenPdf`, `loadPdfJsForTools`; uses the bundled PDF runtimes | `e2e/pdf-utilities.spec.mjs` |
| PDF-TO-PPTX-001 | PDF to PowerPoint (one page image per slide) | Implemented in source | `/tools/pdf/pdf-to-pptx` | `pdf-advanced-tools.js`: `convertPdfToPowerPoint` | `e2e/pdf-utilities.spec.mjs` |
| PDF-TO-EXCEL-001 | Selectable PDF text to workbook rows | Implemented in source; table cleanup may be needed | `/tools/pdf/pdf-to-excel` | `pdf-advanced-tools.js`: `convertPdfToExcel` | `e2e/pdf-utilities.spec.mjs` |
| PPTX-TO-PDF-001 | PowerPoint slide text to PDF | Implemented with layout limitations | `/tools/pdf/pptx-to-pdf` | `pdf-advanced-tools.js`: `convertPresentationToPdf` | `e2e/pdf-utilities.spec.mjs` |
| XLSX-TO-PDF-001 | Workbook cell values to PDF | Implemented with formatting limitations | `/tools/pdf/xlsx-to-pdf` | `pdf-advanced-tools.js`: `convertWorkbookToPdf` | `e2e/pdf-utilities.spec.mjs` |
| PDF-TO-JPG-001 | Render PDF pages to JPG ZIP | Implemented in source | `/tools/pdf/pdf-to-jpg` | `pdf-advanced-tools.js`: `convertPdfToJpg` | `e2e/pdf-utilities.spec.mjs` |
| PDF-SIGN-001 | Draw and place a visual signature | Implemented; not a cryptographic signature | `/tools/pdf/sign` | `pdf-advanced-tools.js`: `signPdf`, `signature-account.js` | `e2e/pdf-utilities.spec.mjs` |
| HTML-TO-PDF-001 | Sanitized local HTML preview and browser print | Implemented | `/tools/pdf/html-to-pdf` | `pdf-advanced-tools.js`: `previewHtmlFile` | `e2e/pdf-utilities.spec.mjs` |
| PDF-UNLOCK-001 | Password-authorized image-based PDF copy | Implemented; flattened/non-searchable output | `/tools/pdf/unlock` | `pdf-advanced-tools.js`: `rebuildPdfAsImages`, `loadPdf` | `e2e/pdf-utilities.spec.mjs` |
| PDF-PDFA-001 | PDF/A conversion | **Unavailable**; explanatory route only | `/tools/pdf/pdfa` | `pdf-tools.js`, `pdf-advanced-tools.js` | `tests/pdf-tools-navigation.test.mjs` |
| PDF-REPAIR-001 | Rebuild readable PDF as page images | Implemented; cannot repair files the browser cannot read | `/tools/pdf/repair` | `pdf-advanced-tools.js`: `rebuildPdfAsImages` | `e2e/pdf-utilities.spec.mjs` |
| PDF-PAGENUM-001 | Add page numbers | Implemented in source | `/tools/pdf/page-numbers` | `pdf-advanced-tools.js`: `numberPdfPages` | `e2e/pdf-utilities.spec.mjs` |
| PDF-OCR-001 | OCR scanned PDF pages to text | Implemented in browser; English OCR data required | `/tools/pdf/ocr` | `pdf-advanced-tools.js`: `ocrPdf`, `ocr.js` | `e2e/pdf-utilities.spec.mjs` |
| PDF-COMPARE-001 | Compare selectable text by page | Implemented; does not compare scanned imagery | `/tools/pdf/compare` | `pdf-advanced-tools.js`: `comparePdfFiles` | `e2e/pdf-utilities.spec.mjs` |
| PDF-CROP-001 | Crop equal page margins | Implemented in source | `/tools/pdf/crop` | `pdf-advanced-tools.js`: `cropPdf` | `e2e/pdf-utilities.spec.mjs` |
| PDF-FORMS-001 | Fill supported interactive PDF form fields | Implemented through the browser PDF editor; supported form fields only | `/tools/pdf/forms` | `pdf-tools.js`, `pdf-preview-editor.js`, `index.html` editor markup | `e2e/pdf-editor.spec.mjs` |
| PDF-AI-SUMMARY-001 | Consent-based selectable-text or pasted-text summary | Implemented; AI binding/service required | `/tools/pdf/summarize` | `pdf-advanced-tools.js`: `runAdvancedTool`, `runPdfAi`, `loadPdf`, `loadPdfJsAdvanced`; PDF extraction uses the bundled PDF.js runtime; `backend/ai.mjs`, `cloudflare-ai.mjs` | `tests/cloudflare-ai.test.mjs`, `tests/ai-api.test.mjs`, `e2e/pdf-utilities.spec.mjs`, `e2e/pdf-import.spec.mjs` |
| PDF-TRANSLATE-001 | Consent-based PDF text translation | Implemented; AI binding/service required | `/tools/pdf/translate` | `pdf-advanced-tools.js`: `runAdvancedTool`, `runPdfAi`, `loadPdf`, `loadPdfJsAdvanced`; PDF extraction uses the bundled PDF.js runtime; `cloudflare-ai.mjs` | `tests/cloudflare-ai.test.mjs`, `tests/ai-api.test.mjs`, `e2e/pdf-import.spec.mjs` |
| PDF-MARKDOWN-001 | Selectable PDF text to Markdown | Implemented; scanned pages need OCR | `/tools/pdf/markdown` | `pdf-advanced-tools.js`: `convertPdfToMarkdown` | `e2e/pdf-utilities.spec.mjs` |
| PDF-WORKFLOW-001 | Ordered local PDF operation workflow | Implemented for listed steps | `/tools/pdf/workflow` | `pdf-advanced-tools.js`: `runPdfWorkflow`, `loadPdfLibAdvanced`; uses the bundled PDF runtimes | `e2e/pdf-utilities.spec.mjs` |
| TEXT-TOOLS-001 | Text authoring, dictation and audio transcription | Implemented where browser APIs permit | `/tools/text` | `text-to-word.js`, `text-dictation.js`, `audio-transcript.js`, `speech-transcriber.js`, `speech-transcription-worker.js` | `e2e/document-workflows.spec.mjs` |
| JSON-COMPARE-001 | Local JSON comparison and value copy | Implemented | `/tools/json-compare` | `code-tools.js`, `code-tools-core.mjs` | `tests/code-tools.test.mjs`, `e2e/document-workflows.spec.mjs` |
| RESUME-001 | Local resume builder, import, templates and export | Implemented; AI optional | `/tools/resume` | `resume-builder.js`, `resume-builder-core.mjs`, `cloudflare-ai.mjs` | `tests/resume-builder.test.mjs`, `e2e/resume-builder.spec.mjs` |
| OCR-001 | Browser image OCR, English/Telugu | Implemented; CDN/data-dependent | Image to Document and PDF utilities | `ocr.js`, `app.js` | `tests/image-word.test.mjs`, `e2e/image-to-document.spec.mjs` |
| FONT-MANAGER-001 | Browser PDF font detection, preservation and resolution, with optional self-hosted font-resource diagnostics | Browser manager preserves exposed PDF.js font bytes and metadata through preview/export; failed source-font preview is disclosed and requires explicit font selection before applying. Provider/license and browser-format limitations remain; Python diagnostics require explicit use of the optional self-hosted processor | Shared in Word/PDF/text workflows | Browser: `font-manager.js`: `setSourceFont`, `inspectFontBytes`, `resolvePdfFont`, `preparePdfFont`; `font-manager-core.mjs`: `findFontMatch`, `normalizeFontFamilyName`; `pdf-preview-editor.js`: `loadPdfPreviewSourceFont`, `createPdfFontAppearance`, `getStructuredPdfFontResources`; `pdf-document-model.mjs`: `getPdfFontMetadata`, `groupTextItems`; `frontend/document-editor.ts`: `pdfRuns`, `fontForToken`. Optional Python inventory: `backend/docproc/app.py`: `analyze_pdf`, `inspect_embedded_font`, `normalized_pdf_font_name`; displayed by `pdf-word-editor.js`: `renderPdfWordAnalysis`; uses existing `fontkit`, `pdf-lib`, `pdfjs-dist`, `fontTools==4.59.0` and PyMuPDF dependency set | `tests/font-manager.test.mjs`, `tests/pdf-document-model.test.mjs`, `tests/pdf-preview-full-edit.test.mjs`, `tests/docproc.test.py`, `e2e/pdf-editor.spec.mjs` |
| SHARED-PREVIEW-001 | Source and generated artifact previews | Implemented at feature-specific levels | Multiple document tools | `app.js`, `pdf-advanced-tools.js`, `pdf-word-editor.js` | Relevant feature E2E tests |
| SHARED-EXPORT-001 | PDF/DOCX/text and image exports | Implemented by feature | Multiple tools | `app.js`, `pdf-tools.js`, `pdf-advanced-tools.js`, `frontend/document-editor.ts` | Relevant feature tests |
| SHARED-DOWNLOAD-001 | Browser artifact download and fallback links | Implemented | Multiple tools | `document-download-service.js`, `app.js`, `pdf-tools.js`, `pdf-advanced-tools.js`, `pdf-word-editor.js` | `tests/document-download-service.test.mjs`, PDF editor and image/document E2E tests |
| SIZE-CONTROLS-001 | Paper size and target document size controls | Partially implemented; target is not universal | Image/document and PDF edit flows | `document-size-controls.js`, `document-size-core.mjs`, `pdf-word-editor.js` | `tests/document-size.test.mjs`, `tests/document-edit.test.mjs` |
| AUTH-001 | Registration, login, verification, reset, OAuth and sessions | Implemented in API; provider/email configuration required | `/workspace/login`, `/workspace/register`, etc. | `backend/email-auth.mjs`, `backend/oauth.mjs`, `backend/security.mjs`, `studio.js` | `tests/identity.test.mjs`, `tests/identity.integration.test.mjs` |
| WORKSPACE-001 | Profile, files, history, signatures and admin views | Implemented in source; API/database required | `/workspace/*` | `studio.js`, `server.mjs`, `backend/signatures.mjs` | Identity/processing tests; workspace E2E |
| PROCESSING-001 | Account-backed PDF/image/OCR jobs and queue | Implemented in source; worker/system dependencies required | Workspace conversions | `backend/processing.mjs`, `backend/worker.mjs`, `backend/converter.py` | `tests/processing.test.mjs`, `e2e/workspace-routes.spec.mjs` |
| INFRA-API-001 | Express API and static allowlist | Implemented | `/api/*` | `server.mjs`, `backend/*.mjs` | `tests/ai-api.test.mjs`, `tests/identity.integration.test.mjs` |
| INFRA-DATABASE-001 | PostgreSQL schema, migrations and audit helpers | Implemented | Backend internal | `backend/db.mjs`, `backend/migrate.mjs`, `migrations/*.sql` | `tests/identity.integration.test.mjs`, `tests/processing.test.mjs` |
| INFRA-CLOUDFLARE-001 | Workers Static Assets and Workers AI | Configured; production binding/deployment operator-managed | Public site, `/api/ai/*` | `wrangler.jsonc`, `cloudflare-worker.mjs`, `cloudflare-ai.mjs` | `tests/cloudflare-ai.test.mjs`, `tests/adsense.test.mjs` |
| INFRA-CI-001 | GitHub Actions verification and tagged image publication, including regenerating and checking the source index | Implemented | Pull requests, main pushes, `v*` tags | `.github/workflows/platform.yml` | Workflow itself |

### Feature processing notes

- **Image/document conversion:** browser File input → validation/decode/crop/OCR as selected → `app.js` and focused core modules → PDF/DOCX or editable OCR artifact → feature preview → shared download. Source images stay in the browser unless the account workspace upload is separately chosen.
- **PDF utilities:** tool URL selection → `selectPdfTool()` in `pdf-tools.js` → direct form/text/reflow editor for Edit PDF, PDF-lib operations for basic utilities, or `setupAdvancedTool()`/`runAdvancedTool()` in `pdf-advanced-tools.js` → feature preview/status → `downloadPdfToolBlob()` or `downloadAdvancedBlob()`. AI summarization/translation use `runPdfAi()` and send extracted/entered text only after consent.
- **Document editing:** PDF upload uses local PDF.js to render the original as the initial view and extract per-page text/operator metadata. `reconstructPdfDocument()` retains font resource IDs, per-run numeric weights, source bounds and family/style metadata while grouping positioned runs into paragraph/heading nodes; `loadStructuredPdfFonts()` loads usable PDF.js embedded font data into browser `FontFace` resources before mounting Tiptap. Transactions update one revisioned model. If the editor content and export settings remain unchanged, `exportStructuredPdf()` validates and previews/downloads the original file bytes exactly; otherwise PDF-lib generates wrapped/paginated reconstructed text, embeds reusable original font bytes or resolves explicitly selected Font Manager faces through `resolvePdfFont()`, and DOCX `Packer` creates an editable package. `document-download-service.js` handles validated browser downloads. PDF.js renders the actual exported PDF in final preview. The Cloudflare Worker reports optional self-hosted editor/processor capability as unavailable and returns JSON for unmatched `/api/*` paths. Optional ONLYOFFICE reconstruction is opt-in and requires configured self-hosted services.
- **Structured PDF limitations:** Original rendering is pixel-identical to the generated preview for an unchanged PDF at the same PDF.js viewport and its untouched export preserves all original resources by retaining the exact bytes. This guarantee does not apply after text edits or export-setting changes: source images/logos, vector artwork, page backgrounds, exact colors, fixed page furniture, original text content streams and all page resources are not preserved. Reconstructed PDF export now reuses PDF.js font bytes and exact Base-14 faces when available; other selected faces must resolve to an authorized registered TTF/OTF with matching variant and glyphs. Restricted embedding, unavailable font bytes, missing glyphs, WOFF/WOFF2 PDF-only incompatibility and unsupported complex shaping stop export with an explanation rather than switching fonts silently. Paragraph and line grouping is heuristic, and the reconstructed editor is not a positioned, source-overlay editor. OCR remains user-triggered. Direct overlays/forms remain available for fixed-position edits and are separate from reflow export.
- **PDF font fallback guard:** `loadPdfPreviewSourceFont()` returns PDF.js font bytes, metadata and the reusable flag together through `createPdfFontAppearance()`, so both direct-overlay and reconstructed export paths can actually access reusable source resources. A failed `FontFace` load retains that source information for diagnosis/export but blocks an unchanged-source-font replacement; users must explicitly select an authorized face. A browser fallback is not represented as the original font. PDF.js does not expose all per-run paint attributes in `getTextContent()`, so source text color and some graphics-state typography are still not reliably retained by overlay edits.
- **Account processing:** explicit account upload → `backend/processing.mjs` validation/ownership → PostgreSQL queue → `backend/worker.mjs` → Python converter → stored result/status → workspace polling and download.
- **AI:** browser consent → same-origin Cloudflare route/Workers AI for public AI, or optional self-hosted Express/Python AI path as wired; no AI request occurs simply because a file was selected.
- **Resume:** local import/field review/state → browser preview and PDF/DOCX export. Optional AI feedback requires consent and uses the configured Workers AI path.

### Key call and event relationships

These are statically visible calls or explicit event/API boundaries, not a complete runtime call graph. Feature-specific and dynamically selected operation handlers remain in the linked source modules.

| Caller / trigger | Direct target / boundary | Relationship |
|---|---|---|
| `frontend/main.tsx` route effect | `window.selectPdfTool(feature)` → `pdf-tools.js:selectPdfTool()` | Opens the selected PDF route and emits `kai:pdf-tool-selected`; React-to-legacy bridge is declared in `frontend/app-bridge.d.ts`. |
| `pdf-tools.js:selectPdfTool()` | `pdf-advanced-tools.js:setupAdvancedTool(feature)` | Dispatches the custom event; advanced tools subscribe and configure their controls. |
| Advanced Run button | `pdf-advanced-tools.js:runAdvancedTool()` → operation-specific converter or `runPdfAi()` | Event-driven dispatch; feature determines the runtime branch. |
| PDF/image/document download handlers | `app.js:downloadBlob()`, `pdf-tools.js:downloadPdfToolBlob()`, `pdf-advanced-tools.js:downloadAdvancedBlob()` | Convert a generated Blob into a browser download; helper selection is feature-specific. |
| `pdf-word-editor.js` Start action | `startPdfWordEditor()` → `/api/document-edit/*` | Optional self-hosted document-edit API, authenticated session, and configured document processor. |
| PDF upload and parsing | `loadPdfForPreviewEditing()` → `initializeStructuredPdfDocument()` → `reconstructPdfDocument()` → `mountDocumentEditor()` | Runs locally; no document-service request occurs during upload. |
| Structured exports/downloads | `exportStructuredPdf()` / `exportStructuredDocx()` → `KaiDocumentDownloadService.prepare()`; download controls → `downloadStructuredArtifact()` | Captures model revision, validates PDF/DOCX, renders the generated PDF bytes in final preview, invalidates artifacts on edits/settings changes and downloads the retained artifact. |
| `server.mjs:createApp()` | `mountProcessing()` and `mountDocumentEdit()` | Mounts separately maintained Express routers and security dependencies. |
| `backend/worker.mjs` queue loop | `processJob()` → `runConverter()` → child Python worker | Claims an account job, runs a constrained converter, then stores terminal result/status. |
| `cloudflare-worker.mjs:fetch()` | `cloudflare-ai.mjs:handleAiRequest()` / explicit document capability response | Routes `/api/ai/*`, returns actual unavailable backend flags for `/api/document-edit/availability`, returns JSON 404 for other `/api/*`, and forwards only non-API paths to `ASSETS`. |

## Source file lookup

The [generated source-file table](PROJECT_SOURCE_INDEX.md#source-file-lookup) is exhaustive for eligible application source/config extensions; it excludes dependencies, generated builds, caches, lockfile contents and binary files. The generated symbol index provides exact 1-based inclusive line ranges. The indexer uses `@babel/parser` for JavaScript/TypeScript and Python's built-in `ast`; it does not copy source bodies.

## Function and symbol lookup

See the feature-specific [generated symbol indexes](PROJECT_SOURCE_INDEX.md#targeted-source-group-indexes). Each feature's primary implementation files and important entry functions are listed in [Feature lookup](#feature-lookup); use the relevant group to verify exact current locations. Import relationships are generated; key function and processing relationships are documented in the feature flows below. The indexer does not claim a complete static call graph: dynamic dispatch, callbacks, DOM event wiring, browser APIs and runtime-selected methods require targeted source inspection.

## Shared functionality and regression boundaries

| Shared concern | Main implementation | Dependent features / impact |
|---|---|---|
| Page routes and tool selection | `page-routes.mjs`, `frontend/main.tsx`, `frontend/ToolCards.tsx`, `pdf-tools.js` | All routed browser tools; test direct loads/history with `tests/page-routes.test.mjs`, `tests/react-shell.test.mjs`, route E2E |
| File upload and validation | Browser file inputs in `app.js`, `pdf-tools.js`, `pdf-advanced-tools.js`; account validation in `backend/processing.mjs` | Image/PDF/document tools and account conversions; browser/server trust boundaries differ |
| PDF parsing/render/export | PDF.js/pdf-lib runtime in `app.js`, `pdf-tools.js`, `pdf-advanced-tools.js`, `pdf-preview-editor.js`, `pdf-document-model.mjs`, `frontend/document-editor.ts`, `pdf-word-editor.js` | PDF utilities, structured reconstruction, editing, preview, export and download |
| Font loading/embedding | `font-manager.js`, `font-manager-core.mjs`, `google-font-catalog.mjs`, `pdf-preview-editor.js`, `pdf-document-model.mjs`, `frontend/document-editor.ts` | PDF text, Word export, image OCR DOCX, resume/document editors; PDF output reuses PDF.js font bytes and exact Base-14 faces, or resolves explicitly selected registered faces. Google Fonts load on demand; authorized local Font Access depends on browser permission; user-uploaded Fontsource, Font Library, SIL, Open Foundry and other licensed font files are supported. Fontkit checks glyphs and OS/2 embedding restrictions. WOFF/WOFF2 are browser-preview-only when they cannot be embedded; unsupported scripts, unlicensed faces, missing subset glyphs and unavailable variants stop export instead of silently substituting. |
| OCR | Browser `ocr.js`; server `backend/converter.py`; optional `backend/docproc/app.py` OCR | Image/document, PDF OCR, resume image import, account OCR, optional reconstructed PDF OCR |
| Preview, export, download | Feature-specific preview/export plus `downloadBlob()` in `app.js`, `downloadPdfToolBlob()` in `pdf-tools.js`, `document-download-service.js`, advanced download helper and editor fallback | Any generated document/PDF; structured PDF preview and downloads share the same revision-tagged validated Blob; regression-test actual downloaded artifact, not only the UI link |
| Document size and paper controls | `document-size-controls.js`, `document-size-core.mjs`, editor-specific controls | Image outputs, PDF resize and reconstructed PDF editing; target size is best effort, not a universal promise |
| Authentication/session/CSRF | `backend/security.mjs`, `backend/email-auth.mjs`, `backend/oauth.mjs` | Workspace, file conversion, signatures and document editing; run identity integration tests when available |
| Database access/job queue | `backend/db.mjs`, `backend/processing.mjs`, `backend/worker.mjs`, migrations | Accounts, files, conversion jobs, audit; preserve migration history and test against disposable PostgreSQL only |
| Downloaded static assets/offline cache | `ops/build-static.mjs`, `public-assets.mjs`, `service-worker.js` | Public tool availability and local worker/runtime assets; update allowlist/cache version when introducing browser files |
| Error/status display | Feature-specific handlers; backend response helpers | Errors may be surfaced in local status regions or API JSON; changing shared flows merits targeted browser/API tests |

When modifying a shared service, check the dependent feature rows above and run the focused tests plus appropriate regression suite.

## Dependency index

Direct npm dependencies, locked versions, dependency type and statically detected import sites are generated in [PROJECT_SOURCE_INDEX.md](PROJECT_SOURCE_INDEX.md#direct-npm-dependency-inventory) from manifests and source imports. "No static imports found" can mean intentionally loaded via an external URL, dynamic custom loader, package used in build configuration, or unused; inspect before removal. Lockfile package contents are deliberately not copied here.

| Non-npm runtime / system dependency | Use | Where |
|---|---|---|
| Mammoth, docx, JSZip, Tesseract.js/core/data, UTIF.js | Browser DOCX parse/create, ZIP packaging, OCR and TIFF decoding; loaded from configured CDN URLs in source | `app.js`, `ocr.js`, `pdf-advanced-tools.js`; actual URLs are the implementation source |
| PDF.js, pdf-lib, fontkit | Browser PDF parse/render/create and supported font embedding; local build/runtime assets | `vite.pdf-runtime.config.mjs`, `frontend/pdf-runtime.ts`, PDF feature modules |
| Google Fonts | Optional selected-family CSS/font retrieval; document text is not sent | `font-manager.js`; local catalog is `google-font-catalog.mjs` |
| Tesseract, Poppler, Pillow | Server-side PDF/image OCR and conversion | `backend/converter.py`, Dockerfile, worker environment |
| PyMuPDF, pdf2docx, pikepdf; optional PaddleOCR | Optional private PDF analysis/reconstruction/export | `backend/docproc/app.py`, `backend/docproc/requirements*.txt` |
| ONLYOFFICE Docs Community | Optional browser editor for reconstructed DOCX | Compose `document-editing` profile and `pdf-word-editor.js`; AGPL-3.0 review required |
| PostgreSQL 17, Docker Compose, Nginx | Self-host runtime and persistence | `compose.yaml`, `Dockerfile`, `ops/nginx.conf` |
| SMTP, Google/Apple OIDC | Optional email and identity providers | `backend/email-auth.mjs`, `backend/oauth.mjs`; operator configuration required |

## Architecture

### Overall application

```mermaid
flowchart LR
  Browser[Browser tools and workspace] -->|local processing| UI[HTML/CSS/JS + React navigation]
  UI -->|consent-based AI| CF[Cloudflare Worker + Workers AI]
  UI -->|optional account requests| Proxy[Nginx]
  Proxy --> API[Express API]
  API <--> DB[(PostgreSQL)]
  Worker[Node conversion worker] <--> DB
  Worker --> Python[Python converters / OCR]
  API --> DocProc[Optional FastAPI document processor]
  API --> SMTP[Configured SMTP / OIDC]
  ONLY[Optional ONLYOFFICE] <--> API
  CF --> Assets[Cloudflare Static Assets]
```

### Frontend and PDF processing

```mermaid
flowchart TD
  Index[index.html] --> React[frontend/main.tsx and ToolCards.tsx]
  React --> Routes[page-routes.mjs]
  Routes --> App[app.js browser controllers]
  App --> Pdf[PDF tools / PDF editor / PDF-to-Word]
  App --> Image[Image-to-Document and OCR]
  App --> Fonts[font-manager.js]
  App --> Preview[Feature-specific source/output preview]
  Preview --> Export[PDF/DOCX/text artifact generation]
  Export --> Download[Download helper or fallback link]
  Pdf --> PDFjs[Bundled PDF.js runtime]
  Pdf --> PDFLib[Bundled pdf-lib runtime]
  Image --> OCR[Local browser OCR / CDN data]
```

### PDF editor source-preserving and reconstructed paths

```mermaid
flowchart TD
  Upload[Uploaded PDF bytes] --> PDFJS[PDF.js source render and text targets]
  PDFJS --> Original[Original mode: source appearance]
  PDFJS --> Direct[Edit original PDF: temporary text boundaries]
  Direct --> Replacements[Fixed-position replacement and form state]
  Upload --> PDFLib[pdf-lib loads original bytes]
  Replacements --> PDFLib
  PDFLib --> Validate[Revision/MIME/signature artifact validation]
  Validate --> Final[Final preview renders the generated PDF bytes]
  Validate --> Download[Central browser download service and fallback link]
  Upload --> Analysis[pdf-document-model.mjs reconstruction]
  Analysis --> Tiptap[Experimental Tiptap paragraph editing]
  Tiptap --> Structured[Reconstructed PDF/DOCX export]
  Structured --> Validate
```

`pdf-preview-editor.js` owns the modes, editing state and artifact revision. Direct replacements and forms use the original PDF as the source in pdf-lib; replacement text is drawn over a white mask, so original text remains underneath and graphics in the selected region may be obscured. This is neither content-stream text replacement nor secure redaction, and direct replacements do not reflow. The DOCX bridge only replaces an exact string when it occurs once across the reconstructed text runs; it rejects zero, duplicate or ambiguous matches, including repeated occurrences in one run. The separate Tiptap reconstruction is experimental and may substitute fonts and omit original graphical resources. For either edited-PDF route, `document-download-service.js` validates and downloads the same Blob rendered by Final Preview. Unchanged/default structured export returns the original bytes. PDF.js exposes usable embedded font data in some, not all, PDFs.

### Backend, database and authentication

```mermaid
flowchart LR
  Browser --> Nginx --> Express[server.mjs]
  Express --> Auth[Email/OIDC/session modules]
  Express <--> PG[(PostgreSQL)]
  Express --> Queue[processing jobs]
  Queue --> NodeWorker[backend/worker.mjs]
  NodeWorker --> Converter[backend/converter.py]
  Express --> DocumentEdit[backend/document-edit.mjs]
  DocumentEdit --> FastAPI[backend/docproc/app.py]
  Express --> AI[Optional AI service]
```

Authentication uses provider callbacks or emailed verification codes, stores only a hash of the opaque session cookie token in the database, and applies CSRF/origin controls to state-changing authenticated operations. Email/Google/Apple functionality is configuration-dependent. Job progress is persisted and polled; no WebSocket/SSE progress transport is configured.

### Image to Document, OCR, fonts, preview and download

```mermaid
flowchart LR
  Image[Selected image / camera] --> Validate[Browser validation and decode]
  Validate --> Crop[Crop / page settings]
  Crop -->|optional| Ocr[ocr.js and Tesseract]
  Ocr --> Review[Editable OCR review]
  Crop --> PDF[PDF generation]
  Review --> DOCX[DOCX / text / HTML / Markdown generation]
  PDF --> Preview[Generated artifact preview]
  DOCX --> Preview
  Preview --> Download[Feature download helper]
  Fonts[Font manager and local catalog] --> DOCX
  Fonts --> PDF
```

```mermaid
flowchart LR
  PDFJS[PDF.js font resource and PDF metadata] --> Resolve[Exact family and variant resolution]
  Resolve --> Embedded[Reusable original PDF font bytes]
  FontUI[Font Manager] --> Catalog[Google Fonts catalog]
  FontUI --> Cache[IndexedDB font cache]
  FontUI --> Custom[User-uploaded licensed fonts]
  FontUI --> Local[Permission-gated local font access]
  Catalog --> Resolve
  Cache --> Resolve
  Custom --> Resolve
  Local --> Resolve
  Resolve --> Preview[Loaded browser FontFace]
  Resolve --> Embed[PDF-lib and Fontkit embedding]
  PDFJS --> Embed
```

```mermaid
flowchart LR
  File[Local input] --> Processor[Feature-specific processing]
  Processor --> Artifact[Generated Blob / document]
  Artifact --> Preview[Preview or final artifact validation]
  Preview --> Download[Browser download helper / visible link fallback]
```

### Cloudflare and GitHub CI/CD

```mermaid
flowchart LR
  Source[GitHub source] --> Actions[platform.yml: tests, E2E, Compose smoke]
  Actions -->|tag v*| GHCR[API and worker images]
  Source -->|operator-configured deployment| Wrangler[Wrangler build and deploy]
  Wrangler --> Worker[Cloudflare Worker]
  Worker --> Static[dist/ assets]
  Worker --> AI[Workers AI binding]
```

The CI workflow publishes container images on version tags; it does not automatically deploy a production host or create a Cloudflare tunnel. `wrangler.jsonc` sets build command `npm run build`, asset directory `dist`, entrypoint `cloudflare-worker.mjs` and AI binding `AI`. Check the live account settings separately before deployment.

## API, database and infrastructure

### API surface

The API is mounted by `server.mjs`; route implementation lives in `backend/*.mjs` and `functions/api/ai/[[path]].js`. The exact paths and handlers are exposed as source symbols in the index. Major route families include:

| Method / path family | Handler/source | Auth / caller | Notes |
|---|---|---|---|
| `GET /api/health` | `server.mjs` | Public health probe | Requires reachable configured services according to handler |
| `/api/auth/*` | `backend/email-auth.mjs`, `backend/oauth.mjs` | Login/registration flows | Email and OAuth providers are optional/configuration-dependent |
| `/api/session`, `/api/profile` | `server.mjs`, `backend/security.mjs` | Session/user | Cookie session and CSRF controls |
| `/api/signatures/*` | `backend/signatures.mjs` | Authenticated owner | User-scoped saved signatures |
| `/api/files*`, `/api/jobs*` | `backend/processing.mjs` | Authenticated owner | Upload, list, download/delete files; create/list/read/cancel/retry jobs |
| `/api/document-edit/*` | `backend/document-edit.mjs` | Authenticated session and internal service token/JWT where applicable | Optional ONLYOFFICE/FastAPI path; not served by static-only Cloudflare deployment |
| `/api/ai/*` | `backend/ai.mjs` self-hosted; `cloudflare-worker.mjs`/`cloudflare-ai.mjs` public | Same-origin, bounded request; explicit user consent in frontend | Cloudflare static-only deployment without Worker route/binding does not provide AI |
| `/api/admin/*` | `server.mjs` | Admin role | Admin-only data |

The [generated backend route table](source-index/backend-services.md#http-route-registrations) lists every statically detected Express/FastAPI method, path, source file, route/handler lines and handler name. Express endpoints in `backend/processing.mjs` are mounted under `/api`; private FastAPI routes are served only by `DOC_PROCESSOR_URL` and are not public browser endpoints.

| Endpoint group | Request / response shape | Authentication and errors | Configuration / tests |
|---|---|---|---|
| `/api/health` | No body; `{ok}` with 200/503 | Public; reports migration/database readiness | PostgreSQL/migrations; Compose health check |
| `/api/auth/register`, `/verify`, `/login`, `/forgot`, `/reset` | JSON email/name/password/code fields as appropriate; status/message or public session | Rate limited; login/registration public; protected writes require origin/session/CSRF as applicable; validation/config errors returned as JSON | SMTP/OTP settings for verification/reset; `tests/identity.test.mjs`, `tests/identity.integration.test.mjs` |
| `/api/auth/:provider` and `/callback` | OAuth redirect and provider callback query/form | State, nonce, PKCE and provider token validation; provider errors return controlled response | Google/optional Apple identifiers and secrets; identity integration tests |
| `/api/auth/session`, `/api/auth/logout`, `/api/profile` | Session response; logout/delete 204; profile patch returns public session | Session required for session/profile; state changes use same-origin and CSRF controls; deletion requires exact confirmation string | `tests/identity.integration.test.mjs` |
| `/api/signatures`, `/api/signatures/:id` | List or save/delete validated signature records | Owner session; writes use origin/CSRF and save rate limit; owner-scoped not-found/validation errors | PostgreSQL; identity tests |
| `/api/files`, `/api/files/:id/download`, `/api/jobs`, `/api/jobs/:id`, `/api/jobs/:id/:action` | Raw upload bytes plus filename/content-type headers; JSON file/job records; binary output on download | Authenticated owner; upload size/type/magic-byte validation; cancel/retry are constrained actions; JSON errors | PostgreSQL and running worker/converter; `tests/processing.test.mjs` |
| `/api/ai/:feature` (self-host) and Cloudflare `/api/ai/*` | Bounded JSON text and operation/language fields; JSON result or controlled error | Same-origin, rate-limited, consent-gated frontend; does not require account session for public tools | Cloudflare `AI` binding or optional private AI service; `tests/ai-api.test.mjs`, `tests/cloudflare-ai.test.mjs` |
| `/api/document-edit/*` | Session/config, source upload, layout/OCR, editor callback and export requests; JSON metadata or document bytes | Authenticated account and same-origin/CSRF for user writes; internal JWT/token gates callbacks and processor calls; errors return JSON | `ONLYOFFICE_PUBLIC_URL`, processor/token/JWT secret files, optional OCR profile; `tests/document-edit.test.mjs` |
| `backend/docproc` `/health`, `/internal/*` | Internal session/document/layout/OCR/optimization JSON or binary payloads; health JSON | Private service token required on internal operations; not public API | Private Docker network and `DOC_PROCESSOR_URL`; `tests/docproc.test.py` |
| `/api/admin/overview` | No body; counts/storage/runtime health JSON | Authenticated ADMIN role; 403 otherwise | PostgreSQL; identity integration tests |

These shapes summarize the route handlers and are not a replacement for checking field-level validation, response codes and error branches at the indexed handler lines. The static browser preview does not run account APIs or the private processor.

### Database and migrations

PostgreSQL is the only configured database. `backend/db.mjs` owns the connection pool and transaction/audit helpers; `backend/migrate.mjs` applies ordered SQL migrations under a lock and verifies checksums. `user_files.content` stores uploaded bytes in PostgreSQL. Identity, sessions, OAuth state, signatures, jobs, audit and plan records are in migrations. Preserve applied SQL migration files; append a new numbered migration. Never run migration/restore/integration tests against production or personal data.

### Environment and secrets

Use `.env.example` and README's [environment reference](../README.md#environment-and-secret-settings) for variable names/purposes. Relevant settings include `APP_ORIGIN`, `HTTP_PORT`, `HOST`, `PORT`, PostgreSQL `PG*` settings/`DATABASE_URL`, secret-file `*_FILE` settings, `GOOGLE_CLIENT_ID`, Apple OIDC identifiers, `SMTP_FROM`, `MAX_STORAGE_MB`, `AI_SERVICE_URL`, `AI_CPUS`, `DOC_PROCESSOR_URL`, ONLYOFFICE URLs, worker timeout/temp retention and backup cadence. **Never copy environment values into docs, diagnostics, commits or prompts.** `.env*`, secrets and private account data are excluded from indexing.

### Build, deployment and operational configuration

| Concern | Configuration / command |
|---|---|
| Package and scripts | `package.json`, `package-lock.json`; Node >=22.13 |
| React shell | `vite.config.mjs`, `tsconfig.json`; `npm run build:react`, `npm run typecheck` |
| Local PDF runtime | `vite.pdf-runtime.config.mjs`, `frontend/pdf-runtime.ts` |
| Browser static allowlist/build | `public-assets.mjs`, `ops/build-static.mjs`; `npm run build` → `dist/` |
| Local preview | `ops/preview.mjs`; `npm run preview` → `127.0.0.1:8001` |
| API | `server.mjs`; `npm start` with configured DB/services |
| Cloudflare Worker | `wrangler.jsonc`, `cloudflare-worker.mjs`; `npm run deploy:cloudflare` (publishing is not part of this task) |
| Self-host stack | `compose.yaml`, `Dockerfile`, `ops/nginx.conf`; PostgreSQL 17, API, worker, optional AI/document editing/OCR profiles |
| Optional Render | `render.yaml`; API-only blueprint; does not provision the conversion worker |
| GitHub Actions | `.github/workflows/platform.yml`; test/build/release image jobs |
| PDF.js runtime | Vite runtime config and source imports; local worker/CMaps/font assets where configured |
| OCR/WASM/CDN | `ocr.js`, `pdf-advanced-tools.js`, `public-assets.mjs`, runtime URLs/configuration; external data may need network |
| Tunnels | Optional, operator-configured only. No tunnel is created/activated by docs commands or this workflow. |

## Test mapping and commands

| Area | Test files / evidence | Command |
|---|---|---|
| Routes and React shell | `tests/page-routes.test.mjs`, `tests/react-shell.test.mjs`, `e2e/tool-routes.spec.mjs` | `node --test tests/page-routes.test.mjs tests/react-shell.test.mjs`; `npm run test:e2e -- --grep "tool"` |
| PDF utility navigation/behavior | `tests/pdf-tools-navigation.test.mjs`, `e2e/pdf-utilities.spec.mjs` | `node --test tests/pdf-tools-navigation.test.mjs`; focused E2E |
| PDF editor, reconstruction, validated artifacts and actual downloads | `tests/pdf-document-model.test.mjs`, `tests/document-download-service.test.mjs`, `tests/pdf-preview-full-edit.test.mjs`, `tests/document-edit.test.mjs`, `e2e/pdf-editor.spec.mjs` | `node --test tests/pdf-document-model.test.mjs tests/document-download-service.test.mjs tests/cloudflare-ai.test.mjs tests/pdf-preview-full-edit.test.mjs`; `npm run test:e2e -- --grep "PDF"` |
| PDF-to-Word/image and Word workflows | `tests/pdf-to-word.test.mjs`, `tests/image-word.test.mjs`, `e2e/document-workflows.spec.mjs` | Focused `node --test`; `npm run test:e2e` |
| Image OCR | `tests/image-word.test.mjs`, `e2e/image-to-document.spec.mjs` | Browser and system OCR prerequisites vary |
| Fonts and size controls | `tests/font-manager.test.mjs`, `tests/document-size.test.mjs` | `node --test tests/font-manager.test.mjs tests/document-size.test.mjs` |
| Resume and JSON | `tests/resume-builder.test.mjs`, `tests/code-tools.test.mjs`, respective E2E | Focused `node --test`; `npm run test:e2e` |
| API/AI/auth/jobs | `tests/ai-api.test.mjs`, `tests/cloudflare-ai.test.mjs`, `tests/identity.test.mjs`, `tests/identity.integration.test.mjs`, `tests/processing.test.mjs` | `npm test`; PostgreSQL/OCR cases require their configured disposable dependencies |
| Static asset and ad/privacy checks | `tests/adsense.test.mjs` | `node --test tests/adsense.test.mjs` |
| Full verification | Node test suite, Playwright, PostgreSQL/OCR and Compose smoke/backup restore | `npm test`, `npm run test:e2e`; CI additionally runs Compose service checks |
| Type/build | `tsconfig.json`, Vite/build configs | `npm run typecheck`, `npm run build` |
| Documentation index | `scripts/update-project-index.mjs` | `npm run docs:update`, `npm run docs:check` |

Tests establish only the behaviors they exercise. Current coverage does not prove production Cloudflare account settings, live OIDC/SMTP, real external CDN availability, full document fidelity, live ONLYOFFICE callbacks or all OS/browser combinations.

### Current PDF editor verification

- `npm test`: 70 passed, 0 failed, 3 skipped (PostgreSQL/external OCR prerequisites unavailable).
- `npx playwright test e2e/pdf-editor.spec.mjs`: 22 passed in Chromium. Coverage includes original-vs-final canvas equality and exact source-byte download when untouched, direct source-page replacement with preview/download byte equality, edited PDF text, direct-edit DOCX content, ambiguous DOCX mapping rejection, and top/bottom structured PDF/DOCX downloads.
- The prior full `npm run test:e2e` run passed 58 tests before this visual-fidelity change; the full cross-feature browser suite was not repeated for this change.
- `npm run build`, `npm run docs:update` and `npm run docs:check`: passed.
- The browser tests capture actual PDF and DOCX downloads, reopen the PDF to verify edited text, check DOCX package XML, reject duplicate direct-edit matches for DOCX, and compare downloaded PDF bytes with final-preview bytes for both structured and direct source-page editing. Firefox, Safari and live Cloudflare production browser checks were not run; deployment was not requested.
- An additional visual regression test compares original and no-edit final-preview canvas pixels at the same PDF.js scale, and checks that untouched PDF downloads match the uploaded source bytes. This is a no-edit preservation guarantee, not a visual-fidelity claim for edited reconstruction.

## Index maintenance

`scripts/update-project-index.mjs` uses `@babel/parser` to index JavaScript/TypeScript declarations, import sites and source ranges; it uses Python's built-in `ast` to index Python declarations/imports. The standalone Java source is file-indexed and its class declaration is detected, but Java method indexing is explicitly incomplete. The script sorts output deterministically, skips generated/dependency/cache/binary/lockfile/secret-value content, keeps exact inclusive line ranges, records a source-content fingerprint and writes only changed generated sections. `PROJECT_SOURCE_INDEX.md` links to generated feature-group indexes under `documents/source-index/`; open only the relevant group. Manually maintained feature descriptions, architecture, flows and caveats are outside the generated markers.

- `npm run docs:update` refreshes generated source/dependency mappings in this file and the linked source indexes.
- `npm run docs:check` exits non-zero if the generated mapping is missing or stale.
- CI runs `docs:update` before `docs:check`, ensuring the generated index reflects the exact merged checkout rather than requiring every contributing branch to have refreshed it.
- Source indexing is an inexpensive deterministic pass over the repository's eligible source files; it only writes this Markdown file when the generated section changes. Feature prose remains deliberately manual.
- When a documented feature or shared service changes, update its feature mapping and relevant architecture/test notes, then run `npm run docs:update`; run `npm run docs:check` before completion. If a location was manually documented and a source moves, update the path.
- The generated index does not claim a complete static call graph. It does not execute code or claim runtime routes/calls from naming alone.

## Recent change history

| Date | Feature IDs | Summary | Affected files / checks |
|---|---|---|---|
| 2026-12-18 | FONT-MANAGER-001, PDF-EDIT-001 | Preserve PDF font resource IDs and exact numeric weights; prevent selection/search synchronization from changing the chosen font; resolve original, registered, Google, uploaded and permission-gated local faces for PDF export; block unavailable glyphs, variants or restricted embedding instead of silently substituting. | `font-manager.js`, `font-manager-core.mjs`, `pdf-preview-editor.js`, `pdf-document-model.mjs`, `frontend/document-editor.ts`, focused tests, PDF editor E2E; full Node suite 71 passed/3 skipped, PDF editor Chromium suite 23 passed, production build and docs checks passed. Google/WOFF2 PDF embedding and browsers without local-font permission remain limited. |
| 2026-12-18 | PDF-EDIT-001, PDF-DIRECT-EDIT-001 | Add original/A3/A4/A5/Letter/Legal page-size and orientation controls to text-only reflow export; changing layout invalidates stale artifacts. | `pdf-preview-editor.js`, `index.html`, `service-worker.js`, `e2e/pdf-editor.spec.mjs`, `docs/04_IMPLEMENTED_FEATURES.md`, `docs/19_CHANGELOG.md`; PDF editor Chromium E2E 22 passed including exported dimension checks; `npm test` 70 passed/3 skipped; production build and docs checks passed. |
| 2026-12-18 | PDF-EDIT-001, PDF-DIRECT-EDIT-001 | Apply a selected alternative font to source-page replacements even while preserving other original formatting; remain in the original-page editor on missing glyphs and reject overlong lines without automatic mode switching. | `pdf-preview-editor.js`, `service-worker.js`, `e2e/pdf-editor.spec.mjs`, `tests/pdf-preview-full-edit.test.mjs`, `docs/04_IMPLEMENTED_FEATURES.md`, `docs/11_DOCUMENT_PROCESSING.md`, `docs/19_CHANGELOG.md`; PDF editor Chromium E2E 23 passed; `npm test` 70 passed/3 skipped; production build and docs checks passed. |
| 2026-12-17 | PDF-EDIT-001, PDF-DIRECT-EDIT-001 | Group source-page selection, replacement, font, formatting, add-text controls and status in the “Edit original PDF” panel above its page; clarify the distinct original/reconstructed modes and verify the selected-text editing path in Chromium. | `pdf-preview-editor.js`, `index.html`, `styles.css`, `service-worker.js`, `e2e/pdf-editor.spec.mjs`, `docs/04_IMPLEMENTED_FEATURES.md`, `docs/19_CHANGELOG.md`; `npm test` 70 passed/3 skipped; PDF editor E2E 22 passed; build, docs check and `git diff --check` passed. No live Cloudflare deployment test. |
| 2026-12-17 | PDF-EDIT-001, PDF-DIRECT-EDIT-001, SHARED-DOWNLOAD-001 | Keep original-page and reconstructed editing as explicit modes, wait for the source workspace to finish rendering before exposing the mode controls, and route direct-source PDF output through validated artifacts, Final Preview and the central download service. DOCX source edits are applied only for a unique reconstructed text match; ambiguous matches fail visibly. Refresh the browser asset cache and document overlay/redaction and graphics limitations. | `pdf-preview-editor.js`, `index.html`, `service-worker.js`, `styles.css`, `e2e/pdf-editor.spec.mjs`, `documents/PROJECT_INFRA.md`, generated source indexes; `npm test` 70 passed/3 skipped; PDF editor E2E 22 passed; build, docs update/check and `git diff --check` passed. No cross-feature Playwright, Firefox/Safari or live Cloudflare production run. |
| 2026-12-17 | PDF-EDIT-001, PDF-DIRECT-EDIT-001 | Keep the original PDF as the initial visual workspace; use available embedded font data in the structured editor, preserve source geometry/resource IDs, reset default reconstructed block margins, and return source bytes for untouched/default PDF exports. Add original-vs-final canvas and exact-byte browser regression checks. Edited reconstruction still does not preserve source graphical resources. | `pdf-document-model.mjs`, `pdf-preview-editor.js`, `frontend/document-editor.ts`, `styles.css`, editor markup/cache versions, focused tests and changelog; `npm test` 70 passed/3 skipped, focused PDF editor E2E 20 passed, production build and docs checks passed. |
| 2026-12-17 | PDF-EDIT-001, PDF-DIRECT-EDIT-001, INFRA-CLOUDFLARE-001 | Activate browser-first structured editing and revision-validated PDF/DOCX downloads; optional Cloudflare document services are accurately reported unavailable. Source graphics and exact embedded fonts remain unsupported in structured reconstruction. | `pdf-document-model.mjs`, `pdf-preview-editor.js`, `frontend/document-editor.ts`, `document-download-service.js`, `cloudflare-worker.mjs`, editor assets/tests, `docs/04_IMPLEMENTED_FEATURES.md`, `docs/19_CHANGELOG.md`; `npm test` 70 passed/3 skipped, full Playwright 58 passed, build/docs checks passed; no production deployment/browser check. |
| 2026-12-17 | INFRA-CI-001, APP-SHELL-001 | Add the primary infrastructure/source-navigation index, AST index generator, freshness check and Copilot task workflow. Correct contradictory PDF-tool status notes. | `documents/PROJECT_INFRA.md`, `.github/copilot-instructions.md`, `scripts/update-project-index.mjs`, package scripts, CI, README, `docs/04_IMPLEMENTED_FEATURES.md`, `docs/06_COMMAND_REFERENCE.md`, `docs/19_CHANGELOG.md`; validation recorded in task report. |

### PDF-DIRECT-EDIT-001 and FONT-MANAGER-001 — replacement fidelity

- In `pdf-preview-editor.js`, `pdfTextColors` matches simple fill operations by sequence, font ID and text, excluding annotations. `selectPdfPreviewText` retains fractional source sizes. `resolveReplacementFont` checks the selected face, otherwise the reusable source bytes or recognized Base-14 name, before applying and exporting. `fitPdfPreviewReplacement` uses PDF advances, page bounds and nearby extracted text. `drawReplacementLine` reuses the computed line breaks.
- `font-manager.js` reads numeric and Fontkit object-form OS/2 permissions. Check editable rights before embedding and honor no-subsetting. Existing authorized local files, uploads and Google Fonts require an explicit choice for a missing face. Built-in substitutes require confirmation for replacements and structured PDF export. `frontend/document-editor.ts` retains source sizes and disables synthetic styles. DOCX references require installed fonts. `applyDirectPdfReplacementsToDocument` translates temporary browser family aliases in the export copy.
- `syncStructuredTypography` reads selection marks and shows mixed formatting without dispatching commands. Tiptap automatic trailing paragraphs are disabled to prevent edits on focus. `tracePdfFont` is opt-in on localhost or 127.0.0.1 via `window.kaiDebugPdfFonts = true`. It logs action, PDF.js resource ID, weight, point size and source category only.
- `e2e/pdf-editor.spec.mjs` uses the PDF.js Liberation Sans fixture for full and subset font coverage and synthetic OS/2 flag tests. A second fixture compares PDF.js canvas pixels outside a changed region and verifies fractional point size and blue fill after wrapping.
- `e2e/pdf-editor.spec.mjs` reopens actual downloads to inspect size, fill and resources. Original-page edits still overlay source text. Text bounds cannot detect all graphics, clipping, transforms or nested objects. Structured paragraphs reflow separately. Complex shaping, exact full-font discovery from subsets and arbitrary PDF stream rewriting remain open. No new runtime packages or backend services.
- Engine evaluation remains preliminary. PDF.js provides text, operators and rendered reference pixels. PDF-lib can add drawing operations and embed fonts. A future [PDFium prototype](https://pdfium.googlesource.com/pdfium/+/main/public/fpdf_edit.h) must demonstrate safe object removal and page regeneration with retained graphics. [MuPDF.js](https://mupdfjs.readthedocs.io/) needs licensing review before distribution. Neither WASM engine has been benchmarked here. [HarfBuzz](https://harfbuzz.github.io/) shaping would also require positioned glyph output and validated Unicode extraction. Fontsource and SIL files can be supplied via authorized uploads. No automatic provider search was added.

<!-- PROJECT-INDEX:START -->
- Last indexed: 2026-12-18
- Indexed Git Commit: `667aeff9e6fd24c4572667c97a8e73d9a308711d` (base revision; indexed content also includes current working-tree changes)
- Index Schema Version: 1
- Source Index Status: 755ed651f01e40be6a0510b040fade239a1e7a329c221e1bbd7ba4dde49267a1
- Indexed files: 130; AST symbols: 1310; imports: 335; HTTP routes: 53
- Full [source-file, symbol, import and dependency index](PROJECT_SOURCE_INDEX.md#source-file-lookup) is maintained separately to keep this primary navigation document focused.

### Feature-to-source lookup

| Feature ID | Indexed source paths | Indexed symbols |
|---|---|---:|
| APP-SHELL-001 | [`frontend/main.tsx`](../frontend/main.tsx), [`frontend/ToolCards.tsx`](../frontend/ToolCards.tsx), [`page-routes.mjs`](../page-routes.mjs) | 12 |
| IMG-DOC-001 | [`app.js`](../app.js), [`image-ocr-word-core.mjs`](../image-ocr-word-core.mjs), [`document-crop-core.mjs`](../document-crop-core.mjs), [`document-size-controls.js`](../document-size-controls.js) | 68 |
| IMG-DOC-OCR-001 | [`app.js`](../app.js), [`image-ocr-word-core.mjs`](../image-ocr-word-core.mjs), [`ocr.js`](../ocr.js) | 24 |
| WORD-PDF-001 | [`app.js`](../app.js), [`text-converter.js`](../text-converter.js) | 23 |
| PDF-WORD-001 | [`app.js`](../app.js), [`pdf-to-word-core.mjs`](../pdf-to-word-core.mjs), [`ocr.js`](../ocr.js) | 17 |
| WORD-EDIT-001 | [`frontend/document-editor.ts`](../frontend/document-editor.ts), [`text-converter.js`](../text-converter.js), [`app.js`](../app.js) | 103 |
| PDF-EDIT-001 | [`pdf-word-editor.js`](../pdf-word-editor.js), [`backend/document-edit.mjs`](../backend/document-edit.mjs), [`backend/docproc/app.py`](../backend/docproc/app.py) | 80 |
| PDF-DIRECT-EDIT-001 | [`pdf-preview-editor.js`](../pdf-preview-editor.js) | 135 |
| PDF-UTILS-001 | [`pdf-tools.js`](../pdf-tools.js), [`pdf-advanced-tools.js`](../pdf-advanced-tools.js) | 53 |
| APP-CORE-001 | [`app.js`](../app.js) | 89 |
| PDF-MERGE-001 | [`pdf-tools.js`](../pdf-tools.js) | 3 |
| PDF-SPLIT-001 | [`pdf-tools.js`](../pdf-tools.js) | 1 |
| PDF-REORDER-001 | [`pdf-tools.js`](../pdf-tools.js) | 1 |
| PDF-ROTATE-001 | [`pdf-tools.js`](../pdf-tools.js) | 1 |
| PDF-REMOVE-001 | [`pdf-tools.js`](../pdf-tools.js) | 1 |
| PDF-EXTRACT-001 | [`pdf-tools.js`](../pdf-tools.js) | 1 |
| PDF-COMPRESS-001 | [`pdf-tools.js`](../pdf-tools.js) | 3 |
| PDF-RESIZE-001 | [`pdf-tools.js`](../pdf-tools.js), [`document-size-core.mjs`](../document-size-core.mjs) | 16 |
| PDF-WATERMARK-001 | [`pdf-tools.js`](../pdf-tools.js) | 3 |
| PDF-FLATTEN-001 | [`pdf-tools.js`](../pdf-tools.js) | 3 |
| PDF-TO-PPTX-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js) | 1 |
| PDF-TO-EXCEL-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js) | 1 |
| PPTX-TO-PDF-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js) | 1 |
| XLSX-TO-PDF-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js) | 1 |
| PDF-TO-JPG-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js) | 1 |
| PDF-SIGN-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js), [`signature-account.js`](../signature-account.js) | 26 |
| HTML-TO-PDF-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js) | 1 |
| PDF-UNLOCK-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js) | 1 |
| PDF-PDFA-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js) | 0 |
| PDF-REPAIR-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js) | 1 |
| PDF-PAGENUM-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js) | 1 |
| PDF-OCR-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js), [`ocr.js`](../ocr.js) | 10 |
| PDF-COMPARE-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js) | 1 |
| PDF-CROP-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js) | 1 |
| PDF-FORMS-001 | [`pdf-tools.js`](../pdf-tools.js), [`pdf-word-editor.js`](../pdf-word-editor.js), [`pdf-preview-editor.js`](../pdf-preview-editor.js) | 7 |
| PDF-AI-SUMMARY-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js), [`backend/ai.mjs`](../backend/ai.mjs), [`cloudflare-ai.mjs`](../cloudflare-ai.mjs) | 16 |
| PDF-TRANSLATE-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js), [`backend/ai.mjs`](../backend/ai.mjs), [`cloudflare-ai.mjs`](../cloudflare-ai.mjs) | 15 |
| PDF-MARKDOWN-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js) | 1 |
| PDF-WORKFLOW-001 | [`pdf-advanced-tools.js`](../pdf-advanced-tools.js), [`pdf-tools.js`](../pdf-tools.js) | 1 |
| TEXT-TOOLS-001 | [`text-to-word.js`](../text-to-word.js), [`text-dictation.js`](../text-dictation.js), [`audio-transcript.js`](../audio-transcript.js), [`speech-transcriber.js`](../speech-transcriber.js) | 41 |
| JSON-COMPARE-001 | [`code-tools.js`](../code-tools.js), [`code-tools-core.mjs`](../code-tools-core.mjs) | 28 |
| RESUME-001 | [`resume-builder.js`](../resume-builder.js), [`resume-builder-core.mjs`](../resume-builder-core.mjs) | 43 |
| OCR-001 | [`ocr.js`](../ocr.js), [`app.js`](../app.js) | 23 |
| FONT-MANAGER-001 | [`font-manager.js`](../font-manager.js), [`font-manager-core.mjs`](../font-manager-core.mjs), [`google-font-catalog.mjs`](../google-font-catalog.mjs) | 81 |
| SIZE-CONTROLS-001 | [`document-size-controls.js`](../document-size-controls.js), [`document-size-core.mjs`](../document-size-core.mjs), [`pdf-word-editor.js`](../pdf-word-editor.js) | 25 |
| AUTH-001 | [`backend/email-auth.mjs`](../backend/email-auth.mjs), [`backend/oauth.mjs`](../backend/oauth.mjs), [`backend/security.mjs`](../backend/security.mjs), [`studio.js`](../studio.js) | 42 |
| WORKSPACE-001 | [`studio.js`](../studio.js), [`server.mjs`](../server.mjs) | 35 |
| PROCESSING-001 | [`backend/processing.mjs`](../backend/processing.mjs), [`backend/worker.mjs`](../backend/worker.mjs), [`backend/converter.py`](../backend/converter.py), [`backend/docproc/app.py`](../backend/docproc/app.py) | 59 |
| SHARED-PREVIEW-001 | [`app.js`](../app.js), [`pdf-tools.js`](../pdf-tools.js), [`pdf-advanced-tools.js`](../pdf-advanced-tools.js), [`pdf-word-editor.js`](../pdf-word-editor.js) | 58 |
| SHARED-EXPORT-001 | [`app.js`](../app.js), [`pdf-tools.js`](../pdf-tools.js), [`pdf-advanced-tools.js`](../pdf-advanced-tools.js), [`frontend/document-editor.ts`](../frontend/document-editor.ts) | 22 |
| SHARED-DOWNLOAD-001 | [`app.js`](../app.js), [`pdf-tools.js`](../pdf-tools.js), [`pdf-advanced-tools.js`](../pdf-advanced-tools.js), [`pdf-word-editor.js`](../pdf-word-editor.js), [`studio.js`](../studio.js) | 14 |
| INFRA-CLOUDFLARE-001 | [`wrangler.jsonc`](../wrangler.jsonc), [`cloudflare-worker.mjs`](../cloudflare-worker.mjs), [`functions/api/ai/[[path]].js`](../functions/api/ai/%5B%5Bpath%5D%5D.js), [`.github/workflows/platform.yml`](../.github/workflows/platform.yml) | 2 |
| INFRA-API-001 | [`server.mjs`](../server.mjs), [`backend/`](../backend/) | 152 |
| INFRA-DATABASE-001 | [`backend/db.mjs`](../backend/db.mjs), [`backend/migrate.mjs`](../backend/migrate.mjs), [`migrations/`](../migrations/) | 6 |
| INFRA-CI-001 | [`.github/workflows/platform.yml`](../.github/workflows/platform.yml) | 0 |
<!-- PROJECT-INDEX:END -->

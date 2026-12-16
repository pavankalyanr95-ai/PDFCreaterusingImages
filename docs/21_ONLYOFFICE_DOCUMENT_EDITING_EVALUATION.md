# ONLYOFFICE document-editing engine evaluation

**Status: evaluation PoC plus opt-in integration; the active Edit PDF route
now loads ONLYOFFICE instead of the legacy fixed-width editor.** The Express
routes, FastAPI processor, Docker targets, private service networks, Nginx
hostname route, secret initialization, PDF.js previews and export UI are
wired in source. The local environment has no Docker executable and PyMuPDF
is not installed, so reconstruction, Document Server startup, save callbacks,
force-save, real editing, pagination and downloads remain unverified.
AGPL-3.0 legal review is still required. No Cloudflare Tunnel was created or
activated.

## Recommendation

Use ONLYOFFICE Docs as the primary DOCX editing engine for the Edit PDF
workflow, subject to licensing approval and a Docker-hosted end-to-end fidelity
gate. The active route has no fixed-width editor fallback. Use PDF.js only for
PDF source/final rendering, text extraction and page navigation. Do not claim
that a converted DOCX is a lossless editable representation of arbitrary PDFs.

The pipeline should be:

```mermaid
flowchart LR
  Browser -->|source PDF| KAI[Existing Express/API boundary]
  KAI --> Proc[Private FastAPI document processor]
  Proc --> Analyze[PyMuPDF structure/font/layout report]
  Analyze --> Rebuild[pdf2docx reconstruction + warnings]
  Rebuild -->|editable DOCX| Store[Private temporary document store]
  Browser -->|signed editor config| Docs[ONLYOFFICE Docs]
  Docs -->|fetch DOCX / save callback| KAI
  KAI -->|latest DOCX| Docs
  Docs -->|PDF export| KAI
  KAI --> Optimize[Lossless qpdf/pikepdf pass + validation]
  Optimize -->|exact artifact| Browser
  Browser -->|render final PDF and navigate pages| PDFjs[PDF.js]
```

The source PDF remains immutable and is shown beside the reconstructed output.
The DOCX is the editor's source of truth. Each saved revision receives a new
ONLYOFFICE document key. The server reports missing text/font mappings,
unmatched page geometry, and unsupported or unrepresented objects instead of
silently treating them as preserved. Comparing the final PDF against the
original should include page count, extracted text, source/font mappings, and
PDF.js-rendered page differences; it cannot establish semantic equivalence
for every file.

## Repository fit

- The main tools are a framework-free browser app (`index.html`, `app.js`,
  `pdf-tools.js`, `pdf-word-editor.js`); React/Vite provides navigation and
  tool cards rather than the document editor. `pdf-preview-editor.js` is no
  longer loaded by the Edit PDF route.
- PDF.js 4.10.38, PDF-lib 1.17.1 and `@pdf-lib/fontkit` 1.1.1 are already
  installed and bundled locally. Keep PDF.js as the PDF renderer/extractor.
- Express already owns sessions, same-origin/CSRF checks, bounded uploads,
  a Postgres job queue, and private static/API surfaces. The existing worker
  invokes a Python converter; its current outputs do not include DOCX
  reconstruction.
- Docker Compose already has an opt-in named-tunnel profile that routes
  through Nginx. A public Cloudflare Workers static deployment cannot run
  Document Server or FastAPI; editing requires the self-hosted backend (or
  another explicitly configured backend origin).
- The current PDF reflow implementation is text-only. It does not preserve
  source images, tables, fonts, columns or complex layout; it must not be
  relabeled as the target editing engine.

## Editor comparison

| Candidate | Editing/reflow and reconstruction fit | Accuracy limits | Licensing and indicative cost | Deployment / React |
|---|---|---|---|---|
| **ONLYOFFICE Docs** | Strongest open-source office-style DOCX editor in this set; paragraphs, tables, images, page layout, editing, document conversion. Use the Docs API inside the existing workspace. PDF-to-DOCX reconstruction is a separate preprocessing step. | Office editing does not recover PDF semantics. Accuracy is dominated by pdf2docx/PyMuPDF and must be measured per document. | Community Document Server is AGPL-3.0; assess network-use/source obligations and integration boundary with counsel. Official page currently lists Home at $149/server/year (10 users), Enterprise from $33/connection/year (50 minimum), and Developer as quote-based from 250 connections. A public SaaS/OEM use should be priced/cleared with ONLYOFFICE before rollout. | Self-hosted Docker service; official baseline: 2 CPU cores, 4 GB RAM and 40 GB disk. Embedded through the Docs JavaScript API/iframe; frontend can be React or plain JS. Requires KAI file download/save-callback integration and JWT. **Recommended after license and Docker gates.** |
| **Tiptap** | Excellent React-native rich-text editing and flexible custom UI; reflow comes from web layout. DOCX import/export and page-based layout/collaboration are available in the paid platform tier; open-source core alone is not a full Word-compatible page engine. | Does not reconstruct PDF. Requires a custom PDF-to-document model and DOCX/PDF export or paid services. | Editor core MIT/free. Current platform pricing lists Start $49/month annual ($59 monthly), Team $149 annual ($179 monthly), Business $999 annual ($1,199 monthly); capabilities differ by tier. | React-first and can be self-hosted/custom-built. Lowest UI integration friction, highest custom document-engine work. |
| **Collabora Online** | Mature LibreOffice-derived office editor with broad DOCX/ODT support, tables, images and pagination. PDF-to-DOCX reconstruction remains external. | Similar conversion/reflow uncertainty after PDF import; not a semantic PDF reconstruction engine. | CODE/Development Edition is free for home/testing/startups and rolling release; business subscriptions are paid per user (official pricing page lists regional rates and support tiers). Confirm production eligibility. | Self-hosted CODE Docker image; iframe/WOPI-style host integration; React-compatible via its web integration rather than native React UI. |
| **Apryse WebViewer** | Commercial PDF/Office viewing, PDF editing/annotation and Office conversion capabilities; attractive if precise in-place PDF operations outweigh Word-style reflow. | Its PDF editing is not proof of arbitrary PDF-to-Word semantic reconstruction. Test vendor conversion on representative files. | Proprietary commercial SDK; production packages/license are required and pricing is quote-based. | Browser SDK/framework agnostic with React integration; client-side/optional server-side processing. |
| **Nutrient Web SDK** | Commercial web PDF and Office viewing/conversion, PDF editing, annotations and related document capabilities. | PDF-to-editable-flow reconstruction still needs a measured conversion path; PDF SDK features should not be equated with Word-like editing. | Proprietary commercial SDK; public pricing directs customers to sales/trial rather than a fixed public SDK rate. | WebAssembly/client-side and optional server processing; framework agnostic including React. |

**Decision:** ONLYOFFICE is the best fit for a full Word-like editing surface
with less custom editor work, but not inherently the best PDF reconstruction
engine. If AGPL/commercial terms or the Document Server resource footprint are
unacceptable, Tiptap is the open-source React-native fallback, with materially
more custom DOCX, pagination, conversion and compatibility work.

## Dependency assessment

| Component | Role | Recommendation / license note |
|---|---|---|
| ONLYOFFICE Docs Community or Developer | DOCX editor UI and DOCX/PDF conversion | Add as a separately version-pinned container only after license approval. Community Document Server source is AGPL-3.0; the Developer edition is commercial/quote-based. |
| PyMuPDF 1.26.7 | PDF blocks, spans, fonts, images, drawings, page geometry and text analysis | Useful for diagnostics; **dual-licensed AGPL-3.0 or commercial**. Commercial hosting should resolve licensing first. It is not a layout reconstruction engine by itself. |
| pdf2docx 0.5.8 | Heuristic PDF-to-editable-DOCX reconstruction | PoC candidate (upstream MIT license); depends on PyMuPDF, python-docx, OpenCV, fontTools and others. Must review the full transitive license set. Never claim lossless output. |
| FastAPI | Internal Python document-processing API | Appropriate to host CPU-heavy Python analysis/conversion separately. The current Express API remains the public auth/security boundary; FastAPI must not be exposed directly. FastAPI is MIT. |
| PDF.js (existing) | PDF source/final rendering, text extraction and page navigation | Retain and keep bundled same-origin. |
| PDF-lib (existing) | Supported PDF manipulations and validation | Retain; do not use it as the PDF-to-DOCX reconstruction engine. |
| Fontkit (existing) | Existing PDF font embedding/inspection | Reuse where supported. Do not add a second JS font parser without a demonstrated metadata gap. |
| OpenType.js | Potential font metadata and embedding-permission inspection | Defer; fontTools is already a pdf2docx transitive dependency and can inspect OpenType metadata server-side. Add only if tests identify a missing required field. |
| PaddleOCR | Optional scanned-page OCR/layout and table recognition | Defer until a measured comparison with the current Tesseract workflow. Adds large model/runtime downloads, CPU/GPU/memory cost, language model licensing review and an additional processing surface. |
| qpdf / pikepdf | Lossless PDF stream/object-structure optimization | Prefer pikepdf inside the Python processor (MPL-2.0, using qpdf); do not add both wrappers without need. Lossless compression cannot guarantee a requested target size. Validate text, page count, render and structure after saving. |
| Docker Compose | Private service deployment | Extend existing Compose only after licensing; pin a Document Server version/digest, keep ports private, use secret-file JWT config, persistent data/log/cache volumes and resource limits. |
| Cloudflare Tunnel | Optional secure ingress to existing self-hosted proxy | Reuse the repository's existing opt-in tunnel profile and route through Nginx; do not publish Document Server/FastAPI ports or create/start a tunnel during setup. |

The PoC's production-app dependencies remain unchanged. `poc/onlyoffice/requirements.txt`
is isolated and pins PyMuPDF/pdf2docx only for the experiment.

## Proposed API and trust boundaries

The following authenticated Express endpoints are **implemented in source but
not runtime verified**:

| Method and path | Purpose |
|---|---|
| `GET /api/document-edit/availability` | Report whether the private processor and ONLYOFFICE editor are configured. |
| `POST /api/document-edit/sessions` | Authenticated, same-origin PDF upload; reconstruct editable DOCX and create a 24-hour owner-bound session. |
| `GET /api/document-edit/sessions/:id` | Return owner-scoped page/font/object analysis and reconstruction warnings. |
| `POST /api/document-edit/sessions/:id/layout` | Set supported paper size/orientation in the temporary DOCX before opening the editor. |
| `GET /api/document-edit/sessions/:id/editor-config` | Issue short-lived ONLYOFFICE config/JWT for an owner-bound document revision and internal callback URL. |
| `GET /api/document-edit/engine/:id/docx` | Serve session DOCX to ONLYOFFICE after verifying a short-lived signed token. |
| `POST /api/document-edit/sessions/:id/callback` | Validate signed callback data and fetch only the configured Document Server origin; validate DOCX before saving a revision. |
| `POST /api/document-edit/sessions/:id/ocr` | Run PaddleOCR when using the optional OCR processor image; create editable text paragraphs and report that scanned backgrounds are not reconstructed. |
| `POST /api/document-edit/sessions/:id/export` | Force-save the active editor revision, return DOCX or convert to PDF, optionally optimize losslessly, and report actual size/target status. |
| `DELETE /api/document-edit/sessions/:id` | Remove the owner-bound temporary source, DOCX and analysis files. A scheduled/on-create expiry sweep removes abandoned sessions after 24 hours. |

The browser never receives the ONLYOFFICE signing secret. User routes use the
existing same-origin, session and CSRF middleware; processor calls use a
separate random internal token. Editor config, DOCX retrieval and callbacks
use short-lived JWTs. Callback URLs must match the configured Document Server
origin before retrieval. Uploads and exports are capped at 100 MiB, source
PDFs at 100 pages, creation/OCR are rate-limited, and session files expire
after 24 hours. The static Cloudflare Worker does not provide or proxy this server feature.
The editor currently calls the same-origin self-hosted KAI API; Cloudflare
production needs an approved backend routing/proxy configuration before it
can use document editing.

## Docker and routing

The integration is implemented as opt-in Compose profiles; neither profile is
part of default startup and the tunnel profile remains independent:

```yaml
services:
  document-server:
    image: onlyoffice/documentserver:9.2.1
    profiles: [document-editing]
    restart: unless-stopped
    environment:
      JWT_ENABLED: "true"
      JWT_HEADER: Authorization
    secrets: [onlyoffice_jwt_secret]
    entrypoint: ["/bin/bash", "/kai/onlyoffice-entrypoint.sh"]
    networks: [front]
    # No published ports; a secret-file wrapper injects JWT_SECRET.

  docproc:
    build: {context: ., target: docproc}
    profiles: [document-editing]
    restart: unless-stopped
    networks: [document-data]
    # No published ports; API uses the dedicated internal network.
```

The Compose file adds named storage for temporary sessions and ONLYOFFICE
state/logs, CPU/memory/PID limits, read-only FastAPI containers, internal API
secrets and an Nginx WebSocket proxy for a dedicated editor hostname. Update
`server_name docs.example.com` in `ops/nginx.conf` and set
`ONLYOFFICE_PUBLIC_URL` to that origin. Document Server's secret is loaded by
`ops/onlyoffice-entrypoint.sh`; it is not stored in Compose YAML. The base
processor installs PyMuPDF, pdf2docx, FastAPI, python-docx, fontTools and
pikepdf (backed by qpdf). The optional `docproc-ocr` image adds PaddleOCR and
builds its model cache into the image; that running container has no external
network. Existing browser PDF.js, PDF-lib and `@pdf-lib/fontkit` are reused.
OpenType.js is not added because it duplicates font metadata coverage already
provided by fontTools and existing fontkit use. The Cloudflare Tunnel profile
is not activated or automatically routed by this integration.

## Reconstruction PoC and baseline tests

The reproducible synthetic fixture and evaluator are in `poc/onlyoffice/`.
They use no uploaded/private files. On this host, isolated Python 3.12
dependencies PyMuPDF 1.26.7 and pdf2docx 0.5.8 completed a conversion:

| Metric | Result |
|---|---|
| Input | Two US Letter PDF pages generated with pdf-lib 1.17.1 |
| DOCX layout | First section remained 8.5 × 11 in; DOCX pagination was not measured without an office renderer |
| Extracted token recall | 50/51 = 98.04%; missing source token: `LOGO` |
| Tables | Correct 3-row table detected, plus one extra table-like title block |
| Font metadata | Source names Helvetica and Helvetica-Bold; DOCX uses Helvetica family and bold styling. No font bytes embedded or rendered. |
| Graphics/images | Input had no raster images and seven vector drawing objects on page 1; DOCX inline images: zero. Vector fidelity was not rendered/verified. |
| ONLYOFFICE edit/reflow and final PDF | **Not run**: Docker/Document Server unavailable. |

This is evidence that a basic reconstruction can preserve much of this
synthetic file's text and page size, while also missing content and confusing
layout. It is not a pass for exact reconstruction, image/logo preservation,
font fidelity, editing, or a full export/download workflow.

The current Playwright coverage verifies that Edit PDF loads the Word editor
route, renders the source through PDF.js, does not request the legacy
fixed-width editor, and blocks with an explanation when services are
unavailable. The API unit tests exercise session, callback and export
mediation. These do not launch ONLYOFFICE or validate paragraph reflow,
font/indentation preservation, source-content retention, final preview or
downloaded output. The ten requested document-edit regressions remain blocked
on a Docker-capable end-to-end environment.

## Implementation plan and acceptance gates

1. **License and deployment gate:** decide AGPL Community versus commercial
   Developer licensing with legal/vendor review; provide Docker host capacity
   (official Community baseline is 2 CPU cores, 4 GB RAM and 40 GB free disk)
   and confirm the self-hosted origin/tunnel policy.
2. **Reconstruction benchmark:** run a licensed, diverse, authorized corpus
   (simple paragraphs, embedded/subset fonts, columns, images, tables, lists,
   rotation, scans, multilingual text). Record text recall, structure,
   geometry, missing glyphs, font embedding permissions, per-page visual
   deltas, time and memory. OCR fallback is opt-in and confidence-marked.
3. **Isolated backend:** source integration exists for FastAPI/PyMuPDF/pdf2docx
   in a network-private, resource-limited container, mediated by Express auth
   and owner-bound temporary storage. Build and verify it on Docker.
4. **ONLYOFFICE host integration:** source integration exists for the pinned
   Document Server behind Nginx, JWT-secured callbacks, WebSocket routing and
   session cleanup. Verify it; do not expose the service or secret directly.
5. **Editor workspace:** ONLYOFFICE is wired into the active Edit PDF route;
   verify reconstruction warnings and the original PDF.js reference.
6. **Export and validation:** exercise DOCX and PDF, paper-size settings,
   lossless pikepdf optimization, measured target status, exact-artifact
   PDF.js final preview and centralized download. Preserve the high-quality
   original result if a requested target cannot be achieved losslessly.
7. **Release gate:** integration E2E with Docker must prove edit-in-place,
   longer paragraph wrapping, page growth, source/output font report, table
   and image behavior, DOCX reopen, final PDF preview/download equality,
   callback/JWT rejection, owner isolation, size limits and cleanup. Publish
   only after both visual review and test thresholds pass; disclose all
   unhandled classes.

## Sources

- [ONLYOFFICE Docs API: integration flow](https://api.onlyoffice.com/docs/docs-api/get-started/how-it-works/)
- [ONLYOFFICE Docs API: document configuration](https://api.onlyoffice.com/docs/docs-api/usage-api/config/document/)
- [ONLYOFFICE Docs API: callback handler](https://api.onlyoffice.com/docs/docs-api/usage-api/callback-handler/)
- [ONLYOFFICE WOPI overview and host filtering](https://api.onlyoffice.com/docs/docs-api/using-wopi/overview/)
- [ONLYOFFICE editions and license](https://github.com/ONLYOFFICE/DocumentServer#onlyoffice-document-server-editions)
- [ONLYOFFICE pricing](https://www.onlyoffice.com/pricing)
- [ONLYOFFICE Docker requirements](https://helpcenter.onlyoffice.com/docs/installation/community/docker/installing/install)
- [Tiptap React integration](https://tiptap.dev/docs/editor/getting-started/install/react) and [pricing/license](https://tiptap.dev/pricing)
- [Collabora CODE](https://www.collaboraoffice.com/code/) and [subscriptions](https://www.collaboraoffice.com/subscriptions/)
- [Apryse Office conversion](https://docs.apryse.com/web/ms-office/office.md) and [pricing](https://apryse.com/pricing)
- [Nutrient Web SDK](https://www.nutrient.io/sdk/web/) and [Office support](https://www.nutrient.io/guides/web/office/)
- [PyMuPDF license and documentation](https://pymupdf.readthedocs.io/en/latest/about.html)
- [pdf2docx license and documentation](https://pdf2docx.readthedocs.io/en/latest/license.html)

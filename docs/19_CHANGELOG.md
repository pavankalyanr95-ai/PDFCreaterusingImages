# 19 — Documentation changelog

## 2026-12-19 — Keep PDF editing open when a text color is unknown

- Matched RGB text across split and combined PDF.js runs by font. Replaced the color confirmation dialog with an inline note and kept the picker value for preview and export. Font substitution and glyph checks remain in place.
- Added a browser regression test for split text, unknown colors, manual overrides and exported RGB.

## 2026-12-19 — Edit text and place annotations on PDF pages

- Added a responsive PDF workspace with page thumbnails, pan, zoom, fit width, toggleable text guides, on-page typing and a Text styles panel. Save changes validates a pending draft and includes style-only changes and page order edits.
- Added draggable, resizable highlights, rectangles, ellipses and local PNG/JPEG images with undo, redo and PDF export. Text replacement remains a visual overlay and cannot redact source content.
- Updated the offline shell, initialized the shared font catalog once and added browser coverage for navigation, inline editing, styles, objects and exported files.

## 2026-12-19 — Preserve PDF replacement sizes and check font permissions

- Keep fractional point sizes, measure replacements with PDF fonts and wrap within available space. Check glyph availability before applying edits. Detect simple RGB fills and ask before using an unknown color in preservation mode.
- Read Fontkit embedding flags and request approval for system-to-PDF font substitutions in direct replacements and structured exports. Add download checks for wrapping, size and color.

## 2026-12-19 — Fix offline PDF editor caching

- Refresh the app-shell cache with the exact PDF editor and font manager URLs loaded by the page. The regression test now checks both scripts when their versions change.

## 2026-12-18 — Fix PDF optimization integration and stale assertions

- Pass the PDF editor status element to the shared local optimization option so reflowed exports expose the optional optimized-copy action.
- Add the missing PDF compression controls and serve/cache the dynamically imported optimizer as a public browser asset.
- Update PDF AI core tests to assert the active Cloudflare AI request limits and language catalog rather than an unused browser-local model/chunking contract.
- Correct the advanced PDF page-limit assertion to check PDF.js's `numPages` property.
- Remove an undefined processing-state assignment that stopped AI and workflow tools before execution, and fix PDF flattening's reassignment of a constant.
- Reuse the bundled PDF.js and pdf-lib runtimes in advanced PDF tools so PDF extraction, flattening and workflows do not rely on jsDelivr.
- Align the compression browser assertion with its documented best-effort behavior: validate the generated archive without requiring a size reduction.

## 2026-12-18 — Preserve reusable PDF source fonts through editing

- Fix source-font handling so PDF.js embedded font bytes and the reusable-font flag reach direct and structured PDF export; previously only the nested metadata flag was set, while exporters checked the missing top-level flag and skipped the embedded resource.
- Keep original font metadata and bytes when browser `FontFace` loading fails. The editor now warns and requires explicit font selection before applying a replacement that would otherwise preview with an unverified fallback.
- Add regression assertions for font-resource propagation and failed-font handling. This does not resolve source text color extraction, missing glyphs, unsupported shaping, or unavailable/licensing-restricted font resources.

## 2026-12-18 — Add optional Python PDF font diagnostics

- Enrich the existing self-hosted PyMuPDF analysis with fontTools metadata: PDF resource IDs, embedded family/full/PostScript names, numeric weight/width, style, metrics, Unicode coverage, variable axes, embedding flags and any available license metadata.
- Summarize observed font sizes/styles by page without returning PDF text, and show the inventory in the optional Word-like editing report.
- Keep the feature behind the existing authenticated, explicit self-hosted workflow; it does not install fonts, silently substitute them, or change browser-local PDF editing/Font Manager behavior on Cloudflare. No dependencies or public backend endpoints were added.

## 2026-12-18 — Manage PDF pages in the original-page editor

- Add browser-local controls to insert a blank page after the selected page, move pages earlier/later, and delete pages without allowing removal of the final page.
- Keep each source-page edit attached to its page through reordering; preserve original page objects/resources in the PDF-lib output and include page changes in undo/redo.
- Add Chromium regression coverage for insertion, export order, deletion, reordered text edits, undo and redo. Inserting pages from another PDF remains unsupported.
- Validation: PDF editor Chromium E2E passed (25 tests); Node tests passed (71 passed, 3 skipped); production build/typecheck and documentation checks passed. No live Cloudflare deployment test was run.

## 2026-12-18 — Preserve PDF font identity and resolve export fonts

- Retain PDF.js font resource IDs and exact numeric weights/styles through reconstruction and text selection; selecting text or filtering the Font Manager no longer changes formatting or selects an unrelated face.
- Reuse original embedded font bytes when possible and resolve explicitly selected registered faces for structured PDF output; validate required glyphs and embedding restrictions instead of silently substituting bundled fonts.
- Extend the existing Font Manager with authorized local-font discovery where supported and user-uploaded TTF/OTF/WOFF/WOFF2 registration. Non-embeddable formats remain preview-only; licensed TTF/OTF files are required for PDF embedding.
- Document remaining browser, Google Fonts format, subset-glyph, licensing and complex-script limitations. No new dependency or backend was added.
- Validation: full Node suite passed (71 passed, 3 skipped); PDF editor Chromium suite passed (23 tests); production build and documentation checks passed. Live Cloudflare behavior was not tested.

## 2026-12-18 — Fit longer replacements in original-page editing

- Automatically reduce oversized replacement text to fit its selected source line, while keeping editing and export in the original-PDF workspace.
- Honor an explicitly reduced font size even when Preserve Original Formatting remains enabled; reject only text that cannot fit at the 4 pt minimum.
- Add browser coverage verifying the fitted replacement is visible and present in the exported PDF.

## 2026-12-18 — Add page layout controls to PDF text reflow

- Add page-size presets (original, A3, A4, A5, Letter and Legal) and orientation (original, portrait, landscape) to the text-only reflow editor.
- Use the selected dimensions for exported pages and invalidate stale preview/download artifacts whenever layout changes.
- Add browser coverage checking exported PDF dimensions and preview invalidation.
- Validation: PDF editor Chromium E2E passed all 22 tests; 70 Node tests passed with 3 dependency-gated skips; production build and documentation checks passed.

## 2026-12-18 — Keep font fallback edits in original-page mode

- Honor a Font Manager family selected for a replacement even when Preserve Original Formatting remains checked, while retaining the source size/style settings.
- Keep missing-glyph errors in the original-page editing workspace and explain that a licensed full font can be selected.
- Add browser coverage for alternative-font export in original-page mode and for oversized replacement sizing without mode switching.
- Validation: PDF editor Chromium E2E passed all 23 tests; 70 Node tests passed with 3 dependency-gated skips; production build passed. Documentation checks passed.

## 2026-12-17 — Keep original-PDF editing controls with the page

- Move source-page replacement, page/font/formatting, add-text controls and edit status into the “Edit original PDF” workspace, so selecting a text line exposes its replacement field directly above the page.
- Add browser coverage for the visible inline controls, selected-text value and focused replacement input; refresh CSS/editor and service-worker asset versions.
- Validation: 70 Node tests passed with 3 dependency-gated skips; PDF editor browser suite passed all 22 tests; production build and documentation checks passed. Live Cloudflare behavior was not tested.

## 2026-12-17 — Preserve the original PDF for initial preview and untouched export

- Make the original PDF rendering the initial document workspace view instead of immediately replacing it with a generic reconstructed editor layout.
- Load usable embedded PDF.js font data into the structured editing view; retain PDF font resource identifiers and unrounded source paragraph bounds, and remove browser-default paragraph/heading spacing.
- Reuse the exact uploaded PDF bytes when content and export settings are unchanged; add a browser regression comparing original/final preview pixels at the same render scale and verify the download matches the source bytes.
- Keep original-page edits in the source-PDF mode and route their generated PDF through the revision-validated download service and actual-artifact final preview. Map direct replacements to DOCX only when there is exactly one reconstructed text-run match; reject ambiguous mappings.
- Wait for original and thumbnail rendering to finish before exposing editor-mode controls, and refresh the browser asset cache for the updated editor.
- Edited-document PDF reconstruction remains text-focused and does not preserve source graphics, exact page layout, colors or all original font resources.
- Validation: 73 Node tests passed with 3 dependency-gated skips; PDF editor browser suite passed all 22 tests in Chromium; production build and documentation checks passed. Cross-feature Playwright and live Cloudflare production checks were not repeated.

## 2026-12-17 — Activate browser-first structured PDF editor and artifact downloads

- Connect PDF upload to the existing PDF.js reconstruction model and Tiptap editor; preserve page boundaries and inferred paragraph, font, indentation and line-spacing metadata.
- Add the three-panel structured editing workspace with page thumbnails, formatting controls, paper/target size settings, original/final preview modes and accessible save/download buttons.
- Generate and validate searchable wrapped/paginated PDF and editable DOCX artifacts from the same revisioned editor state. Final PDF preview and browser download use the same validated Blob; edits invalidate stale exports.
- Add a shared browser download service with MIME/signature checks, safe filenames, repeatable downloads and delayed object-URL cleanup.
- Return explicit unavailable optional-backend capability from the Cloudflare Worker and JSON 404 responses for other API paths; stop checking the backend automatically during local PDF upload.
- Add model, worker-routing, download-service and Playwright download tests. Structured reconstruction does not yet retain source images, vector artwork, page backgrounds or exact embedded fonts; see feature notes and test evidence.
- Validation: 70 Node tests passed and 3 dependency-gated tests skipped; all 58 Playwright tests and the focused 19-test PDF editor rerun passed in Chromium. Production build and documentation checks passed. Firefox, Safari and live Cloudflare production verification were not run.

## 2026-12-18 — Prevent stale source index from failing CI

- Regenerate the derived project source index in GitHub Actions before running `docs:check`, so the check runs against the merged checkout and does not fail because a contributing branch omitted generated index updates.
- Document the CI behavior under `INFRA-CI-001` and index maintenance.

## 2026-12-17 — Add centralized project source index

- Create `documents/PROJECT_INFRA.md` as the primary feature, architecture, source, dependency, route and test navigation reference, with stable feature IDs and architecture diagrams.
- Add `scripts/update-project-index.mjs`, `npm run docs:update` and `npm run docs:check`; use new development dependency `@babel/parser` with Python `ast` to generate syntax-aware symbol/import mappings while preserving manually maintained sections.
- Add persistent Copilot instructions requiring targeted index-first investigation and documentation updates; run the freshness check in GitHub Actions.
- Correct the PDF feature inventory's contradictory claims: readable-file rebuild, authorized rasterized unlock and text-only comparison are present; certified PDF/A and cryptographic signatures are not.

## 2026-12-15 — Wire opt-in ONLYOFFICE PDF editing

- Add private FastAPI/PyMuPDF/pdf2docx/pikepdf processing, Express session/JWT/callback/export routes, and opt-in `document-editing` Docker Compose services.
- Add ONLYOFFICE Community behind a dedicated Nginx hostname with WebSocket forwarding, file-secret JWT setup and no published Document Server/processor ports; the Cloudflare Tunnel remains untouched.
- Embed the editor path in Edit PDF with source/final PDF.js previews, page layout selection, DOCX/PDF downloads, target-size measurement, font/reconstruction warnings and optional PaddleOCR profile.
- Document that OCR reconstruction is text-only, PDF reconstruction is heuristic, AGPL-3.0 review is required, and live Docker/ONLYOFFICE behavior is unverified because Docker is unavailable.

## 2026-12-15 — Evaluate ONLYOFFICE document editing

- Compare ONLYOFFICE, Tiptap, Collabora Online, Apryse and Nutrient for the current browser/Express/Compose architecture, licensing, fidelity limits and deployment costs.
- Add a generated synthetic PDF-to-DOCX reconstruction PoC and document its measured text, layout and font limitations; no Document Server integration is deployed.

## 2026-12-15 — Centralize browser document downloads

- Route Image to Document, PDF utility, advanced PDF and PDF editor automatic downloads through one browser helper with empty-artifact checks, safe filenames and temporary object URL cleanup.
- Keep the PDF editor's manual download link as a fallback and add focused helper and wiring tests.

## 2026-12-15 — Route long PDF replacements into reflow editing

- Replace the dead-end width warning with an explicit continuation action into full-document mode; apply the longer replacement automatically only when the extracted text contains one exact match.
- Verify the manual download link yields the generated, edited PDF and refresh the editor/offline cache versions.

## 2026-12-15 — Add full-document text reflow to PDF Edit

- Add a separate text-reflow mode for selectable-text PDFs with editable document text, measured line wrapping, automatic pagination, generated-PDF validation and page-by-page preview before download.
- Keep original-page direct editing as the default and disclose that reflow output does not retain source images, tables, complex layout or exact formatting.
- Add browser coverage for expanded paragraphs, dates, numeric values and the downloaded multi-page artifact; refresh the offline shell assets.

## 2026-12-15 — Restore PDF editor downloads

- Add the missing fallback download link expected by the PDF editor, preventing the missing-element error during PDF loading and allowing manual downloads when automatic downloads are blocked.
- Update the editor guide and offline app-shell cache.

## 2026-12-15 — Make the PDF editor download fallback prominent

- Style the generated-file fallback as a primary download button and clarify the export status for browsers that block automatic downloads.
- Refresh the offline app-shell cache and cover the fallback label in the browser test.

## 2026-12-15 — Restore image OCR review and artifact previews

- Restore the editable OCR review flow, language selection, TIFF decoding, and preview-before-download for generated PDF and Word files.
- Make static markup tests independent of attribute ordering and whitespace.
- Update browser tests for review-before-download exports and template gallery selection; include the document size controls module in published static assets.

## 2026-12-15 — Expand the local resume builder

- Add ten selectable resume layouts sharing one normalized data model, with search, favorites and template switching that preserves details.
- Add local PDF/DOCX/TXT/image extraction and a field-review step; fill-blank is the default and replacing entered values requires confirmation.
- Add browser-local draft save/recovery, accent and profile photo appearance controls, and keep PDF/Word export available.
- Document that scanned-PDF OCR, backend persistence, full crop controls, exact DOCX template rendering and advanced pagination remain future work.

## 2026-12-15 — Rename Image to Document and add OCR review

- Add `/tools/image-to-document` while preserving `/tools/images-to-pdf` as a client-side compatibility redirect.
- Support TIFF decoding, page file/dimension metadata, drag reorder, per-page OCR selection, and English/Telugu OCR worker selection.
- Keep OCR text in an editable page model, highlight low-confidence lines, preserve unpositioned OCR text, and add preview-before-download exports to DOCX, TXT, HTML and Markdown.
- Preserve OCR bounding-box indentation relative to the page's printable area in the editable preview and generated DOCX.
- Render generated PDF and DOCX artifacts before download; document that Mammoth previews content but does not guarantee Word pagination fidelity.
- Retry empty OCR results with a contrast-normalized copy and retain recognized text returned without line-coordinate metadata.

## 2026-12-14 — Display introductory app version

- Show `test.1.0.0.0` in the footer of the tools app, workspace, guide and policy pages.
- Document that this is the introductory test version.

## 2026-12-14 — Trim accidental PDF replacement whitespace

- Trim leading and trailing spaces from replacement text when applied, and warn that shorter visual-overlay replacements do not reflow neighboring PDF text.
- Add browser coverage for normalized preview/export text and refresh the editor's offline cache version.

## 2026-12-14 — Make PDF text selection immediate

- Select a text target on primary pointer-down so the selected text and replacement field update without relying on click synthesis; retain keyboard activation.
- Add browser coverage for selection before releasing the pointer and refresh the offline editor asset version.

## 2026-12-14 — Add React page routing

- Give each local tool, PDF utility, workspace view and account form a bookmarkable URL. Browser Back and Forward follow navigation between views.
- Serve direct page requests through the local preview, Express and the Cloudflare static build. Preserve existing HTML links, tool bookmarks and policy section links.

## 2026-12-14 — Respect Docker CPU capacity in CI

- Make the self-hosted AI container CPU limit configurable and cap it to two CPUs in the Compose smoke test, avoiding startup failures on two-CPU runners.
- Document `AI_CPUS` and its default for self-hosted deployments.

## 2026-12-14 — Configure Cloudflare preview AI binding

- Add the Workers AI `AI` binding to Wrangler's local preview configuration so `npx wrangler preview` can initialize.
- Clarify that production releases use `npx wrangler deploy`, not the preview command.

## 2026-12-14 — Bundle PDF editor processing engines for Cloudflare

- Bundle PDF.js, PDF-lib and fontkit into same-origin static assets and ship the matching PDF.js worker, CMaps and standard fonts with Cloudflare builds.
- Configure PDF.js to load worker/font resources from the deployed site and use the shared local runtime for PDF preview and export.
- Remove PDF.js/PDF-lib CDN reliance from the editor and related PDF operations; update offline worker caching and verify editing with all jsDelivr requests blocked.

## 2026-12-14 — Begin React and TypeScript frontend migration

- Replace the static homepage tool cards with a typed React component bundled by Vite.
- Keep existing tool workflows, Express API, Python worker and their current navigation behavior through a small app bridge; the remaining browser modules are not yet migrated.
- Include the bundle in the allowlisted preview, static Cloudflare build, API static route, Docker image and offline shell.
- Add strict type-checking and a browser test for React-to-existing-workspace navigation.

## 2026-12-14 — Improve PDF text selection and editing safeguards

- Remove detected-text item counts and calculate clipped hit regions from PDF text transforms, including rotated text and rotated pages.
- Show detected source font metadata, default to preserving detected font/size/style, and add undo/redo history for annotations, form edits and text replacements.
- Stop silently substituting fonts or shrinking long replacements. Require a matching embedded/source font or explicit font choice, and report missing glyphs and unavailable font data.
- Clarify that current PDF-lib replacement remains a visual overlay and cannot erase arbitrary source text; refresh editor, stylesheet and offline cache versions.
- Remove the separate page text list and expose the searchable 1,961-family Google Fonts catalog directly in the PDF editor's open Font Manager.
- Add browser coverage for hover/click selection, rotation, missing glyphs, rejected long replacements, undo/redo and multi-page edits.

## 2026-12-14 — Fix PDF replacement exports and resume import caching

- Check that the export font contains the replacement characters. Use a compatible standard PDF font when an embedded font subset lacks a character, or identify the page that needs a different font.
- Allow an applied line to be revised or restored before download. Verify the downloaded text against a generated PDF with an embedded font subset in Chrome.
- Clear the line list when switching PDFs or pages, and fit longer replacements within their original line during export.
- Load the same version of the resume builder module that the service worker caches for PDF text import and live preview.

## 2026-12-14 — Restore line-by-line PDF editing

- Return the PDF editor to page/list-based single-line replacement with form editing and added text.
- Remove movable text boxes, shape and image insertion tools, and the missing-glyph font fallback.
- Refresh the application-shell cache so browsers load the restored editor.

## 2026-12-13 — Simplify PDF text editing

- Remove full-page inline text editing; keep page/list selection, single-line replacement, form editing, added text and export.
- Update editor guidance, tests and cached asset version.

## 2026-12-13 — Add PDF editor Playwright scenarios

- Add generated-PDF browser tests covering selectable text, replacement, page changes, forms, added text, font changes, blank pages and exported PDF contents.
- Add `npm run test:e2e`, Chromium setup in CI, and local browser-test instructions.

## 2026-12-13 — Make PDF text selection available in the editor

- Add a searchable page-text list that loads the chosen line into the replacement editor and focuses the replacement field.
- Keep the selectable list expanded and visibly mark the current line.
- Make selecting a line in in-place mode focus and select its inline text editor.
- Clarify the replacement steps and refresh cached editor assets.

## 2026-12-13 — Preserve embedded PDF fonts during text replacement

- Enable PDF.js font metadata/data extraction so embedded font bytes are available to the editor and export.
- Reset stale font overrides when selecting text, preserve detected source weight/style, and only load alternate fonts when an override was explicitly chosen.
- Refresh the PDF editor's offline asset version.

## 2026-12-13 — Improve PDF text hit testing

- Add page-coordinate fallback hit testing and slightly larger text targets for PDF text selection.
- Clearly report when the current PDF page has no detected editable text and refresh the editor cache.

## 2026-12-13 — Show selected PDF font in font manager

- Display the selected PDF text item's source font name in the font manager summary and details.
- Document that the 1,961-family Google Fonts catalog is separate from fonts embedded or named by a user's document.

## 2026-12-13 — Reuse document fonts during editing

- Load embedded font data exposed by PDF.js for PDF text-edit previews and embed that source font in edited PDF output where supported.
- Keep DOCX embedded-font preview/export behavior documented and disclose subset/missing-font limitations.

## 2026-12-13 — In-place PDF text editing

- Keep single-line replacement and add a page-by-page mode to edit all selectable horizontal PDF text items inline at their existing positions.
- Document limits for scanned/rotated text, longer replacements, and visual overlays; refresh editor assets and offline cache.

## 2026-12-13 — OCR image text to Word

- Add an English OCR-to-editable-Word export for selected images while keeping the existing image-preserving Word export.
- Estimate paragraph indentation, font size and vertical spacing from OCR line bounds; apply accepted page crops and require users to review OCR/layout accuracy.
- Add focused layout tests and refresh browser asset caching.

## 2026-12-13 — GitHub Actions Node.js runtime

- Upgrade checkout and setup-node actions to versions compatible with the Node.js 24 runner runtime, removing the deprecated Node.js 20 action-runtime warning.

## 2026-12-13 — Text input for AI summarizer

- Add a source selector for PDF extraction or entered/pasted text in the AI summarizer.
- Show a live character counter beside the input, enforce the 30,000-character limit, and require explicit consent before sending either text source.
- Split long summaries into smaller model-sized requests so the full character limit does not exceed per-inference input limits.
- Update the summarizer feature description and focused behavior tests.

## 2026-12-13 — Image-to-Word and appearance-preserving PDF-to-Word

- Add an image-to-DOCX export that places each selected image on its own page and honors accepted paper crops.
- Reuse decoded image data for crop preview refreshes and image-to-PDF conversion to avoid repeated decoding failures.
- Make page-image PDF-to-Word conversion the default, retain blank pages, and fit rendered pages to Word pages without distortion; keep editable-text and OCR modes available with clear fidelity notes.
- Add focused coverage for image fitting and export wiring, and refresh the browser asset cache/version.

## 2026-12-13 — PDF selection in AI tools and Resume builder

- Add a local PDF picker to AI summarizer and Translate PDF so users can provide a document before running either tool.
- Make Resume builder reachable from its homepage card and add local PDF text import with review before adding content to an existing section.

## 2026-12-13 — Enable consent-based Cloudflare AI and resume assistant

- Add same-origin Cloudflare Workers AI handlers for PDF summaries, 38-language translations, and resume analysis, grammar correction, and suggestions; validate text, origin, language/operation and enforce per-IP burst limits.
- Require explicit text-transfer consent, keep PDF extraction and resume data local otherwise, exclude resume contact details from AI requests, and provide review-before-apply corrections.
- Add Cloudflare Pages Function and Workers entrypoint adapters, wire the previously unlinked resume builder into the homepage, restore the missing Google Fonts catalog required by CI, update public asset caching, and add focused AI/resume tests.
- Add explicit Wrangler configuration and an automatic pre-deploy static build for the existing `kaistudio` Workers Static Assets service, preventing Pages auto-detection and missing-`dist` failures.

## 2026-12-12 — Domain metadata and sitemap

- Add canonical URLs and social sharing metadata for public pages on `kalstudio.win`.
- Mark the account workspace as noindex and add an allowlisted sitemap for public informational pages.
- Preserve the domain's Cloudflare-generated robots content signals.

## 2026-12-12 — Expanded local PDF utilities

- Add dedicated PDF utility entries for browser-local format conversion, page operations, OCR, comparison, signing, HTML print, image-based repair/unlock and multi-step workflows.
- Add explicit capability limits for text/layout conversions and do not claim PDF/A compliance.
- Allowlist and cache the new advanced PDF tool module and add focused routing/capability tests.

## 2026-12-12 — Focused PDF utility workspaces

- Add a dedicated PDF utility menu with a separate entry for each existing operation.
- Show only the selected utility's controls and provide direct navigation back to the PDF utility menu.
- Refresh cached asset versions and document the separate tool flows.

## 2026-12-12 — Make tool cards the homepage

- Show feature cards immediately on homepage load instead of hiding them in a dialog.
- Open the matching workspace from each card and add an All tools navigation action to return to the landing page.
- Refresh app-shell assets and update feature documentation.

## 2026-12-12 — Word export validation

- Validate the Word-to-Word export archive and set its DOCX media type before download, distinguishing it from the Word-to-PDF print workflow.

## 2026-12-12 — Easier image crop corner dragging

- Enlarge the four crop-corner drag targets so they remain easy to grab on high-resolution photos and explicitly enable pointer interaction.
- Refresh the app-shell cache and clarify the crop instructions.

## 2026-12-12 — AdSense verification and Workers static build

- Add a publisher meta tag and inactive AdSense snippet to the homepage and guide, plus the root seller record. Advertisements remain disabled.
- Add an original conversion guide, FAQs, About and Contact details, updated terms and privacy disclosures, and a browser-level advertising preference.
- Build an allowlisted static site with `npm run build`. Use the same public file list in the preview and Express, package the seller file in Docker, and apply scoped security headers in Workers. Refresh the offline shell and hide ad rails when printing.
- Add verification, asset-serving and privacy preference tests. Document production review, account-side CMP setup and release commands.

## 2026-12-12 — Centered compact content with side ad space

- Cap the centered main content at 960px and center 160×600 left/right ad slots in expanding rails on viewports 1440px and wider; hide the rails on narrower screens and leave slots unconnected to any ad provider.
- Remove the in-page install controls, PWA manifest, and iOS app-install metadata while preserving the offline service-worker cache; generic browser shortcuts remain browser-controlled.
- Remove the manifest from server/preview allowlists and bump the service-worker shell cache for the updated page and styles.

## 2026-12-12 — Editable paper edges for image-to-PDF

- Add per-image drag and keyboard controls for all four paper corners, including reset and a full-page crop preview.
- Allow manual edge setup when automatic detection misses a page; reject invalid outlines and preserve the original-image option.
- Use adaptive paper segmentation and add focused tests for segmentation and quadrilateral validation; bump the app-shell cache.

## 2026-12-12 — Safe temporary Cloudflare preview

- Add a loopback-only allowlisted static preview command that cannot expose repository metadata, arbitrary files, or account/API routes.
- Update Quick Tunnel and named Compose tunnel instructions, including local prerequisites and stop steps.

## 2026-12-11 — Keep JSON editors balanced before comparison

- Keep the empty copy-arrow grid column reserved so JSON B remains full-width before differences are shown.
- Hide the unused arrow controls without removing the desktop grid item; collapse the empty row on mobile.
- Bump the service-worker cache for the layout fix.

## 2026-12-11 — Format JSON files on load

- Pretty-print valid JSON files immediately after loading so minified files are readable in either editor.
- Keep invalid file contents visible and report the parse error; validate both editor contents before formatting either during comparison.
- Add formatter regression coverage and bump the service-worker cache.

## 2026-12-11 — JSON comparison line mapping

- Map JSON difference paths to source lines structurally so nested keys in arrays highlight the correct entries.
- Add regression coverage for repeated keys across array objects and bump the service-worker cache.

## 2026-12-11 — JSON comparison only

- Removed source-code analysis, copy and download tools from the app.
- Kept JSON A/B loading, automatic validation/formatting, recursive comparison, highlighted lines and directional copy controls as a dedicated JSON Compare tool; removed separate parser and minify actions.
- Updated the app navigation, Studio link, feature inventory, roadmap and service-worker cache.

## 2026-12-11 — PDF to Word page fitting

- Scale extracted PDF text to fit the target A4 content area, retaining source line indentation and spacing in the editable preview and Word export.
- Convert fitted PDF font sizes to Word's half-point units so the exported text uses the intended size.
- Keep the editable preview at the target page aspect ratio and add focused tests for PDF line grouping and page-fit calculations.
- Bump the app asset versions and precache the PDF-to-Word layout helper.

## 2026-12-11 — Per-image paper crop review

- Added local paper-edge analysis for selected and camera-captured images before PDF creation.
- Detected pages now open one-at-a-time in an original-versus-auto-crop preview; users explicitly accept the crop or keep the original for each image.
- Replaced rectangular bounding-box crops with four-corner detection and perspective correction; when only three corners are available, the missing corner is estimated from the visible edges.
- Improved shadowed-page detection by closing small gaps in the paper mask and fitting corners from the largest connected page region.
- Aligned PDF output details, page-size and target-size selectors, and the create action in a responsive footer grid.
- PDF creation uses only accepted crops, while undetected images remain unchanged. Crop analysis errors are shown and preserve the original.
- Updated the image/PDF feature inventory, roadmap distinction and PWA shell cache.

## 2026-12-11 — Code and JSON tools

- Added a Developer Studio entry and a Code & JSON tab to the on-device tools.
- Added local source-file parsing with language detection, line/word/character/byte counts, longest-line and blank-line metrics, and JavaScript-style bracket scanning.
- Added JSON A/B file loading, validation, formatting, minifying and recursive path/value comparison.
- All source and JSON analysis runs in the browser; no file contents are uploaded.
- Added synchronized line-number gutters to JSON A/B editors and numbered each JSON comparison difference row.
- Added red line highlighting to JSON A and JSON B for changed, added and removed difference paths after comparison.
- Made each comparison difference actionable with arrow buttons to copy its path from either JSON document into the other, updating the editors and comparison.
- Positioned copy arrows between the JSON A and B editors beside their highlighted line differences.
- Updated the PWA shell cache and focused documentation entries.

## 2026-12-11 — Browser font manager

- Added a reusable font manager with a curated, searchable Google/system font catalog, category and language filters, preview, weight/size/color/highlight/spacing and text-style controls, and local favorites/recent selections.
- Added size/signature validation and browser-local IndexedDB storage for TTF, OTF, WOFF and WOFF2 uploads; fontkit and pdf-lib embed supported uploaded or cached Google font faces in generated PDFs.
- Integrated font selection and formatting into text-to-PDF/Word, PDF text replacement/annotation, and editable Word/PDF conversion previews. Google font subsets load on demand without sending document text to Google and can be cached locally for offline use.
- Bumped the PWA shell version and cached the font manager modules.
- Documented limitations: font licenses are not verified; DOCX references rather than embeds newly selected fonts; PDF export cannot shape right-to-left, Indic, or other complex scripts, or combine multiple Google script subsets into one font.
- Added focused unit tests for upload signatures, size limits, weight parsing, script ranges and catalog coverage. Browser rendering and document export remain subject to runtime verification.
- Corrected language-filter metadata and expanded script-specific Noto font choices; load required subsets for the actual document text and align PDF letter-spacing, decoration, and script formatting with previews.
- Bumped the PWA shell cache and asset versions for the final editor and export changes.

## 2026-12-11 — PDF preview text replacement

- Made PDF to PDF open in its existing preview editor by default.
- Added selection and visual replacement of selectable horizontal text on unrotated pages, retaining existing form-field editing and added-text tools.
- Aligned replacement overlays and exported text to the source text baseline and dimensions; initialize replacement font size from selected text and approximate available standard-font family/style.
- Updated font sizing to accept fractional point sizes and revised the offline cache version.
- Made applied replacement overlays selectable and keyboard-activatable for repeated editing; fit preview text into the original text bounds.
- Read PDF.js source font metadata and retain detected serif/sans/monospace family plus bold/italic variants in replacement previews and exports.
- Bumped the PWA shell version to refresh these repeat-edit changes for installed clients.
- Clarified that replacements are white overlays and do not securely erase underlying PDF content.
- Updated the PDF preview styles and PWA cache version so clients receive the editor changes.

## 2026-12-11 — Technical documentation package

- Added architecture, structure, stack, feature inventory, setup, operations, Cloudflare, Git, database, processing, animation, security, testing, troubleshooting, recovery, roadmap and deployment guides under `docs/`.
- Added master reference and repository instructions for future development.
- Updated README with documentation navigation and verification limitations.
- No application runtime code, migrations, tests, dependencies, database contents, tunnel or deployments changed.
- Documentation commands were checked against repository source/configuration and available Git metadata. Node/npm, Docker, cloudflared and PostgreSQL client utilities were unavailable, so execution and live validation remain pending.

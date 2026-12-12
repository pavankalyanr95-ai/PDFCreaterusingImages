# 19 — Documentation changelog

## 2026-12-12 — Optimize downloaded outputs and improve local PDF AI

- Add an optional local optimization/download action after generated PDF, image, Office/archive and text outputs while preserving the original file and only downloading a copy when it is smaller.
- Keep PDF optimization content-preserving; make image re-encoding and text-to-ZIP behavior explicit in the action and status.
- Use 8-bit Transformers.js inference and smaller summarization/translation text chunks to reduce memory use and avoid oversized translation inputs.
- Explain that files saved by browser print dialogs cannot be automatically re-optimized by the app.
- Cache and serve the optimizer module and add tests for output actions, AI inference configuration and chunk sizes.

## 2026-12-12 — Complete Google Fonts catalog and source recognition

- Bundle the current 1,961-family Google Fonts metadata snapshot and expose its families, categories, scripts, weights and italic variants in the font manager.
- Add `npm run fonts:update` to refresh the snapshot from Google's public metadata endpoint.
- Detect matching Google family names in imported Word and PDF documents, including common PDF subset/style suffixes, and load the needed font faces locally for conversion previews.
- Keep document text on-device; Google receives only family/style/subset font requests. DOCX output references but does not embed newly downloaded Google fonts.
- Refresh the app-shell asset list and add focused catalog/source-font matching tests.

## 2026-12-12 — Configure local PDF AI

- Add browser-local PDF summarization with a quantized DistilBART model and PDF translation with M2M100 for 37 selectable languages.
- Extract selectable PDF text on-device, chunk within bounded model input, show first-use model download progress, and offer downloadable text results; scanned PDFs must use OCR first.
- Disclose that model/runtime files download from jsDelivr and Hugging Face (about 300 MB / 650 MB on first use), while document text is never sent to those hosts.
- Cache the AI helper in the app shell and add focused tests for chunking and model/language configuration.

## 2026-12-12 — Improve PDF tool reliability

- Fix drawn-signature controls so adding or clearing a stroke immediately enables/disables PDF export correctly.
- Bound PDF.js and PDF-lib based advanced operations to 100 pages, and release PDF.js documents after text extraction, OCR, rendering, and rebuild operations.
- Add an explicit opt-in image compression mode, retain the original when neither mode reduces size, and report each file's actual outcome.
- Refresh the service-worker shell and script URLs so clients load the updated PDF tools.

## 2026-12-12 — Domain metadata and sitemap

- Add canonical URLs and social sharing metadata for public pages on `kalstudio.win`.
- Mark the account workspace as noindex and add an allowlisted sitemap for public informational pages.
- Preserve the domain's Cloudflare-generated robots content signals.

## 2026-12-12 — Expanded local PDF utilities

- Add dedicated PDF utility entries for browser-local format conversion, page operations, OCR, comparison, signing, HTML print, image-based repair/unlock and multi-step workflows.
- Add explicit capability limits for text/layout conversions and keep AI/translation unavailable without an on-device model; do not claim PDF/A compliance.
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

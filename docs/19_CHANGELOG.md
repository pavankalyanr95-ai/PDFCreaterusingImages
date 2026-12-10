# 19 — Documentation changelog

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

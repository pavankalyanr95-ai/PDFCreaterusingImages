# KAI Studio — browser-features source index

<!-- SYMBOL-GROUP:browser-features:START -->
## browser-features — generated source mapping

- Last indexed: 2026-12-17
- Indexed Git Commit: `c594d80a560fec58b884e13637ff093fd4285f5f`
- Index Schema Version: 1
- Source Index Status: ac772adf1c34375159af1162129bc1952cce68027f675d4c6d0a669cfab4778f
- Files: 34; symbols: 284; imports: 12; HTTP routes: 0

### Source-file lookup

| File | Lines | Feature IDs |
|---|---:|---|
| [`ad-privacy.js`](../../ad-privacy.js) | 42 | — |
| [`audio-transcript.js`](../../audio-transcript.js) | 147 | TEXT-TOOLS-001 |
| [`cloudflare-ai.mjs`](../../cloudflare-ai.mjs) | 195 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001 |
| [`cloudflare-worker.mjs`](../../cloudflare-worker.mjs) | 28 | INFRA-CLOUDFLARE-001 |
| [`code-tools-core.mjs`](../../code-tools-core.mjs) | 266 | JSON-COMPARE-001 |
| [`code-tools.js`](../../code-tools.js) | 257 | JSON-COMPARE-001 |
| [`compose.yaml`](../../compose.yaml) | 292 | — |
| [`document-download-service.js`](../../document-download-service.js) | 54 | — |
| [`font-manager-core.mjs`](../../font-manager-core.mjs) | 175 | FONT-MANAGER-001 |
| [`font-manager.js`](../../font-manager.js) | 762 | FONT-MANAGER-001 |
| [`google-font-catalog.mjs`](../../google-font-catalog.mjs) | 3 | FONT-MANAGER-001 |
| [`ocr.js`](../../ocr.js) | 109 | IMG-DOC-OCR-001, PDF-WORD-001, PDF-OCR-001, OCR-001 |
| [`page-routes.mjs`](../../page-routes.mjs) | 38 | APP-SHELL-001 |
| [`pdf-document-model.mjs`](../../pdf-document-model.mjs) | 280 | — |
| [`playwright.config.mjs`](../../playwright.config.mjs) | 29 | — |
| [`public-assets.mjs`](../../public-assets.mjs) | 54 | — |
| [`pwa.js`](../../pwa.js) | 14 | — |
| [`render.yaml`](../../render.yaml) | 23 | — |
| [`resume-builder-core.mjs`](../../resume-builder-core.mjs) | 233 | RESUME-001 |
| [`resume-builder.js`](../../resume-builder.js) | 768 | RESUME-001 |
| [`service-worker.js`](../../service-worker.js) | 80 | — |
| [`signature-account.js`](../../signature-account.js) | 381 | PDF-SIGN-001 |
| [`signature-config.js`](../../signature-config.js) | 8 | — |
| [`speech-transcriber.js`](../../speech-transcriber.js) | 111 | TEXT-TOOLS-001 |
| [`speech-transcription-worker.js`](../../speech-transcription-worker.js) | 39 | — |
| [`studio.css`](../../studio.css) | 144 | — |
| [`studio.js`](../../studio.js) | 422 | AUTH-001, WORKSPACE-001, SHARED-DOWNLOAD-001 |
| [`styles.css`](../../styles.css) | 1035 | — |
| [`text-dictation.js`](../../text-dictation.js) | 260 | TEXT-TOOLS-001 |
| [`theme.js`](../../theme.js) | 27 | — |
| [`vite.config.mjs`](../../vite.config.mjs) | 21 | — |
| [`vite.document-editor.config.mjs`](../../vite.document-editor.config.mjs) | 16 | — |
| [`vite.pdf-runtime.config.mjs`](../../vite.pdf-runtime.config.mjs) | 16 | — |
| [`wrangler.jsonc`](../../wrangler.jsonc) | 22 | INFRA-CLOUDFLARE-001 |

### Function and symbol lookup

Source locations are 1-based inclusive. The Python and Java parser limitations are stated in the primary index. Import sites are static syntax only; runtime dispatch and dynamic browser wiring are not a complete call graph.

| Symbol | Type | File | Lines | Feature IDs | Visibility / signature |
|---|---|---|---|---|---|
| sync | Function | [`ad-privacy.js`](../../ad-privacy.js#L9) | 9–25 | — | Internal<br>`sync()` |
| setStatus | Function | [`audio-transcript.js`](../../audio-transcript.js#L19) | 19–23 | TEXT-TOOLS-001 | Internal<br>`setStatus(message, state)` |
| updateTranscriptionControls | Function | [`audio-transcript.js`](../../audio-transcript.js#L25) | 25–28 | TEXT-TOOLS-001 | Internal<br>`updateTranscriptionControls()` |
| updateTranscriptActions | Function | [`audio-transcript.js`](../../audio-transcript.js#L30) | 30–34 | TEXT-TOOLS-001 | Internal<br>`updateTranscriptActions()` |
| clearTranscript | Function | [`audio-transcript.js`](../../audio-transcript.js#L36) | 36–40 | TEXT-TOOLS-001 | Internal<br>`clearTranscript()` |
| abortTranscription | Function | [`audio-transcript.js`](../../audio-transcript.js#L42) | 42–46 | TEXT-TOOLS-001 | Internal<br>`abortTranscription()` |
| selectAudio | Function | [`audio-transcript.js`](../../audio-transcript.js#L48) | 48–57 | TEXT-TOOLS-001 | Internal<br>`selectAudio(file, fromMicrophone = false)` |
| transcribeAudio | Function | [`audio-transcript.js`](../../audio-transcript.js#L59) | 59–96 | TEXT-TOOLS-001 | Internal<br>`transcribeAudio()` |
| onProgress | Function property | [`audio-transcript.js`](../../audio-transcript.js#L73) | 73–75 | TEXT-TOOLS-001 | Internal<br>`onProgress(message)` |
| insertTranscript | Function | [`audio-transcript.js`](../../audio-transcript.js#L98) | 98–115 | TEXT-TOOLS-001 | Internal<br>`insertTranscript()` |
| downloadTranscript | Function | [`audio-transcript.js`](../../audio-transcript.js#L117) | 117–124 | TEXT-TOOLS-001 | Internal<br>`downloadTranscript()` |
| setRecording | Method | [`audio-transcript.js`](../../audio-transcript.js#L141) | 141–144 | TEXT-TOOLS-001 | Internal<br>`setRecording(file)` |
| maxBodyBytes | Constant/configuration | [`cloudflare-ai.mjs`](../../cloudflare-ai.mjs#L8) | 8–8 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001 | Internal |
| jsonResponse | Function | [`cloudflare-ai.mjs`](../../cloudflare-ai.mjs#L17) | 17–22 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001 | Internal<br>`jsonResponse(status, payload)` |
| splitText | Function | [`cloudflare-ai.mjs`](../../cloudflare-ai.mjs#L24) | 24–47 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001 | Internal<br>`splitText(text, limit)` |
| allowRequest | Function | [`cloudflare-ai.mjs`](../../cloudflare-ai.mjs#L49) | 49–63 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001 | Internal<br>`allowRequest(ip, now = Date.now())` |
| readJsonBody | Function | [`cloudflare-ai.mjs`](../../cloudflare-ai.mjs#L65) | 65–87 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001 | Internal<br>`readJsonBody(request)` |
| bytes | Constant/configuration | [`cloudflare-ai.mjs`](../../cloudflare-ai.mjs#L80) | 80–80 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001 | Internal |
| summarize | Function | [`cloudflare-ai.mjs`](../../cloudflare-ai.mjs#L89) | 89–108 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001 | Internal<br>`summarize(ai, text)` |
| translate | Function | [`cloudflare-ai.mjs`](../../cloudflare-ai.mjs#L110) | 110–123 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001 | Internal<br>`translate(ai, text, sourceLanguage, targetLanguage)` |
| assistResume | Function | [`cloudflare-ai.mjs`](../../cloudflare-ai.mjs#L125) | 125–139 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001 | Internal<br>`assistResume(ai, text, operation)` |
| instructions | Constant/configuration | [`cloudflare-ai.mjs`](../../cloudflare-ai.mjs#L126) | 126–130 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001 | Internal |
| handleAiRequest | Function | [`cloudflare-ai.mjs`](../../cloudflare-ai.mjs#L141) | 141–194 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001 | Exported<br>`handleAiRequest(request, env)` |
| url | Constant/configuration | [`cloudflare-ai.mjs`](../../cloudflare-ai.mjs#L142) | 142–142 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001 | Internal |
| fetch | Method | [`cloudflare-worker.mjs`](../../cloudflare-worker.mjs#L4) | 4–26 | INFRA-CLOUDFLARE-001 | Internal<br>`fetch(request, env)` |
| parseJson | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L1) | 1–11 | JSON-COMPARE-001 | Exported<br>`parseJson(source)` |
| formatJson | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L13) | 13–15 | JSON-COMPARE-001 | Exported<br>`formatJson(source)` |
| valueLabel | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L17) | 17–22 | JSON-COMPARE-001 | Internal<br>`valueLabel(value)` |
| isObject | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L24) | 24–26 | JSON-COMPARE-001 | Internal<br>`isObject(value)` |
| pathForKey | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L28) | 28–30 | JSON-COMPARE-001 | Internal<br>`pathForKey(path, key)` |
| mapJsonLines | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L32) | 32–133 | JSON-COMPARE-001 | Exported<br>`mapJsonLines(source)` |
| lineAt | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L44) | 44–53 | JSON-COMPARE-001 | Internal<br>`lineAt(position)` |
| skipWhitespace | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L57) | 57–59 | JSON-COMPARE-001 | Internal<br>`skipWhitespace()` |
| readString | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L60) | 60–68 | JSON-COMPARE-001 | Internal<br>`readString()` |
| visit | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L70) | 70–129 | JSON-COMPARE-001 | Internal<br>`visit(path)` |
| compareJson | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L135) | 135–164 | JSON-COMPARE-001 | Exported<br>`compareJson(left, right)` |
| visit | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L138) | 138–160 | JSON-COMPARE-001 | Internal<br>`visit(a, b, path)` |
| parseJsonPath | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L166) | 166–201 | JSON-COMPARE-001 | Internal<br>`parseJsonPath(path)` |
| cloneJson | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L203) | 203–205 | JSON-COMPARE-001 | Internal<br>`cloneJson(value)` |
| hasJsonPath | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L207) | 207–214 | JSON-COMPARE-001 | Internal<br>`hasJsonPath(value, segments)` |
| writeJsonPath | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L216) | 216–244 | JSON-COMPARE-001 | Internal<br>`writeJsonPath(target, segments, value, remove)` |
| applyJsonCopy | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L246) | 246–259 | JSON-COMPARE-001 | Exported<br>`applyJsonCopy(leftValue, rightValue, path, sourceSide)` |
| formatJsonDifference | Function | [`code-tools-core.mjs`](../../code-tools-core.mjs#L261) | 261–265 | JSON-COMPARE-001 | Exported<br>`formatJsonDifference(difference)` |
| updateJsonLineNumbers | Function | [`code-tools.js`](../../code-tools.js#L13) | 13–16 | JSON-COMPARE-001 | Internal<br>`updateJsonLineNumbers(textarea, gutter)` |
| lineCount | Constant/configuration | [`code-tools.js`](../../code-tools.js#L14) | 14–14 | JSON-COMPARE-001 | Internal |
| syncJsonGutter | Function | [`code-tools.js`](../../code-tools.js#L18) | 18–20 | JSON-COMPARE-001 | Internal<br>`syncJsonGutter(textarea, gutter)` |
| clearJsonHighlights | Function | [`code-tools.js`](../../code-tools.js#L22) | 22–26 | JSON-COMPARE-001 | Internal<br>`clearJsonHighlights(textarea)` |
| clearJsonComparison | Function | [`code-tools.js`](../../code-tools.js#L28) | 28–37 | JSON-COMPARE-001 | Internal<br>`clearJsonComparison()` |
| highlightJsonLines | Function | [`code-tools.js`](../../code-tools.js#L39) | 39–64 | JSON-COMPARE-001 | Internal<br>`highlightJsonLines(textarea, lineNumbers)` |
| renderJsonCopyArrows | Function | [`code-tools.js`](../../code-tools.js#L66) | 66–97 | JSON-COMPARE-001 | Internal<br>`renderJsonCopyArrows(differences, linePairs)` |
| syncJsonCopyArrows | Function | [`code-tools.js`](../../code-tools.js#L99) | 99–104 | JSON-COMPARE-001 | Internal<br>`syncJsonCopyArrows()` |
| readJsonFile | Function | [`code-tools.js`](../../code-tools.js#L122) | 122–155 | JSON-COMPARE-001 | Internal<br>`readJsonFile(input, target)` |
| compareJsonDocuments | Function | [`code-tools.js`](../../code-tools.js#L160) | 160–232 | JSON-COMPARE-001 | Internal<br>`compareJsonDocuments(message = "")` |
| mimeTypes | Constant/configuration | [`document-download-service.js`](../../document-download-service.js#L4) | 4–7 | — | Internal |
| prepare | Function | [`document-download-service.js`](../../document-download-service.js#L10) | 10–22 | — | Internal<br>`prepare(blob, format, revision)` |
| bytes | Constant/configuration | [`document-download-service.js`](../../document-download-service.js#L16) | 16–16 | — | Internal |
| download | Function | [`document-download-service.js`](../../document-download-service.js#L24) | 24–50 | — | Internal<br>`download(artifact, filename)` |
| MAX_FONT_FILE_BYTES | Constant/configuration | [`font-manager-core.mjs`](../../font-manager-core.mjs#L3) | 3–3 | FONT-MANAGER-001 | Exported |
| MAX_FONT_STORAGE_BYTES | Constant/configuration | [`font-manager-core.mjs`](../../font-manager-core.mjs#L4) | 4–4 | FONT-MANAGER-001 | Exported |
| FONT_CATALOG | Constant/configuration | [`font-manager-core.mjs`](../../font-manager-core.mjs#L6) | 6–48 | FONT-MANAGER-001 | Exported |
| normalizeFontFamilyName | Function | [`font-manager-core.mjs`](../../font-manager-core.mjs#L54) | 54–59 | FONT-MANAGER-001 | Exported<br>`normalizeFontFamilyName(value = "")` |
| findGoogleFont | Function | [`font-manager-core.mjs`](../../font-manager-core.mjs#L61) | 61–63 | FONT-MANAGER-001 | Exported<br>`findGoogleFont(familyName)` |
| nearestGoogleFontWeight | Function | [`font-manager-core.mjs`](../../font-manager-core.mjs#L65) | 65–73 | FONT-MANAGER-001 | Exported<br>`nearestGoogleFontWeight(font, weight = 400, italic = false)` |
| GOOGLE_SUBSET_LANGUAGES | Constant/configuration | [`font-manager-core.mjs`](../../font-manager-core.mjs#L75) | 75–98 | FONT-MANAGER-001 | Internal |
| COMPLETE_FONT_CATALOG | Constant/configuration | [`font-manager-core.mjs`](../../font-manager-core.mjs#L104) | 104–121 | FONT-MANAGER-001 | Exported |
| FONT_CATEGORIES | Constant/configuration | [`font-manager-core.mjs`](../../font-manager-core.mjs#L123) | 123–125 | FONT-MANAGER-001 | Exported |
| FONT_LANGUAGES | Constant/configuration | [`font-manager-core.mjs`](../../font-manager-core.mjs#L127) | 127–131 | FONT-MANAGER-001 | Exported |
| detectFontFormat | Function | [`font-manager-core.mjs`](../../font-manager-core.mjs#L133) | 133–143 | FONT-MANAGER-001 | Exported<br>`detectFontFormat(value)` |
| bytes | Constant/configuration | [`font-manager-core.mjs`](../../font-manager-core.mjs#L134) | 134–134 | FONT-MANAGER-001 | Internal |
| getFontWeight | Function | [`font-manager-core.mjs`](../../font-manager-core.mjs#L145) | 145–156 | FONT-MANAGER-001 | Exported<br>`getFontWeight(subfamily = "")` |
| matchesUnicodeRange | Function | [`font-manager-core.mjs`](../../font-manager-core.mjs#L158) | 158–170 | FONT-MANAGER-001 | Exported<br>`matchesUnicodeRange(range, character)` |
| requiresComplexShaping | Function | [`font-manager-core.mjs`](../../font-manager-core.mjs#L172) | 172–174 | FONT-MANAGER-001 | Exported<br>`requiresComplexShaping(text)` |
| DATABASE_NAME | Constant/configuration | [`font-manager.js`](../../font-manager.js#L16) | 16–16 | FONT-MANAGER-001 | Internal |
| DATABASE_VERSION | Constant/configuration | [`font-manager.js`](../../font-manager.js#L17) | 17–17 | FONT-MANAGER-001 | Internal |
| FONT_STORE | Constant/configuration | [`font-manager.js`](../../font-manager.js#L18) | 18–18 | FONT-MANAGER-001 | Internal |
| GOOGLE_CSS | Constant/configuration | [`font-manager.js`](../../font-manager.js#L19) | 19–19 | FONT-MANAGER-001 | Internal |
| FONTKIT_URL | Constant/configuration | [`font-manager.js`](../../font-manager.js#L20) | 20–20 | FONT-MANAGER-001 | Internal |
| GOOGLE_FONT_COUNT | Constant/configuration | [`font-manager.js`](../../font-manager.js#L21) | 21–21 | FONT-MANAGER-001 | Internal |
| STANDARD_FONTS | Constant/configuration | [`font-manager.js`](../../font-manager.js#L22) | 22–26 | FONT-MANAGER-001 | Internal |
| ROOTS | Constant/configuration | [`font-manager.js`](../../font-manager.js#L27) | 27–27 | FONT-MANAGER-001 | Internal |
| fontkitPromise | Constant/configuration | [`font-manager.js`](../../font-manager.js#L29) | 29–29 | FONT-MANAGER-001 | Internal |
| resolveFontFamily | Function property | [`font-manager.js`](../../font-manager.js#L42) | 42–42 | FONT-MANAGER-001 | Internal<br>`resolveFontFamily(family)` |
| openDatabase | Function | [`font-manager.js`](../../font-manager.js#L48) | 48–63 | FONT-MANAGER-001 | Internal<br>`openDatabase()` |
| storeRequest | Function | [`font-manager.js`](../../font-manager.js#L65) | 65–73 | FONT-MANAGER-001 | Internal<br>`storeRequest(mode, operation)` |
| listStoredFonts | Function | [`font-manager.js`](../../font-manager.js#L75) | 75–77 | FONT-MANAGER-001 | Internal<br>`listStoredFonts()` |
| renderFontManager | Function | [`font-manager.js`](../../font-manager.js#L79) | 79–211 | FONT-MANAGER-001 | Internal<br>`renderFontManager(root)` |
| clearSubscript | Function | [`font-manager.js`](../../font-manager.js#L157) | 157–159 | FONT-MANAGER-001 | Internal<br>`clearSubscript()` |
| clearSuperscript | Function | [`font-manager.js`](../../font-manager.js#L160) | 160–162 | FONT-MANAGER-001 | Internal<br>`clearSuperscript()` |
| getCatalogEntry | Function | [`font-manager.js`](../../font-manager.js#L213) | 213–218 | FONT-MANAGER-001 | Internal<br>`getCatalogEntry(value)` |
| refreshFontOptions | Function | [`font-manager.js`](../../font-manager.js#L220) | 220–276 | FONT-MANAGER-001 | Internal<br>`refreshFontOptions()` |
| googleCount | Constant/configuration | [`font-manager.js`](../../font-manager.js#L273) | 273–273 | FONT-MANAGER-001 | Internal |
| fontKey | Function | [`font-manager.js`](../../font-manager.js#L278) | 278–280 | FONT-MANAGER-001 | Internal<br>`fontKey(font)` |
| updateWeightOptions | Function | [`font-manager.js`](../../font-manager.js#L282) | 282–291 | FONT-MANAGER-001 | Internal<br>`updateWeightOptions(root, entry)` |
| recordFontChange | Function | [`font-manager.js`](../../font-manager.js#L293) | 293–314 | FONT-MANAGER-001 | Internal<br>`recordFontChange(root, target)` |
| field | Constant/configuration | [`font-manager.js`](../../font-manager.js#L294) | 294–308 | FONT-MANAGER-001 | Internal |
| getSettings | Function | [`font-manager.js`](../../font-manager.js#L316) | 316–346 | FONT-MANAGER-001 | Internal<br>`getSettings(root)` |
| updateFontSummary | Function | [`font-manager.js`](../../font-manager.js#L348) | 348–387 | FONT-MANAGER-001 | Internal<br>`updateFontSummary(root)` |
| setSourceFont | Function | [`font-manager.js`](../../font-manager.js#L389) | 389–414 | FONT-MANAGER-001 | Internal<br>`setSourceFont(root, fontName, family, weight, italic)` |
| announceSettings | Function | [`font-manager.js`](../../font-manager.js#L416) | 416–426 | FONT-MANAGER-001 | Internal<br>`announceSettings(root)` |
| rememberSelection | Function | [`font-manager.js`](../../font-manager.js#L428) | 428–433 | FONT-MANAGER-001 | Internal<br>`rememberSelection(root)` |
| restoreSelection | Function | [`font-manager.js`](../../font-manager.js#L435) | 435–444 | FONT-MANAGER-001 | Internal<br>`restoreSelection(root)` |
| readStoredList | Function | [`font-manager.js`](../../font-manager.js#L446) | 446–453 | FONT-MANAGER-001 | Internal<br>`readStoredList(key)` |
| addStoredListValue | Function | [`font-manager.js`](../../font-manager.js#L455) | 455–462 | FONT-MANAGER-001 | Internal<br>`addStoredListValue(key, value, limit)` |
| toggleFavorite | Function | [`font-manager.js`](../../font-manager.js#L464) | 464–477 | FONT-MANAGER-001 | Internal<br>`toggleFavorite(root)` |
| addUploadedFont | Function | [`font-manager.js`](../../font-manager.js#L479) | 479–521 | FONT-MANAGER-001 | Internal<br>`addUploadedFont(root, input)` |
| bytes | Constant/configuration | [`font-manager.js`](../../font-manager.js#L488) | 488–488 | FONT-MANAGER-001 | Internal |
| totalBytes | Constant/configuration | [`font-manager.js`](../../font-manager.js#L496) | 496–496 | FONT-MANAGER-001 | Internal |
| removeSelectedFont | Function | [`font-manager.js`](../../font-manager.js#L523) | 523–537 | FONT-MANAGER-001 | Internal<br>`removeSelectedFont(root)` |
| cacheSelectedFont | Function | [`font-manager.js`](../../font-manager.js#L539) | 539–550 | FONT-MANAGER-001 | Internal<br>`cacheSelectedFont(root)` |
| loadFontForText | Function | [`font-manager.js`](../../font-manager.js#L552) | 552–577 | FONT-MANAGER-001 | Internal<br>`loadFontForText(settings, text)` |
| loadSourceFonts | Function | [`font-manager.js`](../../font-manager.js#L579) | 579–641 | FONT-MANAGER-001 | Internal<br>`loadSourceFonts(editor, embeddedFamilies = [])` |
| variant | Constant/configuration | [`font-manager.js`](../../font-manager.js#L593) | 593–593 | FONT-MANAGER-001 | Internal |
| settings | Constant/configuration | [`font-manager.js`](../../font-manager.js#L609) | 609–614 | FONT-MANAGER-001 | Internal |
| fetchGoogleFontFaces | Function | [`font-manager.js`](../../font-manager.js#L643) | 643–679 | FONT-MANAGER-001 | Internal<br>`fetchGoogleFontFaces(settings, text)` |
| cssUrl | Constant/configuration | [`font-manager.js`](../../font-manager.js#L649) | 649–649 | FONT-MANAGER-001 | Internal |
| url | Constant/configuration | [`font-manager.js`](../../font-manager.js#L655) | 655–655 | FONT-MANAGER-001 | Internal |
| bytes | Constant/configuration | [`font-manager.js`](../../font-manager.js#L666) | 666–666 | FONT-MANAGER-001 | Internal |
| font | Constant/configuration | [`font-manager.js`](../../font-manager.js#L669) | 669–673 | FONT-MANAGER-001 | Internal |
| installFontFace | Function | [`font-manager.js`](../../font-manager.js#L681) | 681–689 | FONT-MANAGER-001 | Internal<br>`installFontFace(font, unicodeRange = "")` |
| preparePdfFont | Function | [`font-manager.js`](../../font-manager.js#L691) | 691–722 | FONT-MANAGER-001 | Internal<br>`preparePdfFont(pdf, settings, text)` |
| preparePdfFontFromBytes | Function | [`font-manager.js`](../../font-manager.js#L724) | 724–734 | FONT-MANAGER-001 | Internal<br>`preparePdfFontFromBytes(pdf, bytes, text)` |
| loadFontkit | Function | [`font-manager.js`](../../font-manager.js#L736) | 736–750 | FONT-MANAGER-001 | Internal<br>`loadFontkit()` |
| loadPdfLib | Function | [`font-manager.js`](../../font-manager.js#L752) | 752–755 | FONT-MANAGER-001 | Internal<br>`loadPdfLib()` |
| setNotice | Function | [`font-manager.js`](../../font-manager.js#L757) | 757–761 | FONT-MANAGER-001 | Internal<br>`setNotice(root, message, state = "")` |
| GOOGLE_FONT_CATALOG_UPDATED | Constant/configuration | [`google-font-catalog.mjs`](../../google-font-catalog.mjs#L1) | 1–1 | FONT-MANAGER-001 | Exported |
| GOOGLE_FONT_CATALOG | Constant/configuration | [`google-font-catalog.mjs`](../../google-font-catalog.mjs#L2) | 2–2 | FONT-MANAGER-001 | Exported |
| engineVersion | Constant/configuration | [`ocr.js`](../../ocr.js#L4) | 4–4 | IMG-DOC-OCR-001, PDF-WORD-001, PDF-OCR-001, OCR-001 | Internal |
| engineUrl | Constant/configuration | [`ocr.js`](../../ocr.js#L5) | 5–5 | IMG-DOC-OCR-001, PDF-WORD-001, PDF-OCR-001, OCR-001 | Internal |
| loadTesseract | Function | [`ocr.js`](../../ocr.js#L16) | 16–34 | IMG-DOC-OCR-001, PDF-WORD-001, PDF-OCR-001, OCR-001 | Internal<br>`loadTesseract()` |
| getWorker | Function | [`ocr.js`](../../ocr.js#L36) | 36–61 | IMG-DOC-OCR-001, PDF-WORD-001, PDF-OCR-001, OCR-001 | Internal<br>`getWorker(language = "eng")` |
| logger | Function property | [`ocr.js`](../../ocr.js#L51) | 51–51 | IMG-DOC-OCR-001, PDF-WORD-001, PDF-OCR-001, OCR-001 | Internal<br>`logger(progress)` |
| errorHandler | Function property | [`ocr.js`](../../ocr.js#L52) | 52–52 | IMG-DOC-OCR-001, PDF-WORD-001, PDF-OCR-001, OCR-001 | Internal<br>`errorHandler(error)` |
| releaseWhenIdle | Function | [`ocr.js`](../../ocr.js#L63) | 63–75 | IMG-DOC-OCR-001, PDF-WORD-001, PDF-OCR-001, OCR-001 | Internal<br>`releaseWhenIdle()` |
| prepare | Function | [`ocr.js`](../../ocr.js#L77) | 77–80 | IMG-DOC-OCR-001, PDF-WORD-001, PDF-OCR-001, OCR-001 | Internal<br>`prepare(language = "eng")` |
| recognize | Function | [`ocr.js`](../../ocr.js#L82) | 82–105 | IMG-DOC-OCR-001, PDF-WORD-001, PDF-OCR-001, OCR-001 | Internal<br>`recognize(canvas, onProgress, { language = "eng" } = {})` |
| toolPaths | Constant/configuration | [`page-routes.mjs`](../../page-routes.mjs#L1) | 1–10 | APP-SHELL-001 | Exported |
| pdfFeatures | Constant/configuration | [`page-routes.mjs`](../../page-routes.mjs#L12) | 12–18 | APP-SHELL-001 | Exported |
| pageRoutes | Constant/configuration | [`page-routes.mjs`](../../page-routes.mjs#L26) | 26–37 | APP-SHELL-001 | Exported |
| NUMBERED_ITEM | Constant/configuration | [`pdf-document-model.mjs`](../../pdf-document-model.mjs#L1) | 1–1 | — | Internal |
| reconstructPdfDocument | Function | [`pdf-document-model.mjs`](../../pdf-document-model.mjs#L3) | 3–106 | — | Exported<br>`reconstructPdfDocument(pdf, file, ops = pdf.OPS ?? {})` |
| pageModel | Constant/configuration | [`pdf-document-model.mjs`](../../pdf-document-model.mjs#L42) | 42–52 | — | Internal |
| groupTextItems | Function | [`pdf-document-model.mjs`](../../pdf-document-model.mjs#L108) | 108–156 | — | Internal<br>`groupTextItems(items, styles, pageNumber, fontReferences)` |
| groupLinesIntoParagraphs | Function | [`pdf-document-model.mjs`](../../pdf-document-model.mjs#L158) | 158–240 | — | Internal<br>`groupLinesIntoParagraphs(lines, pageNumber, warnings)` |
| paragraphAttrs | Constant/configuration | [`pdf-document-model.mjs`](../../pdf-document-model.mjs#L199) | 199–205 | — | Internal |
| paragraph | Constant/configuration | [`pdf-document-model.mjs`](../../pdf-document-model.mjs#L225) | 225–229 | — | Internal |
| analyzeOperators | Function | [`pdf-document-model.mjs`](../../pdf-document-model.mjs#L242) | 242–265 | — | Internal<br>`analyzeOperators(operatorList, ops = {})` |
| median | Function | [`pdf-document-model.mjs`](../../pdf-document-model.mjs#L267) | 267–271 | — | Internal<br>`median(values)` |
| round | Function | [`pdf-document-model.mjs`](../../pdf-document-model.mjs#L273) | 273–275 | — | Internal<br>`round(value)` |
| createDocumentId | Function | [`pdf-document-model.mjs`](../../pdf-document-model.mjs#L277) | 277–279 | — | Internal<br>`createDocumentId()` |
| baseURL | Constant/configuration | [`playwright.config.mjs`](../../playwright.config.mjs#L4) | 4–4 | — | Internal |
| publicAssets | Constant/configuration | [`public-assets.mjs`](../../public-assets.mjs#L2) | 2–53 | — | Exported |
| resumeTemplates | Constant/configuration | [`resume-builder-core.mjs`](../../resume-builder-core.mjs#L1) | 1–82 | RESUME-001 | Exported |
| normalizeResumeTemplate | Function | [`resume-builder-core.mjs`](../../resume-builder-core.mjs#L91) | 91–94 | RESUME-001 | Exported<br>`normalizeResumeTemplate(value)` |
| appendResumePassage | Function | [`resume-builder-core.mjs`](../../resume-builder-core.mjs#L96) | 96–104 | RESUME-001 | Exported<br>`appendResumePassage(existing, passage, maxLength)` |
| entries | Function | [`resume-builder-core.mjs`](../../resume-builder-core.mjs#L106) | 106–112 | RESUME-001 | Internal<br>`entries(value, delimiter = /\n\s*\n/u)` |
| prepareResume | Function | [`resume-builder-core.mjs`](../../resume-builder-core.mjs#L114) | 114–143 | RESUME-001 | Exported<br>`prepareResume(input = {})` |
| text | Function | [`resume-builder-core.mjs`](../../resume-builder-core.mjs#L116) | 116–116 | RESUME-001 | Internal<br>`text(value)` |
| data | Constant/configuration | [`resume-builder-core.mjs`](../../resume-builder-core.mjs#L117) | 117–129 | RESUME-001 | Internal |
| parseResumeText | Function | [`resume-builder-core.mjs`](../../resume-builder-core.mjs#L160) | 160–232 | RESUME-001 | Exported<br>`parseResumeText(source)` |
| sections | Constant/configuration | [`resume-builder-core.mjs`](../../resume-builder-core.mjs#L163) | 163–163 | RESUME-001 | Internal |
| isContactLine | Function | [`resume-builder-core.mjs`](../../resume-builder-core.mjs#L190) | 190–193 | RESUME-001 | Internal<br>`isContactLine(line)` |
| mapped | Constant/configuration | [`resume-builder-core.mjs`](../../resume-builder-core.mjs#L197) | 197–213 | RESUME-001 | Internal |
| confidence | Constant/configuration | [`resume-builder-core.mjs`](../../resume-builder-core.mjs#L214) | 214–230 | RESUME-001 | Internal |
| importResumePdf | Function | [`resume-builder.js`](../../resume-builder.js#L100) | 100–120 | RESUME-001 | Internal<br>`importResumePdf()` |
| extractResumeImportText | Function | [`resume-builder.js`](../../resume-builder.js#L122) | 122–160 | RESUME-001 | Internal<br>`extractResumeImportText(file)` |
| maxBytes | Constant/configuration | [`resume-builder.js`](../../resume-builder.js#L123) | 123–123 | RESUME-001 | Internal |
| imageUrl | Constant/configuration | [`resume-builder.js`](../../resume-builder.js#L139) | 139–139 | RESUME-001 | Internal |
| analyzeResumeImport | Function | [`resume-builder.js`](../../resume-builder.js#L162) | 162–173 | RESUME-001 | Internal<br>`analyzeResumeImport()` |
| renderResumeImportMapping | Function | [`resume-builder.js`](../../resume-builder.js#L175) | 175–198 | RESUME-001 | Internal<br>`renderResumeImportMapping()` |
| fieldLabels | Constant/configuration | [`resume-builder.js`](../../resume-builder.js#L178) | 178–183 | RESUME-001 | Internal |
| applyResumeImport | Function | [`resume-builder.js`](../../resume-builder.js#L200) | 200–215 | RESUME-001 | Internal<br>`applyResumeImport()` |
| addResumePdfText | Function | [`resume-builder.js`](../../resume-builder.js#L217) | 217–229 | RESUME-001 | Internal<br>`addResumePdfText()` |
| resumeValues | Function | [`resume-builder.js`](../../resume-builder.js#L231) | 231–236 | RESUME-001 | Internal<br>`resumeValues()` |
| updateResumeAiControls | Function | [`resume-builder.js`](../../resume-builder.js#L238) | 238–246 | RESUME-001 | Internal<br>`updateResumeAiControls()` |
| getResumeAiText | Function | [`resume-builder.js`](../../resume-builder.js#L248) | 248–261 | RESUME-001 | Internal<br>`getResumeAiText(includeJobDescription = false)` |
| runResumeAi | Function | [`resume-builder.js`](../../resume-builder.js#L263) | 263–317 | RESUME-001 | Internal<br>`runResumeAi(operation)` |
| requestVersion | Constant/configuration | [`resume-builder.js`](../../resume-builder.js#L277) | 277–277 | RESUME-001 | Internal |
| applyResumeProofread | Function | [`resume-builder.js`](../../resume-builder.js#L319) | 319–331 | RESUME-001 | Internal<br>`applyResumeProofread()` |
| initializeResumeBuilder | Function | [`resume-builder.js`](../../resume-builder.js#L333) | 333–345 | RESUME-001 | Internal<br>`initializeResumeBuilder()` |
| renderResumeTemplateGallery | Function | [`resume-builder.js`](../../resume-builder.js#L347) | 347–399 | RESUME-001 | Internal<br>`renderResumeTemplateGallery()` |
| readResumeFavorites | Function | [`resume-builder.js`](../../resume-builder.js#L401) | 401–408 | RESUME-001 | Internal<br>`readResumeFavorites()` |
| toggleResumeFavorite | Function | [`resume-builder.js`](../../resume-builder.js#L410) | 410–416 | RESUME-001 | Internal<br>`toggleResumeFavorite(templateId)` |
| setResumePhoto | Function | [`resume-builder.js`](../../resume-builder.js#L418) | 418–441 | RESUME-001 | Internal<br>`setResumePhoto()` |
| removeResumePhoto | Function | [`resume-builder.js`](../../resume-builder.js#L443) | 443–448 | RESUME-001 | Internal<br>`removeResumePhoto()` |
| saveResumeDraft | Function | [`resume-builder.js`](../../resume-builder.js#L450) | 450–470 | RESUME-001 | Internal<br>`saveResumeDraft(showStatus = false)` |
| restoreResumeDraft | Function | [`resume-builder.js`](../../resume-builder.js#L472) | 472–493 | RESUME-001 | Internal<br>`restoreResumeDraft(showStatus = true)` |
| queueResumeDraftSave | Function | [`resume-builder.js`](../../resume-builder.js#L495) | 495–498 | RESUME-001 | Internal<br>`queueResumeDraftSave()` |
| updateResumePreview | Function | [`resume-builder.js`](../../resume-builder.js#L500) | 500–595 | RESUME-001 | Internal<br>`updateResumePreview()` |
| createResumePhoto | Function | [`resume-builder.js`](../../resume-builder.js#L597) | 597–606 | RESUME-001 | Internal<br>`createResumePhoto(name)` |
| createResumeSection | Function | [`resume-builder.js`](../../resume-builder.js#L608) | 608–630 | RESUME-001 | Internal<br>`createResumeSection(section, templateId)` |
| loadDocxResumePhoto | Function | [`resume-builder.js`](../../resume-builder.js#L632) | 632–646 | RESUME-001 | Internal<br>`loadDocxResumePhoto(photoData)` |
| printResume | Function | [`resume-builder.js`](../../resume-builder.js#L648) | 648–690 | RESUME-001 | Internal<br>`printResume()` |
| printWhenReady | Function | [`resume-builder.js`](../../resume-builder.js#L684) | 684–686 | RESUME-001 | Internal<br>`printWhenReady()` |
| downloadResumeWord | Function | [`resume-builder.js`](../../resume-builder.js#L692) | 692–767 | RESUME-001, SHARED-DOWNLOAD-001 | Internal<br>`downloadResumeWord()` |
| CACHE_NAME | Constant/configuration | [`service-worker.js`](../../service-worker.js#L3) | 3–3 | — | Internal |
| APP_SHELL | Constant/configuration | [`service-worker.js`](../../service-worker.js#L4) | 4–47 | — | Internal |
| indexUrl | Constant/configuration | [`service-worker.js`](../../service-worker.js#L64) | 64–64 | — | Internal |
| homeUrl | Constant/configuration | [`service-worker.js`](../../service-worker.js#L65) | 65–65 | — | Internal |
| url | Constant/configuration | [`service-worker.js`](../../service-worker.js#L69) | 69–69 | — | Internal |
| signatureAccountConfig | Constant/configuration | [`signature-account.js`](../../signature-account.js#L17) | 17–17 | PDF-SIGN-001 | Internal |
| openSignatureAccountDialog | Function | [`signature-account.js`](../../signature-account.js#L28) | 28–31 | PDF-SIGN-001 | Internal<br>`openSignatureAccountDialog()` |
| signatureAccountUrl | Function | [`signature-account.js`](../../signature-account.js#L60) | 60–68 | PDF-SIGN-001 | Internal<br>`signatureAccountUrl(path)` |
| signatureAccountRequest | Function | [`signature-account.js`](../../signature-account.js#L70) | 70–94 | PDF-SIGN-001 | Internal<br>`signatureAccountRequest(path, options = {})` |
| refreshSignatureAccount | Function | [`signature-account.js`](../../signature-account.js#L96) | 96–145 | PDF-SIGN-001 | Internal<br>`refreshSignatureAccount()` |
| renderSignatureAccountSignedOut | Function | [`signature-account.js`](../../signature-account.js#L147) | 147–153 | PDF-SIGN-001 | Internal<br>`renderSignatureAccountSignedOut()` |
| renderSignatureAccountSignedIn | Function | [`signature-account.js`](../../signature-account.js#L155) | 155–162 | PDF-SIGN-001 | Internal<br>`renderSignatureAccountSignedIn()` |
| loadAccountSignatures | Function | [`signature-account.js`](../../signature-account.js#L164) | 164–173 | PDF-SIGN-001 | Internal<br>`loadAccountSignatures()` |
| renderAccountSignatures | Function | [`signature-account.js`](../../signature-account.js#L175) | 175–212 | PDF-SIGN-001 | Internal<br>`renderAccountSignatures(signatures)` |
| isValidAccountSignature | Function | [`signature-account.js`](../../signature-account.js#L214) | 214–220 | PDF-SIGN-001 | Internal<br>`isValidAccountSignature(signature)` |
| updateSignatureSaveState | Function | [`signature-account.js`](../../signature-account.js#L222) | 222–237 | PDF-SIGN-001 | Internal<br>`updateSignatureSaveState()` |
| hasVisibleSignatureEditor | Function | [`signature-account.js`](../../signature-account.js#L239) | 239–242 | PDF-SIGN-001 | Internal<br>`hasVisibleSignatureEditor()` |
| signatureToDataUrl | Function | [`signature-account.js`](../../signature-account.js#L244) | 244–258 | PDF-SIGN-001 | Internal<br>`signatureToDataUrl(signature)` |
| saveAccountSignature | Function | [`signature-account.js`](../../signature-account.js#L260) | 260–293 | PDF-SIGN-001 | Internal<br>`saveAccountSignature()` |
| dataUrl | Constant/configuration | [`signature-account.js`](../../signature-account.js#L279) | 279–279 | PDF-SIGN-001 | Internal |
| useAccountSignature | Function | [`signature-account.js`](../../signature-account.js#L295) | 295–308 | PDF-SIGN-001 | Internal<br>`useAccountSignature(signature)` |
| deleteAccountSignature | Function | [`signature-account.js`](../../signature-account.js#L310) | 310–327 | PDF-SIGN-001 | Internal<br>`deleteAccountSignature(id, item)` |
| startSignatureAccountSignIn | Function | [`signature-account.js`](../../signature-account.js#L329) | 329–338 | PDF-SIGN-001 | Internal<br>`startSignatureAccountSignIn(provider)` |
| url | Constant/configuration | [`signature-account.js`](../../signature-account.js#L332) | 332–332 | PDF-SIGN-001 | Internal |
| signOutSignatureAccount | Function | [`signature-account.js`](../../signature-account.js#L340) | 340–356 | PDF-SIGN-001 | Internal<br>`signOutSignatureAccount()` |
| handleSignatureAuthReturn | Function | [`signature-account.js`](../../signature-account.js#L358) | 358–371 | PDF-SIGN-001 | Internal<br>`handleSignatureAuthReturn()` |
| setSignatureAccountStatus | Function | [`signature-account.js`](../../signature-account.js#L373) | 373–376 | PDF-SIGN-001 | Internal<br>`setSignatureAccountStatus(message, isError = false)` |
| signatureAccountError | Function | [`signature-account.js`](../../signature-account.js#L378) | 378–380 | PDF-SIGN-001 | Internal<br>`signatureAccountError(error)` |
| workerUrl | Constant/configuration | [`speech-transcriber.js`](../../speech-transcriber.js#L4) | 4–4 | TEXT-TOOLS-001 | Internal |
| transcribe | Function | [`speech-transcriber.js`](../../speech-transcriber.js#L9) | 9–27 | TEXT-TOOLS-001 | Internal<br>`transcribe(file, { language, onProgress, signal } = {})` |
| job | Constant/configuration | [`speech-transcriber.js`](../../speech-transcriber.js#L15) | 15–15 | TEXT-TOOLS-001 | Internal |
| decodeAudio | Function | [`speech-transcriber.js`](../../speech-transcriber.js#L29) | 29–57 | TEXT-TOOLS-001 | Internal<br>`decodeAudio(file, signal)` |
| bytes | Constant/configuration | [`speech-transcriber.js`](../../speech-transcriber.js#L35) | 35–35 | TEXT-TOOLS-001 | Internal |
| recognize | Function | [`speech-transcriber.js`](../../speech-transcriber.js#L59) | 59–107 | TEXT-TOOLS-001 | Internal<br>`recognize(samples, language, onProgress, signal)` |
| cleanUp | Function | [`speech-transcriber.js`](../../speech-transcriber.js#L65) | 65–69 | TEXT-TOOLS-001 | Internal<br>`cleanUp()` |
| fail | Function | [`speech-transcriber.js`](../../speech-transcriber.js#L71) | 71–76 | TEXT-TOOLS-001 | Internal<br>`fail(error)` |
| onMessage | Function | [`speech-transcriber.js`](../../speech-transcriber.js#L78) | 78–88 | TEXT-TOOLS-001 | Internal<br>`onMessage(event)` |
| onError | Function | [`speech-transcriber.js`](../../speech-transcriber.js#L90) | 90–92 | TEXT-TOOLS-001 | Internal<br>`onError()` |
| onAbort | Function | [`speech-transcriber.js`](../../speech-transcriber.js#L94) | 94–96 | TEXT-TOOLS-001 | Internal<br>`onAbort()` |
| $ | Function | [`studio.js`](../../studio.js#L3) | 3–3 | WORKSPACE-001 | Internal<br>`$(selector)` |
| conversions | Constant/configuration | [`studio.js`](../../studio.js#L9) | 9–14 | WORKSPACE-001 | Internal |
| authModes | Constant/configuration | [`studio.js`](../../studio.js#L22) | 22–28 | AUTH-001, WORKSPACE-001 | Internal |
| node | Function | [`studio.js`](../../studio.js#L43) | 43–48 | WORKSPACE-001 | Internal<br>`node(tag, text, className)` |
| report | Function | [`studio.js`](../../studio.js#L49) | 49–52 | WORKSPACE-001 | Internal<br>`report(message = "", error = false)` |
| navigate | Function | [`studio.js`](../../studio.js#L53) | 53–60 | WORKSPACE-001 | Internal<br>`navigate(path, replace = false)` |
| accountDestination | Function | [`studio.js`](../../studio.js#L61) | 61–66 | WORKSPACE-001 | Internal<br>`accountDestination()` |
| authPath | Function | [`studio.js`](../../studio.js#L67) | 67–70 | AUTH-001, WORKSPACE-001 | Internal<br>`authPath(mode)` |
| request | Function | [`studio.js`](../../studio.js#L71) | 71–89 | WORKSPACE-001 | Internal<br>`request(path, method = "GET", body, extraHeaders = {})` |
| headers | Constant/configuration | [`studio.js`](../../studio.js#L72) | 72–72 | WORKSPACE-001 | Internal |
| displayAuth | Function | [`studio.js`](../../studio.js#L90) | 90–131 | AUTH-001, WORKSPACE-001 | Internal<br>`displayAuth(mode)` |
| actions | Constant/configuration | [`studio.js`](../../studio.js#L118) | 118–124 | WORKSPACE-001 | Internal |
| clearAccount | Function | [`studio.js`](../../studio.js#L132) | 132–148 | WORKSPACE-001 | Internal<br>`clearAccount()` |
| establishAccount | Function | [`studio.js`](../../studio.js#L149) | 149–162 | WORKSPACE-001 | Internal<br>`establishAccount()` |
| submit | Function | [`studio.js`](../../studio.js#L163) | 163–177 | WORKSPACE-001 | Internal<br>`submit(form, work)` |
| size | Function | [`studio.js`](../../studio.js#L200) | 200–207 | WORKSPACE-001 | Internal<br>`size(bytes)` |
| when | Function | [`studio.js`](../../studio.js#L208) | 208–211 | WORKSPACE-001 | Internal<br>`when(value)` |
| active | Function | [`studio.js`](../../studio.js#L212) | 212–212 | WORKSPACE-001 | Internal<br>`active(job)` |
| metrics | Function | [`studio.js`](../../studio.js#L213) | 213–219 | WORKSPACE-001 | Internal<br>`metrics(entries)` |
| download | Function | [`studio.js`](../../studio.js#L220) | 220–225 | WORKSPACE-001, SHARED-DOWNLOAD-001 | Internal<br>`download(id)` |
| action | Function | [`studio.js`](../../studio.js#L226) | 226–236 | WORKSPACE-001 | Internal<br>`action(label, handler)` |
| jobRow | Function | [`studio.js`](../../studio.js#L237) | 237–263 | WORKSPACE-001 | Internal<br>`jobRow(job)` |
| state | Constant/configuration | [`studio.js`](../../studio.js#L242) | 242–242 | WORKSPACE-001 | Internal |
| fileRow | Function | [`studio.js`](../../studio.js#L264) | 264–277 | WORKSPACE-001 | Internal<br>`fileRow(file)` |
| fillList | Function | [`studio.js`](../../studio.js#L278) | 278–280 | WORKSPACE-001 | Internal<br>`fillList(element, items, render, emptyMessage)` |
| syncSourceChoices | Function | [`studio.js`](../../studio.js#L281) | 281–290 | WORKSPACE-001 | Internal<br>`syncSourceChoices()` |
| refreshLists | Function | [`studio.js`](../../studio.js#L291) | 291–313 | WORKSPACE-001 | Internal<br>`refreshLists()` |
| refreshAdmin | Function | [`studio.js`](../../studio.js#L314) | 314–325 | WORKSPACE-001 | Internal<br>`refreshAdmin()` |
| renderRoute | Function | [`studio.js`](../../studio.js#L326) | 326–348 | WORKSPACE-001 | Internal<br>`renderRoute()` |
| init | Function | [`studio.js`](../../studio.js#L399) | 399–405 | WORKSPACE-001 | Internal<br>`init()` |
| url | Constant/configuration | [`studio.js`](../../studio.js#L408) | 408–408 | WORKSPACE-001 | Internal |
| dictationErrors | Constant/configuration | [`text-dictation.js`](../../text-dictation.js#L21) | 21–29 | TEXT-TOOLS-001 | Internal |
| recordingErrors | Constant/configuration | [`text-dictation.js`](../../text-dictation.js#L30) | 30–34 | TEXT-TOOLS-001 | Internal |
| updateButtons | Function | [`text-dictation.js`](../../text-dictation.js#L40) | 40–45 | TEXT-TOOLS-001 | Internal<br>`updateButtons()` |
| showInterim | Function | [`text-dictation.js`](../../text-dictation.js#L47) | 47–51 | TEXT-TOOLS-001 | Internal<br>`showInterim(text = "")` |
| appendDictation | Function | [`text-dictation.js`](../../text-dictation.js#L53) | 53–68 | TEXT-TOOLS-001 | Internal<br>`appendDictation(session, transcript)` |
| startDictation | Function | [`text-dictation.js`](../../text-dictation.js#L70) | 70–119 | TEXT-TOOLS-001 | Internal<br>`startDictation()` |
| session | Constant/configuration | [`text-dictation.js`](../../text-dictation.js#L79) | 79–79 | TEXT-TOOLS-001 | Internal |
| finishDictation | Function | [`text-dictation.js`](../../text-dictation.js#L121) | 121–126 | TEXT-TOOLS-001 | Internal<br>`finishDictation(message)` |
| stopDictation | Function | [`text-dictation.js`](../../text-dictation.js#L128) | 128–144 | TEXT-TOOLS-001 | Internal<br>`stopDictation(message, discardPending = false)` |
| startRecording | Function | [`text-dictation.js`](../../text-dictation.js#L146) | 146–171 | TEXT-TOOLS-001 | Internal<br>`startRecording()` |
| session | Constant/configuration | [`text-dictation.js`](../../text-dictation.js#L148) | 148–148 | TEXT-TOOLS-001 | Internal |
| releaseMicrophone | Function | [`text-dictation.js`](../../text-dictation.js#L173) | 173–176 | TEXT-TOOLS-001 | Internal<br>`releaseMicrophone(session)` |
| stopRecording | Function | [`text-dictation.js`](../../text-dictation.js#L178) | 178–194 | TEXT-TOOLS-001 | Internal<br>`stopRecording()` |
| failRecording | Function | [`text-dictation.js`](../../text-dictation.js#L196) | 196–202 | TEXT-TOOLS-001 | Internal<br>`failRecording(session, message)` |
| finishRecording | Function | [`text-dictation.js`](../../text-dictation.js#L204) | 204–229 | TEXT-TOOLS-001 | Internal<br>`finishRecording(session)` |
| stopMicrophones | Function | [`text-dictation.js`](../../text-dictation.js#L231) | 231–234 | TEXT-TOOLS-001 | Internal<br>`stopMicrophones()` |
| apply | Function | [`theme.js`](../../theme.js#L5) | 5–12 | — | Internal<br>`apply()` |
| fileName | Function property | [`vite.config.mjs`](../../vite.config.mjs#L13) | 13–13 | — | Internal<br>`fileName()` |
| fileName | Function property | [`vite.document-editor.config.mjs`](../../vite.document-editor.config.mjs#L8) | 8–8 | — | Internal<br>`fileName()` |
| fileName | Function property | [`vite.pdf-runtime.config.mjs`](../../vite.pdf-runtime.config.mjs#L8) | 8–8 | — | Internal<br>`fileName()` |

### Static import lookup

| Importing file | Line | Module | Imported names |
|---|---:|---|---|
| [`cloudflare-ai.mjs`](../../cloudflare-ai.mjs#L1) | 1 | `./pdf-ai-core.mjs` | pdfAiLanguages, pdfAiModels, resumeAiMaxCharacters |
| [`cloudflare-worker.mjs`](../../cloudflare-worker.mjs#L1) | 1 | `./cloudflare-ai.mjs` | handleAiRequest |
| [`code-tools.js`](../../code-tools.js#L1) | 1 | `./code-tools-core.mjs` | applyJsonCopy, compareJson, formatJson, formatJsonDifference, mapJsonLines, parseJson |
| [`font-manager-core.mjs`](../../font-manager-core.mjs#L1) | 1 | `./google-font-catalog.mjs` | GOOGLE_FONT_CATALOG |
| [`font-manager.js`](../../font-manager.js#L1) | 1 | `./font-manager-core.mjs` | detectFontFormat, COMPLETE_FONT_CATALOG, FONT_CATEGORIES, FONT_LANGUAGES, getFontWeight, findGoogleFont, nearestGoogleFontWeight, matchesUnicodeRange, normalizeFontFamilyName, MAX_FONT_FILE_BYTES, MAX_FONT_STORAGE_BYTES, requiresComplexShaping |
| [`playwright.config.mjs`](../../playwright.config.mjs#L1) | 1 | `@playwright/test` | defineConfig, devices |
| [`service-worker.js`](../../service-worker.js#L1) | 1 | `./page-routes.mjs` | pageRoutes |
| [`speech-transcription-worker.js`](../../speech-transcription-worker.js#L1) | 1 | `https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js` | env, pipeline |
| [`vite.config.mjs`](../../vite.config.mjs#L1) | 1 | `vite` | defineConfig |
| [`vite.config.mjs`](../../vite.config.mjs#L2) | 2 | `@vitejs/plugin-react` | react |
| [`vite.document-editor.config.mjs`](../../vite.document-editor.config.mjs#L1) | 1 | `vite` | defineConfig |
| [`vite.pdf-runtime.config.mjs`](../../vite.pdf-runtime.config.mjs#L1) | 1 | `vite` | defineConfig |

### HTTP route registrations

Routes are statically identified from Express `app`/`router` registrations and FastAPI decorators. Express mount prefixes are combined only where explicitly mapped; callback behavior, request/response schemas and middleware semantics still require reading the handler.

| Method | Path | Handler file | Registration / handler lines | Handler |
|---|---|---|---:|---|

<!-- SYMBOL-GROUP:browser-features:END -->

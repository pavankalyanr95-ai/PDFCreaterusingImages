# KAI Studio — browser-pdf source index

<!-- SYMBOL-GROUP:browser-pdf:START -->
## browser-pdf — generated source mapping

- Last indexed: 2026-12-17
- Indexed Git Commit: `c594d80a560fec58b884e13637ff093fd4285f5f`
- Index Schema Version: 1
- Source Index Status: ac772adf1c34375159af1162129bc1952cce68027f675d4c6d0a669cfab4778f
- Files: 6; symbols: 198; imports: 0; HTTP routes: 0

### Source-file lookup

| File | Lines | Feature IDs |
|---|---:|---|
| [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js) | 1057 | PDF-UTILS-001, PDF-TO-PPTX-001, PDF-TO-EXCEL-001, PPTX-TO-PDF-001, XLSX-TO-PDF-001, PDF-TO-JPG-001, PDF-SIGN-001, HTML-TO-PDF-001, PDF-UNLOCK-001, PDF-PDFA-001, PDF-REPAIR-001, PDF-PAGENUM-001, PDF-OCR-001, PDF-COMPARE-001, PDF-CROP-001, PDF-AI-SUMMARY-001, PDF-TRANSLATE-001, PDF-MARKDOWN-001, PDF-WORKFLOW-001, SHARED-PREVIEW-001, SHARED-EXPORT-001, SHARED-DOWNLOAD-001 |
| [`pdf-ai-core.mjs`](../../pdf-ai-core.mjs) | 48 | — |
| [`pdf-preview-editor.js`](../../pdf-preview-editor.js) | 2031 | PDF-DIRECT-EDIT-001, PDF-FORMS-001 |
| [`pdf-to-word-core.mjs`](../../pdf-to-word-core.mjs) | 81 | PDF-WORD-001 |
| [`pdf-tools.js`](../../pdf-tools.js) | 736 | PDF-UTILS-001, PDF-MERGE-001, PDF-SPLIT-001, PDF-REORDER-001, PDF-ROTATE-001, PDF-REMOVE-001, PDF-EXTRACT-001, PDF-COMPRESS-001, PDF-RESIZE-001, PDF-WATERMARK-001, PDF-FLATTEN-001, PDF-FORMS-001, PDF-WORKFLOW-001, SHARED-PREVIEW-001, SHARED-EXPORT-001, SHARED-DOWNLOAD-001 |
| [`pdf-word-editor.js`](../../pdf-word-editor.js) | 437 | PDF-EDIT-001, PDF-FORMS-001, SIZE-CONTROLS-001, SHARED-PREVIEW-001, SHARED-DOWNLOAD-001 |

### Function and symbol lookup

Source locations are 1-based inclusive. The Python and Java parser limitations are stated in the primary index. Import sites are static syntax only; runtime dispatch and dynamic browser wiring are not a complete call graph.

| Symbol | Type | File | Lines | Feature IDs | Visibility / signature |
|---|---|---|---|---|---|
| maxAdvancedFileBytes | Constant/configuration | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L9) | 9–9 | PDF-UTILS-001 | Internal |
| advancedDescriptions | Constant/configuration | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L11) | 11–30 | PDF-UTILS-001 | Internal |
| fileRequirements | Constant/configuration | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L31) | 31–52 | PDF-UTILS-001 | Internal |
| setupAdvancedTool | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L75) | 75–216 | PDF-UTILS-001 | Internal<br>`setupAdvancedTool(feature)` |
| featureVersion | Constant/configuration | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L172) | 172–172 | PDF-UTILS-001 | Internal |
| createSummaryInputControls | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L218) | 218–268 | PDF-AI-SUMMARY-001 | Internal<br>`createSummaryInputControls()` |
| addTranslationLanguageControls | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L270) | 270–299 | PDF-TRANSLATE-001 | Internal<br>`addTranslationLanguageControls(featureVersion)` |
| createAiPrivacyConsent | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L301) | 301–317 | PDF-UTILS-001 | Internal<br>`createAiPrivacyConsent()` |
| updateSummaryConsentText | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L319) | 319–327 | PDF-AI-SUMMARY-001 | Internal<br>`updateSummaryConsentText()` |
| createAiResultControls | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L329) | 329–359 | PDF-UTILS-001 | Internal<br>`createAiResultControls(feature)` |
| clearAiResult | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L361) | 361–368 | PDF-UTILS-001 | Internal<br>`clearAiResult()` |
| addTextInput | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L370) | 370–389 | PDF-UTILS-001 | Internal<br>`addTextInput(labelText, type, id, value = "")` |
| createSignatureCanvas | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L391) | 391–448 | PDF-SIGN-001 | Internal<br>`createSignatureCanvas()` |
| point | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L420) | 420–426 | PDF-UTILS-001 | Internal<br>`point(event)` |
| endDrawing | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L441) | 441–444 | PDF-UTILS-001 | Internal<br>`endDrawing()` |
| updateRunButton | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L450) | 450–484 | PDF-UTILS-001 | Internal<br>`updateRunButton()` |
| blankSignatureDataUrl | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L487) | 487–495 | PDF-SIGN-001 | Internal<br>`blankSignatureDataUrl()` |
| previewHtmlFile | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L499) | 499–523 | HTML-TO-PDF-001 | Internal<br>`previewHtmlFile(file)` |
| runAdvancedTool | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L525) | 525–563 | PDF-UTILS-001 | Internal<br>`runAdvancedTool()` |
| requestVersion | Constant/configuration | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L530) | 530–530 | PDF-UTILS-001 | Internal |
| runPdfAi | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L565) | 565–602 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001 | Internal<br>`runPdfAi(feature, file, requestVersion, suppliedText)` |
| comparePdfFiles | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L604) | 604–622 | PDF-COMPARE-001 | Internal<br>`comparePdfFiles(leftFile, rightFile)` |
| convertPdfToJpg | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L624) | 624–646 | PDF-TO-JPG-001 | Internal<br>`convertPdfToJpg(file)` |
| convertPdfToPowerPoint | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L648) | 648–683 | PDF-TO-PPTX-001 | Internal<br>`convertPdfToPowerPoint(file)` |
| convertPdfToExcel | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L685) | 685–698 | PDF-TO-EXCEL-001 | Internal<br>`convertPdfToExcel(file)` |
| XLSX | Constant/configuration | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L687) | 687–687 | PDF-UTILS-001 | Internal |
| convertPresentationToPdf | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L700) | 700–715 | PPTX-TO-PDF-001 | Internal<br>`convertPresentationToPdf(file)` |
| convertWorkbookToPdf | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L717) | 717–730 | XLSX-TO-PDF-001 | Internal<br>`convertWorkbookToPdf(file)` |
| XLSX | Constant/configuration | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L718) | 718–718 | PDF-UTILS-001 | Internal |
| convertPdfToMarkdown | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L732) | 732–737 | PDF-MARKDOWN-001 | Internal<br>`convertPdfToMarkdown(file)` |
| ocrPdf | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L739) | 739–765 | PDF-OCR-001 | Internal<br>`ocrPdf(file)` |
| rebuildPdfAsImages | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L767) | 767–794 | PDF-REPAIR-001, PDF-UNLOCK-001 | Internal<br>`rebuildPdfAsImages(file, password)` |
| numberPdfPages | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L796) | 796–810 | PDF-PAGENUM-001 | Internal<br>`numberPdfPages(file)` |
| cropPdf | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L812) | 812–824 | PDF-CROP-001 | Internal<br>`cropPdf(file)` |
| signPdf | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L826) | 826–843 | PDF-SIGN-001 | Internal<br>`signPdf(file)` |
| runPdfWorkflow | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L845) | 845–892 | PDF-WORKFLOW-001 | Internal<br>`runPdfWorkflow(file)` |
| readPdfPageTexts | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L894) | 894–925 | PDF-UTILS-001 | Internal<br>`readPdfPageTexts(file)` |
| loadPdf | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L927) | 927–942 | PDF-UTILS-001 | Internal<br>`loadPdf(file, password)` |
| loadPdfJsAdvanced | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L944) | 944–948 | PDF-UTILS-001 | Internal<br>`loadPdfJsAdvanced()` |
| loadPdfLibAdvanced | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L950) | 950–952 | PDF-UTILS-001 | Internal<br>`loadPdfLibAdvanced()` |
| loadGlobal | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L954) | 954–969 | PDF-UTILS-001 | Internal<br>`loadGlobal(name, source)` |
| createTextPdf | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L971) | 971–976 | PDF-UTILS-001 | Internal<br>`createTextPdf()` |
| drawPdfTextPage | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L978) | 978–1010 | PDF-UTILS-001 | Internal<br>`drawPdfTextPage(pdf, textLines, heading)` |
| wrap | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L984) | 984–997 | PDF-UTILS-001 | Internal<br>`wrap(text, max = 88)` |
| normalizePdfText | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L1012) | 1012–1014 | PDF-UTILS-001 | Internal<br>`normalizePdfText(text)` |
| makeCanvas | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L1016) | 1016–1025 | PDF-UTILS-001 | Internal<br>`makeCanvas(width, height)` |
| canvasBlob | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L1027) | 1027–1031 | PDF-UTILS-001 | Internal<br>`canvasBlob(canvas, type, quality)` |
| downloadAdvancedBlob | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L1033) | 1033–1042 | PDF-UTILS-001, SHARED-DOWNLOAD-001 | Internal<br>`downloadAdvancedBlob(blob, filename)` |
| url | Constant/configuration | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L1034) | 1034–1034 | PDF-UTILS-001 | Internal |
| safeName | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L1044) | 1044–1046 | PDF-UTILS-001 | Internal<br>`safeName(filename)` |
| finishAdvanced | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L1048) | 1048–1051 | PDF-UTILS-001 | Internal<br>`finishAdvanced(message)` |
| showAdvancedError | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L1053) | 1053–1056 | PDF-UTILS-001 | Internal<br>`showAdvancedError(error)` |
| pdfAiModels | Constant/configuration | [`pdf-ai-core.mjs`](../../pdf-ai-core.mjs#L1) | 1–4 | — | Exported |
| resumeAiMaxCharacters | Constant/configuration | [`pdf-ai-core.mjs`](../../pdf-ai-core.mjs#L6) | 6–6 | — | Exported |
| pdfAiLanguages | Constant/configuration | [`pdf-ai-core.mjs`](../../pdf-ai-core.mjs#L8) | 8–47 | — | Exported |
| count | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L127) | 127–127 | PDF-DIRECT-EDIT-001 | Internal |
| setPdfPreviewStatus | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L257) | 257–261 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`setPdfPreviewStatus(message, state)` |
| setPdfReflowStatus | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L263) | 263–267 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`setPdfReflowStatus(message, state)` |
| selectPdfEditorMode | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L269) | 269–316 | PDF-DIRECT-EDIT-001 | Internal<br>`selectPdfEditorMode(mode)` |
| continuePdfReplacementInReflow | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L318) | 318–352 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`continuePdfReplacementInReflow()` |
| extractPdfPageReflowText | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L354) | 354–395 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`extractPdfPageReflowText(content)` |
| finishLine | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L361) | 361–374 | PDF-DIRECT-EDIT-001 | Internal<br>`finishLine(baseline, fontSize)` |
| loadPdfForPreviewEditing | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L397) | 397–483 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`loadPdfForPreviewEditing(file)` |
| pageCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L463) | 463–463 | PDF-DIRECT-EDIT-001 | Internal |
| setStructuredPdfStatus | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L485) | 485–489 | PDF-DIRECT-EDIT-001 | Internal<br>`setStructuredPdfStatus(message, state)` |
| clearStructuredPdfDownloads | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L491) | 491–516 | SHARED-DOWNLOAD-001, PDF-DIRECT-EDIT-001 | Internal<br>`clearStructuredPdfDownloads()` |
| markStructuredPdfSettingsChanged | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L518) | 518–522 | PDF-DIRECT-EDIT-001 | Internal<br>`markStructuredPdfSettingsChanged()` |
| initializeStructuredPdfDocument | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L524) | 524–564 | PDF-DIRECT-EDIT-001 | Internal<br>`initializeStructuredPdfDocument(session, pdfjs)` |
| renderStructuredPdfThumbnails | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L566) | 566–598 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderStructuredPdfThumbnails(pdf, pages, isCurrent)` |
| count | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L568) | 568–568 | PDF-DIRECT-EDIT-001 | Internal |
| selectStructuredPdfMode | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L600) | 600–630 | PDF-DIRECT-EDIT-001 | Internal<br>`selectStructuredPdfMode(mode)` |
| renderStructuredPdfPages | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L632) | 632–657 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderStructuredPdfPages(pdf, host, isCurrent)` |
| currentStructuredExportSettings | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L659) | 659–676 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`currentStructuredExportSettings({ includeTarget = true } = {})` |
| exportStructuredPdf | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L678) | 678–733 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`exportStructuredPdf()` |
| pageCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L724) | 724–724 | PDF-DIRECT-EDIT-001 | Internal |
| exportStructuredDocx | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L735) | 735–771 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`exportStructuredDocx()` |
| downloadStructuredArtifact | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L773) | 773–789 | SHARED-DOWNLOAD-001, PDF-DIRECT-EDIT-001 | Internal<br>`downloadStructuredArtifact(format)` |
| runStructuredPdfOcr | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L791) | 791–840 | PDF-DIRECT-EDIT-001 | Internal<br>`runStructuredPdfOcr()` |
| renderPdfEditPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L842) | 842–915 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfEditPage(session, pageNumber)` |
| preview | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L844) | 844–844 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal |
| isCurrent | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L846) | 846–846 | PDF-DIRECT-EDIT-001 | Internal<br>`isCurrent()` |
| selectableCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L896) | 896–896 | PDF-DIRECT-EDIT-001 | Internal |
| renderPdfPreviewTextTargets | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L917) | 917–1021 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPreviewTextTargets(session, preview, textContent)` |
| textItem | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L962) | 962–992 | PDF-DIRECT-EDIT-001 | Internal |
| selectTarget | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1014) | 1014–1014 | PDF-DIRECT-EDIT-001 | Internal<br>`selectTarget(focusReplacement = true)` |
| selectPdfPreviewTextAtPoint | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1023) | 1023–1038 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`selectPdfPreviewTextAtPoint(session, preview, event)` |
| getPdfPreviewSourceFont | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1040) | 1040–1044 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`getPdfPreviewSourceFont(session, fontId)` |
| loadPdfPreviewSourceFont | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1046) | 1046–1080 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`loadPdfPreviewSourceFont(session, fontId)` |
| bytes | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1050) | 1050–1050 | PDF-DIRECT-EDIT-001 | Internal |
| getPdfPreviewFontBytes | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1082) | 1082–1089 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`getPdfPreviewFontBytes(data)` |
| releasePdfSourceFontFaces | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1091) | 1091–1095 | PDF-DIRECT-EDIT-001 | Internal<br>`releasePdfSourceFontFaces(session)` |
| getPdfPreviewFontFamily | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1097) | 1097–1102 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`getPdfPreviewFontFamily(fontName, fallback)` |
| selectPdfPreviewText | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1104) | 1104–1141 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`selectPdfPreviewText(item, { focusReplacement = true } = {})` |
| applyPdfPreviewReplacement | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1143) | 1143–1260 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`applyPdfPreviewReplacement()` |
| replacement | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1191) | 1191–1217 | PDF-DIRECT-EDIT-001 | Internal |
| clearPdfPreviewSelection | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1262) | 1262–1273 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`clearPdfPreviewSelection()` |
| resetPdfPreviewFontProperties | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1275) | 1275–1281 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`resetPdfPreviewFontProperties()` |
| renderPdfPreviewReplacement | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1283) | 1283–1318 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPreviewReplacement(preview, replacement)` |
| selectSource | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1309) | 1309–1309 | PDF-DIRECT-EDIT-001 | Internal<br>`selectSource()` |
| pdfPreviewReplacementFits | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1320) | 1320–1330 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`pdfPreviewReplacementFits(replacement)` |
| renderPdfPreviewFormFields | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1332) | 1332–1370 | SHARED-PREVIEW-001, PDF-FORMS-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPreviewFormFields(session, preview, fields)` |
| addPdfPreviewAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1372) | 1372–1417 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`addPdfPreviewAnnotation()` |
| samePageCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1376) | 1376–1376 | PDF-DIRECT-EDIT-001 | Internal |
| annotation | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1387) | 1387–1409 | PDF-DIRECT-EDIT-001 | Internal |
| renderPdfPreviewAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1419) | 1419–1489 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPreviewAnnotation(session, preview, annotation)` |
| directions | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1476) | 1476–1476 | PDF-DIRECT-EDIT-001 | Internal |
| movePdfPreviewAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1491) | 1491–1501 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`movePdfPreviewAnnotation(box, annotation, x, y)` |
| startPdfAnnotationDrag | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1503) | 1503–1531 | PDF-DIRECT-EDIT-001 | Internal<br>`startPdfAnnotationDrag(event, annotation, box, overlay)` |
| move | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1510) | 1510–1515 | PDF-DIRECT-EDIT-001 | Internal<br>`move(moveEvent)` |
| trackMove | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1518) | 1518–1521 | PDF-DIRECT-EDIT-001 | Internal<br>`trackMove(moveEvent)` |
| finish | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1522) | 1522–1527 | PDF-DIRECT-EDIT-001 | Internal<br>`finish()` |
| updatePdfPreviewEditControls | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1533) | 1533–1548 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`updatePdfPreviewEditControls()` |
| recordPdfPreviewHistory | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1550) | 1550–1568 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`recordPdfPreviewHistory(session, baseline = false)` |
| snapshot | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1553) | 1553–1557 | PDF-DIRECT-EDIT-001 | Internal |
| clearPdfPreviewDownload | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1570) | 1570–1578 | SHARED-DOWNLOAD-001, SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`clearPdfPreviewDownload(session)` |
| clearPdfReflowArtifact | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1580) | 1580–1597 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`clearPdfReflowArtifact(session)` |
| exportPdfReflowCopy | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1599) | 1599–1701 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`exportPdfReflowCopy()` |
| fontBytes | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1622) | 1622–1622 | PDF-DIRECT-EDIT-001 | Internal |
| addPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1634) | 1634–1638 | PDF-DIRECT-EDIT-001 | Internal<br>`addPage()` |
| ensureSpace | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1639) | 1639–1641 | PDF-DIRECT-EDIT-001 | Internal<br>`ensureSpace()` |
| drawLine | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1642) | 1642–1661 | PDF-DIRECT-EDIT-001 | Internal<br>`drawLine(line)` |
| bytes | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1668) | 1668–1668 | PDF-DIRECT-EDIT-001 | Internal |
| wrapPdfReflowLine | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1703) | 1703–1728 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`wrapPdfReflowLine(line, font, fontSize, maxWidth)` |
| renderPdfReflowPreview | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1730) | 1730–1778 | SHARED-PREVIEW-001, SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfReflowPreview(bytes, session)` |
| renderPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1755) | 1755–1768 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPage(pageNumber)` |
| restorePdfPreviewHistory | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1780) | 1780–1798 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`restorePdfPreviewHistory(direction)` |
| exportEditedPdfPreview | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1800) | 1800–1864 | SHARED-PREVIEW-001, SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`exportEditedPdfPreview()` |
| pdfFontCoversText | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1866) | 1866–1869 | PDF-DIRECT-EDIT-001 | Internal<br>`pdfFontCoversText(font, text)` |
| getPdfOriginalStandardFont | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1871) | 1871–1892 | PDF-DIRECT-EDIT-001 | Internal<br>`getPdfOriginalStandardFont(standardFonts, replacement)` |
| standardFontNames | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1874) | 1874–1889 | PDF-DIRECT-EDIT-001 | Internal |
| drawPdfPreviewReplacement | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1894) | 1894–1941 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`drawPdfPreviewReplacement(replacement, page, font, rgb)` |
| pdfFontSize | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1943) | 1943–1945 | PDF-DIRECT-EDIT-001 | Internal<br>`pdfFontSize(replacement)` |
| drawPdfPreviewAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1947) | 1947–2003 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`drawPdfPreviewAnnotation(annotation, page, font, degrees, rgb)` |
| options | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1965) | 1965–1965 | PDF-DIRECT-EDIT-001 | Internal |
| wrapPdfAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2005) | 2005–2030 | PDF-DIRECT-EDIT-001 | Internal<br>`wrapPdfAnnotation(text, font, size, maxWidth, characterSpacing = 0)` |
| measure | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2007) | 2007–2008 | PDF-DIRECT-EDIT-001 | Internal<br>`measure(value)` |
| extractPdfLines | Function | [`pdf-to-word-core.mjs`](../../pdf-to-word-core.mjs#L1) | 1–43 | PDF-WORD-001 | Exported<br>`extractPdfLines(items, styles = {})` |
| fitPdfPageToWord | Function | [`pdf-to-word-core.mjs`](../../pdf-to-word-core.mjs#L45) | 45–57 | PDF-WORD-001 | Exported<br>`fitPdfPageToWord(pageWidth, pageHeight)` |
| fitImageToPage | Function | [`pdf-to-word-core.mjs`](../../pdf-to-word-core.mjs#L59) | 59–69 | PDF-WORD-001 | Exported<br>`fitImageToPage(width, height, maxWidth, maxHeight)` |
| scalePdfFontSize | Function | [`pdf-to-word-core.mjs`](../../pdf-to-word-core.mjs#L71) | 71–80 | PDF-WORD-001 | Exported<br>`scalePdfFontSize(fontSize, scale)` |
| pdfToolFeatures | Constant/configuration | [`pdf-tools.js`](../../pdf-tools.js#L63) | 63–94 | PDF-UTILS-001 | Internal |
| selectPdfTool | Function | [`pdf-tools.js`](../../pdf-tools.js#L96) | 96–121 | PDF-UTILS-001 | Internal<br>`selectPdfTool(feature)` |
| showPdfToolHome | Function | [`pdf-tools.js`](../../pdf-tools.js#L123) | 123–126 | PDF-UTILS-001 | Internal<br>`showPdfToolHome()` |
| updatePdfToPdfMode | Function | [`pdf-tools.js`](../../pdf-tools.js#L193) | 193–221 | PDF-COMPRESS-001, PDF-RESIZE-001, PDF-WATERMARK-001, PDF-FLATTEN-001 | Internal<br>`updatePdfToPdfMode()` |
| isPdfFile | Function | [`pdf-tools.js`](../../pdf-tools.js#L224) | 224–226 | PDF-UTILS-001 | Internal<br>`isPdfFile(file)` |
| renderMergePdfFiles | Function | [`pdf-tools.js`](../../pdf-tools.js#L228) | 228–258 | PDF-MERGE-001 | Internal<br>`renderMergePdfFiles()` |
| createOrderButton | Function | [`pdf-tools.js`](../../pdf-tools.js#L260) | 260–268 | PDF-UTILS-001 | Internal<br>`createOrderButton(label, text, disabled)` |
| moveMergePdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L270) | 270–276 | PDF-MERGE-001 | Internal<br>`moveMergePdf(index, offset)` |
| loadPdfLib | Function | [`pdf-tools.js`](../../pdf-tools.js#L278) | 278–281 | PDF-UTILS-001 | Internal<br>`loadPdfLib()` |
| mergePdfs | Function | [`pdf-tools.js`](../../pdf-tools.js#L283) | 283–309 | PDF-MERGE-001 | Internal<br>`mergePdfs()` |
| splitPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L311) | 311–354 | PDF-SPLIT-001 | Internal<br>`splitPdf()` |
| updateManagePdfButtons | Function | [`pdf-tools.js`](../../pdf-tools.js#L356) | 356–362 | PDF-UTILS-001 | Internal<br>`updateManagePdfButtons()` |
| refreshManagePdfButtons | Function | [`pdf-tools.js`](../../pdf-tools.js#L364) | 364–368 | PDF-UTILS-001 | Internal<br>`refreshManagePdfButtons()` |
| processManagedPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L370) | 370–391 | PDF-UTILS-001 | Internal<br>`processManagedPdf(action, label, errorAction)` |
| parsePageList | Function | [`pdf-tools.js`](../../pdf-tools.js#L393) | 393–406 | PDF-UTILS-001 | Internal<br>`parsePageList(value, pageCount)` |
| parseSinglePageRange | Function | [`pdf-tools.js`](../../pdf-tools.js#L408) | 408–414 | PDF-UTILS-001 | Internal<br>`parseSinglePageRange(value, pageCount)` |
| organizePdfPages | Function | [`pdf-tools.js`](../../pdf-tools.js#L416) | 416–427 | PDF-REORDER-001 | Internal<br>`organizePdfPages()` |
| rotatePdfPages | Function | [`pdf-tools.js`](../../pdf-tools.js#L429) | 429–439 | PDF-ROTATE-001 | Internal<br>`rotatePdfPages()` |
| removePdfPages | Function | [`pdf-tools.js`](../../pdf-tools.js#L441) | 441–450 | PDF-REMOVE-001 | Internal<br>`removePdfPages()` |
| extractPdfPages | Function | [`pdf-tools.js`](../../pdf-tools.js#L452) | 452–460 | PDF-EXTRACT-001 | Internal<br>`extractPdfPages()` |
| convertPdfToPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L462) | 462–553 | PDF-COMPRESS-001, PDF-RESIZE-001, PDF-WATERMARK-001, PDF-FLATTEN-001 | Internal<br>`convertPdfToPdf()` |
| labels | Constant/configuration | [`pdf-tools.js`](../../pdf-tools.js#L466) | 466–471 | PDF-UTILS-001 | Internal |
| bytes | Constant/configuration | [`pdf-tools.js`](../../pdf-tools.js#L501) | 501–501 | PDF-UTILS-001 | Internal |
| compressPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L555) | 555–565 | PDF-COMPRESS-001 | Internal<br>`compressPdf(bytes)` |
| resizePdfPages | Function | [`pdf-tools.js`](../../pdf-tools.js#L567) | 567–598 | PDF-RESIZE-001 | Internal<br>`resizePdfPages(bytes, paperSize)` |
| paperDimensions | Constant/configuration | [`pdf-tools.js`](../../pdf-tools.js#L571) | 571–575 | PDF-UTILS-001 | Internal |
| watermarkPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L600) | 600–625 | PDF-WATERMARK-001 | Internal<br>`watermarkPdf(bytes, watermark)` |
| loadPdfJsForTools | Function | [`pdf-tools.js`](../../pdf-tools.js#L627) | 627–631 | PDF-UTILS-001 | Internal<br>`loadPdfJsForTools()` |
| flattenPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L633) | 633–675 | PDF-FLATTEN-001 | Internal<br>`flattenPdf(bytes, quality)` |
| parsePdfPageGroups | Function | [`pdf-tools.js`](../../pdf-tools.js#L677) | 677–700 | PDF-UTILS-001 | Internal<br>`parsePdfPageGroups(value, pageCount)` |
| safePdfOutputName | Function | [`pdf-tools.js`](../../pdf-tools.js#L702) | 702–708 | PDF-UTILS-001 | Internal<br>`safePdfOutputName(value, fallback)` |
| downloadPdfToolBlob | Function | [`pdf-tools.js`](../../pdf-tools.js#L710) | 710–719 | PDF-UTILS-001, SHARED-DOWNLOAD-001 | Internal<br>`downloadPdfToolBlob(blob, filename)` |
| url | Constant/configuration | [`pdf-tools.js`](../../pdf-tools.js#L711) | 711–711 | PDF-UTILS-001 | Internal |
| formatPdfToolBytes | Function | [`pdf-tools.js`](../../pdf-tools.js#L721) | 721–731 | PDF-UTILS-001 | Internal<br>`formatPdfToolBytes(bytes)` |
| pdfToolErrorMessage | Function | [`pdf-tools.js`](../../pdf-tools.js#L733) | 733–735 | PDF-UTILS-001 | Internal<br>`pdfToolErrorMessage(error)` |
| pdfWordState | Constant/configuration | [`pdf-word-editor.js`](../../pdf-word-editor.js#L20) | 20–31 | PDF-EDIT-001 | Internal |
| setPdfWordStatus | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L59) | 59–63 | PDF-EDIT-001 | Internal<br>`setPdfWordStatus(message, state)` |
| pdfWordRequest | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L65) | 65–90 | PDF-EDIT-001 | Internal<br>`pdfWordRequest(path, options = {})` |
| refreshPdfWordSession | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L92) | 92–106 | PDF-EDIT-001 | Internal<br>`refreshPdfWordSession()` |
| loadPdfWordAvailability | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L108) | 108–127 | PDF-EDIT-001 | Internal<br>`loadPdfWordAvailability()` |
| replacePdfWordSource | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L129) | 129–171 | PDF-EDIT-001 | Internal<br>`replacePdfWordSource(file)` |
| renderPdfWordSource | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L173) | 173–188 | PDF-EDIT-001, SHARED-PREVIEW-001 | Internal<br>`renderPdfWordSource()` |
| bytes | Constant/configuration | [`pdf-word-editor.js`](../../pdf-word-editor.js#L176) | 176–176 | PDF-EDIT-001, PDF-FORMS-001, SIZE-CONTROLS-001, SHARED-PREVIEW-001, SHARED-DOWNLOAD-001 | Internal |
| renderPdfWordPage | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L190) | 190–201 | PDF-EDIT-001, SHARED-PREVIEW-001 | Internal<br>`renderPdfWordPage(documentProxy, canvas, pageNumber)` |
| ensurePdfWordSession | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L203) | 203–214 | PDF-EDIT-001 | Internal<br>`ensurePdfWordSession()` |
| renderPdfWordAnalysis | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L216) | 216–239 | PDF-EDIT-001 | Internal<br>`renderPdfWordAnalysis(analysis)` |
| startPdfWordEditor | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L241) | 241–257 | PDF-EDIT-001 | Internal<br>`startPdfWordEditor()` |
| runPdfWordOcr | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L259) | 259–284 | PDF-EDIT-001 | Internal<br>`runPdfWordOcr()` |
| pdfWordWordEditorEnable | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L286) | 286–288 | PDF-EDIT-001 | Internal<br>`pdfWordWordEditorEnable()` |
| loadOnlyOfficeApi | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L290) | 290–312 | PDF-EDIT-001, PDF-FORMS-001, SIZE-CONTROLS-001, SHARED-PREVIEW-001, SHARED-DOWNLOAD-001 | Internal<br>`loadOnlyOfficeApi(apiUrl)` |
| openPdfWordEditor | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L314) | 314–343 | PDF-EDIT-001 | Internal<br>`openPdfWordEditor(session)` |
| editorConfig | Constant/configuration | [`pdf-word-editor.js`](../../pdf-word-editor.js#L327) | 327–329 | PDF-EDIT-001, PDF-FORMS-001, SIZE-CONTROLS-001, SHARED-PREVIEW-001, SHARED-DOWNLOAD-001 | Internal |
| exportPdfWord | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L345) | 345–389 | PDF-EDIT-001, SHARED-EXPORT-001 | Internal<br>`exportPdfWord(format)` |
| targetBytes | Constant/configuration | [`pdf-word-editor.js`](../../pdf-word-editor.js#L351) | 351–351 | SIZE-CONTROLS-001 | Internal |
| setPdfWordDownload | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L391) | 391–397 | PDF-EDIT-001, SHARED-DOWNLOAD-001 | Internal<br>`setPdfWordDownload(anchor, blob, filename, urlKey)` |
| renderPdfWordFinalPreview | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L399) | 399–413 | PDF-EDIT-001, SHARED-PREVIEW-001 | Internal<br>`renderPdfWordFinalPreview(blob)` |
| bytes | Constant/configuration | [`pdf-word-editor.js`](../../pdf-word-editor.js#L400) | 400–400 | PDF-EDIT-001, PDF-FORMS-001, SIZE-CONTROLS-001, SHARED-PREVIEW-001, SHARED-DOWNLOAD-001 | Internal |
| deletePdfWordSession | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L415) | 415–436 | PDF-EDIT-001 | Internal<br>`deletePdfWordSession()` |

### Static import lookup

| Importing file | Line | Module | Imported names |
|---|---:|---|---|


### HTTP route registrations

Routes are statically identified from Express `app`/`router` registrations and FastAPI decorators. Express mount prefixes are combined only where explicitly mapped; callback behavior, request/response schemas and middleware semantics still require reading the handler.

| Method | Path | Handler file | Registration / handler lines | Handler |
|---|---|---|---:|---|

<!-- SYMBOL-GROUP:browser-pdf:END -->

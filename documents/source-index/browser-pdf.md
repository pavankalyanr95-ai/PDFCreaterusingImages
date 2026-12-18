# KAI Studio — browser-pdf source index

<!-- SYMBOL-GROUP:browser-pdf:START -->
## browser-pdf — generated source mapping

- Last indexed: 2026-12-18
- Indexed Git Commit: `667aeff9e6fd24c4572667c97a8e73d9a308711d`
- Index Schema Version: 1
- Source Index Status: 755ed651f01e40be6a0510b040fade239a1e7a329c221e1bbd7ba4dde49267a1
- Files: 6; symbols: 253; imports: 0; HTTP routes: 0

### Source-file lookup

| File | Lines | Feature IDs |
|---|---:|---|
| [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js) | 1067 | PDF-UTILS-001, PDF-TO-PPTX-001, PDF-TO-EXCEL-001, PPTX-TO-PDF-001, XLSX-TO-PDF-001, PDF-TO-JPG-001, PDF-SIGN-001, HTML-TO-PDF-001, PDF-UNLOCK-001, PDF-PDFA-001, PDF-REPAIR-001, PDF-PAGENUM-001, PDF-OCR-001, PDF-COMPARE-001, PDF-CROP-001, PDF-AI-SUMMARY-001, PDF-TRANSLATE-001, PDF-MARKDOWN-001, PDF-WORKFLOW-001, SHARED-PREVIEW-001, SHARED-EXPORT-001, SHARED-DOWNLOAD-001 |
| [`pdf-ai-core.mjs`](../../pdf-ai-core.mjs) | 48 | — |
| [`pdf-preview-editor.js`](../../pdf-preview-editor.js) | 3150 | PDF-DIRECT-EDIT-001, PDF-FORMS-001 |
| [`pdf-to-word-core.mjs`](../../pdf-to-word-core.mjs) | 81 | PDF-WORD-001 |
| [`pdf-tools.js`](../../pdf-tools.js) | 795 | PDF-UTILS-001, PDF-MERGE-001, PDF-SPLIT-001, PDF-REORDER-001, PDF-ROTATE-001, PDF-REMOVE-001, PDF-EXTRACT-001, PDF-COMPRESS-001, PDF-RESIZE-001, PDF-WATERMARK-001, PDF-FLATTEN-001, PDF-FORMS-001, PDF-WORKFLOW-001, SHARED-PREVIEW-001, SHARED-EXPORT-001, SHARED-DOWNLOAD-001 |
| [`pdf-word-editor.js`](../../pdf-word-editor.js) | 486 | PDF-EDIT-001, PDF-FORMS-001, SIZE-CONTROLS-001, SHARED-PREVIEW-001, SHARED-DOWNLOAD-001 |

### Function and symbol lookup

Source locations are 1-based inclusive. The Python and Java parser limitations are stated in the primary index. Import sites are static syntax only; runtime dispatch and dynamic browser wiring are not a complete call graph.

| Symbol | Type | File | Lines | Feature IDs | Visibility / signature |
|---|---|---|---|---|---|
| maxAdvancedFileBytes | Constant/configuration | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L9) | 9–9 | PDF-UTILS-001 | Internal |
| advancedDescriptions | Constant/configuration | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L11) | 11–30 | PDF-UTILS-001 | Internal |
| fileRequirements | Constant/configuration | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L31) | 31–54 | PDF-UTILS-001 | Internal |
| setupAdvancedTool | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L77) | 77–218 | PDF-UTILS-001 | Internal<br>`setupAdvancedTool(feature)` |
| featureVersion | Constant/configuration | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L174) | 174–174 | PDF-UTILS-001 | Internal |
| createSummaryInputControls | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L220) | 220–270 | PDF-AI-SUMMARY-001 | Internal<br>`createSummaryInputControls()` |
| addTranslationLanguageControls | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L272) | 272–301 | PDF-TRANSLATE-001 | Internal<br>`addTranslationLanguageControls(featureVersion)` |
| createAiPrivacyConsent | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L303) | 303–319 | PDF-UTILS-001 | Internal<br>`createAiPrivacyConsent()` |
| updateSummaryConsentText | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L321) | 321–329 | PDF-AI-SUMMARY-001 | Internal<br>`updateSummaryConsentText()` |
| createAiResultControls | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L331) | 331–361 | PDF-UTILS-001 | Internal<br>`createAiResultControls(feature)` |
| clearAiResult | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L363) | 363–370 | PDF-UTILS-001 | Internal<br>`clearAiResult()` |
| addTextInput | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L372) | 372–391 | PDF-UTILS-001 | Internal<br>`addTextInput(labelText, type, id, value = "")` |
| createSignatureCanvas | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L393) | 393–450 | PDF-SIGN-001 | Internal<br>`createSignatureCanvas()` |
| point | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L422) | 422–428 | PDF-UTILS-001 | Internal<br>`point(event)` |
| endDrawing | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L443) | 443–446 | PDF-UTILS-001 | Internal<br>`endDrawing()` |
| updateRunButton | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L452) | 452–486 | PDF-UTILS-001 | Internal<br>`updateRunButton()` |
| blankSignatureDataUrl | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L489) | 489–497 | PDF-SIGN-001 | Internal<br>`blankSignatureDataUrl()` |
| previewHtmlFile | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L501) | 501–525 | HTML-TO-PDF-001 | Internal<br>`previewHtmlFile(file)` |
| runAdvancedTool | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L527) | 527–567 | PDF-UTILS-001 | Internal<br>`runAdvancedTool()` |
| requestVersion | Constant/configuration | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L532) | 532–532 | PDF-UTILS-001 | Internal |
| runPdfAi | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L569) | 569–606 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001 | Internal<br>`runPdfAi(feature, file, requestVersion, suppliedText)` |
| comparePdfFiles | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L608) | 608–626 | PDF-COMPARE-001 | Internal<br>`comparePdfFiles(leftFile, rightFile)` |
| convertPdfToJpg | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L628) | 628–650 | PDF-TO-JPG-001 | Internal<br>`convertPdfToJpg(file)` |
| convertPdfToPowerPoint | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L652) | 652–687 | PDF-TO-PPTX-001 | Internal<br>`convertPdfToPowerPoint(file)` |
| convertPdfToExcel | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L689) | 689–702 | PDF-TO-EXCEL-001 | Internal<br>`convertPdfToExcel(file)` |
| XLSX | Constant/configuration | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L691) | 691–691 | PDF-UTILS-001 | Internal |
| convertPresentationToPdf | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L704) | 704–719 | PPTX-TO-PDF-001 | Internal<br>`convertPresentationToPdf(file)` |
| convertWorkbookToPdf | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L721) | 721–734 | XLSX-TO-PDF-001 | Internal<br>`convertWorkbookToPdf(file)` |
| XLSX | Constant/configuration | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L722) | 722–722 | PDF-UTILS-001 | Internal |
| convertPdfToMarkdown | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L736) | 736–741 | PDF-MARKDOWN-001 | Internal<br>`convertPdfToMarkdown(file)` |
| ocrPdf | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L743) | 743–769 | PDF-OCR-001 | Internal<br>`ocrPdf(file)` |
| rebuildPdfAsImages | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L771) | 771–798 | PDF-REPAIR-001, PDF-UNLOCK-001 | Internal<br>`rebuildPdfAsImages(file, password)` |
| numberPdfPages | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L800) | 800–813 | PDF-PAGENUM-001 | Internal<br>`numberPdfPages(file)` |
| cropPdf | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L815) | 815–826 | PDF-CROP-001 | Internal<br>`cropPdf(file)` |
| signPdf | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L828) | 828–844 | PDF-SIGN-001 | Internal<br>`signPdf(file)` |
| runPdfWorkflow | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L846) | 846–897 | PDF-WORKFLOW-001 | Internal<br>`runPdfWorkflow(file)` |
| readPdfPageTexts | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L899) | 899–930 | PDF-UTILS-001 | Internal<br>`readPdfPageTexts(file)` |
| loadPdf | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L932) | 932–946 | PDF-UTILS-001 | Internal<br>`loadPdf(file, password)` |
| loadPdfJsAdvanced | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L948) | 948–952 | PDF-UTILS-001 | Internal<br>`loadPdfJsAdvanced()` |
| loadPdfLibAdvanced | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L954) | 954–957 | PDF-UTILS-001 | Internal<br>`loadPdfLibAdvanced()` |
| loadGlobal | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L959) | 959–974 | PDF-UTILS-001 | Internal<br>`loadGlobal(name, source)` |
| createTextPdf | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L976) | 976–981 | PDF-UTILS-001 | Internal<br>`createTextPdf()` |
| drawPdfTextPage | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L983) | 983–1015 | PDF-UTILS-001 | Internal<br>`drawPdfTextPage(pdf, textLines, heading)` |
| wrap | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L989) | 989–1002 | PDF-UTILS-001 | Internal<br>`wrap(text, max = 88)` |
| normalizePdfText | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L1017) | 1017–1019 | PDF-UTILS-001 | Internal<br>`normalizePdfText(text)` |
| makeCanvas | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L1021) | 1021–1030 | PDF-UTILS-001 | Internal<br>`makeCanvas(width, height)` |
| canvasBlob | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L1032) | 1032–1036 | PDF-UTILS-001 | Internal<br>`canvasBlob(canvas, type, quality)` |
| downloadAdvancedBlob | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L1038) | 1038–1052 | PDF-UTILS-001, SHARED-DOWNLOAD-001 | Internal<br>`downloadAdvancedBlob(blob, filename)` |
| url | Constant/configuration | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L1039) | 1039–1039 | PDF-UTILS-001 | Internal |
| safeName | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L1054) | 1054–1056 | PDF-UTILS-001 | Internal<br>`safeName(filename)` |
| finishAdvanced | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L1058) | 1058–1061 | PDF-UTILS-001 | Internal<br>`finishAdvanced(message)` |
| showAdvancedError | Function | [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js#L1063) | 1063–1066 | PDF-UTILS-001 | Internal<br>`showAdvancedError(error)` |
| pdfAiModels | Constant/configuration | [`pdf-ai-core.mjs`](../../pdf-ai-core.mjs#L1) | 1–4 | — | Exported |
| resumeAiMaxCharacters | Constant/configuration | [`pdf-ai-core.mjs`](../../pdf-ai-core.mjs#L6) | 6–6 | — | Exported |
| pdfAiLanguages | Constant/configuration | [`pdf-ai-core.mjs`](../../pdf-ai-core.mjs#L8) | 8–47 | — | Exported |
| count | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L143) | 143–143 | PDF-DIRECT-EDIT-001 | Internal |
| navigatePdfPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L281) | 281–291 | PDF-DIRECT-EDIT-001 | Internal<br>`navigatePdfPage(number)` |
| updatePdfPageNavigation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L293) | 293–308 | PDF-DIRECT-EDIT-001 | Internal<br>`updatePdfPageNavigation(session)` |
| setPdfPageZoom | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L310) | 310–325 | PDF-DIRECT-EDIT-001 | Internal<br>`setPdfPageZoom(zoom)` |
| setPdfPanMode | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L338) | 338–342 | PDF-DIRECT-EDIT-001 | Internal<br>`setPdfPanMode(enabled)` |
| move | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L350) | 350–350 | PDF-DIRECT-EDIT-001 | Internal<br>`move(next)` |
| addPdfSwatch | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L368) | 368–381 | PDF-DIRECT-EDIT-001 | Internal<br>`addPdfSwatch(color, custom = false)` |
| detectPdfFontFormat | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L387) | 387–396 | PDF-FORMS-001, PDF-DIRECT-EDIT-001 | Internal<br>`detectPdfFontFormat(bytes)` |
| setPdfPreviewStatus | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L398) | 398–407 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`setPdfPreviewStatus(message, state)` |
| setPdfReflowStatus | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L409) | 409–413 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`setPdfReflowStatus(message, state)` |
| selectPdfEditorMode | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L415) | 415–462 | PDF-DIRECT-EDIT-001 | Internal<br>`selectPdfEditorMode(mode)` |
| extractPdfPageReflowText | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L464) | 464–505 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`extractPdfPageReflowText(content)` |
| finishLine | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L471) | 471–484 | PDF-DIRECT-EDIT-001 | Internal<br>`finishLine(baseline, fontSize)` |
| loadPdfForPreviewEditing | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L507) | 507–608 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`loadPdfForPreviewEditing(file)` |
| pageCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L581) | 581–581 | PDF-DIRECT-EDIT-001 | Internal |
| setStructuredPdfStatus | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L610) | 610–617 | PDF-DIRECT-EDIT-001 | Internal<br>`setStructuredPdfStatus(message, state)` |
| clearStructuredPdfDownloads | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L619) | 619–644 | SHARED-DOWNLOAD-001, PDF-DIRECT-EDIT-001 | Internal<br>`clearStructuredPdfDownloads()` |
| markStructuredPdfSettingsChanged | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L646) | 646–650 | PDF-DIRECT-EDIT-001 | Internal<br>`markStructuredPdfSettingsChanged()` |
| initializeStructuredPdfDocument | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L652) | 652–698 | PDF-DIRECT-EDIT-001 | Internal<br>`initializeStructuredPdfDocument(session, pdfjs)` |
| syncToolbar | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L683) | 683–683 | PDF-DIRECT-EDIT-001 | Internal<br>`syncToolbar()` |
| syncStructuredTypography | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L700) | 700–730 | PDF-DIRECT-EDIT-001 | Internal<br>`syncStructuredTypography(editor)` |
| loadStructuredPdfFonts | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L732) | 732–762 | PDF-DIRECT-EDIT-001 | Internal<br>`loadStructuredPdfFonts(model, session)` |
| visit | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L744) | 744–759 | PDF-DIRECT-EDIT-001 | Internal<br>`visit(node)` |
| renderPdfThumbnails | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L764) | 764–819 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfThumbnails(session, pdf = session.source)` |
| isCurrent | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L769) | 769–769 | PDF-DIRECT-EDIT-001 | Internal<br>`isCurrent()` |
| selectStructuredPdfMode | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L821) | 821–858 | PDF-DIRECT-EDIT-001 | Internal<br>`selectStructuredPdfMode(mode)` |
| renderStructuredPdfPages | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L860) | 860–886 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderStructuredPdfPages(pdf, host, isCurrent)` |
| currentStructuredExportSettings | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L888) | 888–905 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`currentStructuredExportSettings({ includeTarget = true } = {})` |
| getStructuredPdfFontResources | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L907) | 907–958 | PDF-DIRECT-EDIT-001 | Internal<br>`getStructuredPdfFontResources(session, model)` |
| registeredPdfFonts | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L924) | 924–924 | PDF-DIRECT-EDIT-001 | Internal |
| visit | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L926) | 926–948 | PDF-DIRECT-EDIT-001 | Internal<br>`visit(node)` |
| exportStructuredPdf | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L960) | 960–1031 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`exportStructuredPdf()` |
| settings | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L974) | 974–977 | PDF-DIRECT-EDIT-001 | Internal |
| pageCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1022) | 1022–1022 | PDF-DIRECT-EDIT-001 | Internal |
| hasDirectPdfEdits | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1033) | 1033–1037 | PDF-DIRECT-EDIT-001 | Internal<br>`hasDirectPdfEdits(session = pdfPreviewSession)` |
| hasStructuredPdfEdits | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1039) | 1039–1042 | PDF-DIRECT-EDIT-001 | Internal<br>`hasStructuredPdfEdits()` |
| saveStructuredPdf | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1044) | 1044–1072 | PDF-DIRECT-EDIT-001 | Internal<br>`saveStructuredPdf()` |
| exportStructuredDocx | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1074) | 1074–1113 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`exportStructuredDocx()` |
| applyDirectPdfReplacementsToDocument | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1115) | 1115–1150 | PDF-DIRECT-EDIT-001 | Internal<br>`applyDirectPdfReplacementsToDocument(content, session)` |
| restoreFamily | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1118) | 1118–1123 | PDF-DIRECT-EDIT-001 | Internal<br>`restoreFamily(node)` |
| visit | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1128) | 1128–1139 | PDF-DIRECT-EDIT-001 | Internal<br>`visit(node)` |
| downloadStructuredArtifact | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1152) | 1152–1168 | SHARED-DOWNLOAD-001, PDF-DIRECT-EDIT-001 | Internal<br>`downloadStructuredArtifact(format)` |
| runStructuredPdfOcr | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1170) | 1170–1219 | PDF-DIRECT-EDIT-001 | Internal<br>`runStructuredPdfOcr()` |
| renderPdfEditPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1221) | 1221–1316 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfEditPage(session, pageNumber)` |
| preview | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1225) | 1225–1225 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal |
| isCurrent | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1229) | 1229–1229 | PDF-DIRECT-EDIT-001 | Internal<br>`isCurrent()` |
| selectableCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1288) | 1288–1288 | PDF-DIRECT-EDIT-001 | Internal |
| renderBlankPdfEditPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1318) | 1318–1352 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderBlankPdfEditPage(session, preview, pageSpec)` |
| convertToPdfPoint | Function property | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1341) | 1341–1341 | PDF-DIRECT-EDIT-001 | Internal<br>`convertToPdfPoint(x, y)` |
| pdfTextColors | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1356) | 1356–1407 | PDF-DIRECT-EDIT-001 | Internal<br>`pdfTextColors(operators, items)` |
| normalize | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1360) | 1360–1360 | PDF-DIRECT-EDIT-001 | Internal<br>`normalize(text)` |
| state | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1361) | 1361–1361 | PDF-DIRECT-EDIT-001 | Internal |
| renderPdfPreviewTextTargets | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1409) | 1409–1525 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPreviewTextTargets(session, preview, textContent, operators)` |
| textItem | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1457) | 1457–1496 | PDF-DIRECT-EDIT-001 | Internal |
| selectTarget | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1518) | 1518–1518 | PDF-DIRECT-EDIT-001 | Internal<br>`selectTarget(focusReplacement = true)` |
| renderPdfTextGuides | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1529) | 1529–1561 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfTextGuides(preview)` |
| selectPdfPreviewTextAtPoint | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1563) | 1563–1578 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`selectPdfPreviewTextAtPoint(session, preview, event)` |
| getPdfPreviewSourceFont | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1580) | 1580–1584 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`getPdfPreviewSourceFont(session, fontId)` |
| loadPdfPreviewSourceFont | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1586) | 1586–1675 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`loadPdfPreviewSourceFont(session, fontId)` |
| createPdfFontAppearance | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1677) | 1677–1698 | PDF-DIRECT-EDIT-001 | Internal<br>`createPdfFontAppearance({ font, metadata, bytes, family, bold, italic, weight, fontFaceLoaded = false })` |
| getPdfPreviewFontBytes | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1700) | 1700–1707 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`getPdfPreviewFontBytes(data)` |
| releasePdfSourceFontFaces | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1709) | 1709–1713 | PDF-DIRECT-EDIT-001 | Internal<br>`releasePdfSourceFontFaces(session)` |
| getPdfPreviewFontFamily | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1715) | 1715–1720 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`getPdfPreviewFontFamily(fontName, fallback)` |
| dockPdfReplacement | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1722) | 1722–1728 | PDF-DIRECT-EDIT-001 | Internal<br>`dockPdfReplacement()` |
| pdfDraftStyle | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1730) | 1730–1735 | PDF-DIRECT-EDIT-001 | Internal<br>`pdfDraftStyle()` |
| pdfDraftChanged | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1737) | 1737–1740 | PDF-DIRECT-EDIT-001 | Internal<br>`pdfDraftChanged(session)` |
| stylePdfDraft | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1742) | 1742–1765 | PDF-DIRECT-EDIT-001 | Internal<br>`stylePdfDraft()` |
| selectPdfPreviewText | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1791) | 1791–1859 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`selectPdfPreviewText(item, { focusReplacement = true } = {})` |
| applyPdfPreviewReplacement | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1861) | 1861–1987 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`applyPdfPreviewReplacement()` |
| clearPdfPreviewSelection | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1989) | 1989–2002 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`clearPdfPreviewSelection()` |
| resetPdfPreviewFontProperties | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2004) | 2004–2011 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`resetPdfPreviewFontProperties()` |
| renderPdfPreviewReplacement | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2013) | 2013–2051 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPreviewReplacement(preview, replacement)` |
| selectSource | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2039) | 2039–2039 | PDF-DIRECT-EDIT-001 | Internal<br>`selectSource()` |
| tracePdfFont | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2053) | 2053–2058 | PDF-DIRECT-EDIT-001 | Internal<br>`tracePdfFont(action, item)` |
| resolveReplacementFont | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2060) | 2060–2078 | PDF-DIRECT-EDIT-001 | Internal<br>`resolveReplacementFont(output, StandardFonts, replacement, pageNumber)` |
| fitPdfPreviewReplacement | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2080) | 2080–2103 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`fitPdfPreviewReplacement(replacement, items, font)` |
| advance | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2083) | 2083–2084 | PDF-DIRECT-EDIT-001 | Internal<br>`advance(line)` |
| renderPdfPreviewFormFields | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2105) | 2105–2143 | SHARED-PREVIEW-001, PDF-FORMS-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPreviewFormFields(session, preview, fields)` |
| url | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2161) | 2161–2161 | PDF-DIRECT-EDIT-001 | Internal |
| insertPdfObject | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2180) | 2180–2202 | PDF-DIRECT-EDIT-001 | Internal<br>`insertPdfObject(kind, image)` |
| centered | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2191) | 2191–2191 | PDF-DIRECT-EDIT-001 | Internal<br>`centered(position, size)` |
| object | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2192) | 2192–2197 | PDF-DIRECT-EDIT-001 | Internal |
| renderPdfObject | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2204) | 2204–2286 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfObject(session, preview, object)` |
| position | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2234) | 2234–2238 | PDF-DIRECT-EDIT-001 | Internal<br>`position()` |
| change | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2239) | 2239–2255 | PDF-DIRECT-EDIT-001 | Internal<br>`change(origin, dx, dy, resizing)` |
| origin | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2274) | 2274–2274 | PDF-DIRECT-EDIT-001 | Internal |
| move | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2276) | 2276–2276 | PDF-DIRECT-EDIT-001 | Internal<br>`move(next)` |
| drawPdfObject | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2288) | 2288–2308 | PDF-DIRECT-EDIT-001 | Internal<br>`drawPdfObject(output, page, object, degrees, rgb)` |
| addPdfPreviewAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2310) | 2310–2357 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`addPdfPreviewAnnotation()` |
| samePageCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2315) | 2315–2315 | PDF-DIRECT-EDIT-001 | Internal |
| annotation | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2326) | 2326–2349 | PDF-DIRECT-EDIT-001 | Internal |
| renderPdfPreviewAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2359) | 2359–2429 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPreviewAnnotation(session, preview, annotation)` |
| directions | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2416) | 2416–2416 | PDF-DIRECT-EDIT-001 | Internal |
| movePdfPreviewAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2431) | 2431–2441 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`movePdfPreviewAnnotation(box, annotation, x, y)` |
| startPdfAnnotationDrag | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2443) | 2443–2471 | PDF-DIRECT-EDIT-001 | Internal<br>`startPdfAnnotationDrag(event, annotation, box, overlay)` |
| move | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2450) | 2450–2455 | PDF-DIRECT-EDIT-001 | Internal<br>`move(moveEvent)` |
| trackMove | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2458) | 2458–2461 | PDF-DIRECT-EDIT-001 | Internal<br>`trackMove(moveEvent)` |
| finish | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2462) | 2462–2467 | PDF-DIRECT-EDIT-001 | Internal<br>`finish()` |
| updatePdfPreviewEditControls | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2473) | 2473–2485 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`updatePdfPreviewEditControls()` |
| refreshPdfPageControls | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2487) | 2487–2500 | PDF-DIRECT-EDIT-001 | Internal<br>`refreshPdfPageControls(session, selectedPageNumber)` |
| updatePdfPageManagerControls | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2502) | 2502–2512 | PDF-DIRECT-EDIT-001 | Internal<br>`updatePdfPageManagerControls(session)` |
| pageCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2505) | 2505–2505 | PDF-DIRECT-EDIT-001 | Internal |
| isPdfPageOrderChanged | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2514) | 2514–2519 | PDF-DIRECT-EDIT-001 | Internal<br>`isPdfPageOrderChanged(session)` |
| insertBlankPdfPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2521) | 2521–2547 | PDF-DIRECT-EDIT-001 | Internal<br>`insertBlankPdfPage()` |
| page | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2534) | 2534–2538 | PDF-DIRECT-EDIT-001 | Internal |
| movePdfPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2549) | 2549–2563 | PDF-DIRECT-EDIT-001 | Internal<br>`movePdfPage(direction)` |
| deletePdfPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2565) | 2565–2581 | PDF-DIRECT-EDIT-001 | Internal<br>`deletePdfPage()` |
| recordPdfPreviewHistory | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2583) | 2583–2608 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`recordPdfPreviewHistory(session, baseline = false)` |
| snapshot | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2590) | 2590–2597 | PDF-DIRECT-EDIT-001 | Internal |
| clearPdfPreviewDownload | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2610) | 2610–2618 | SHARED-DOWNLOAD-001, SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`clearPdfPreviewDownload(session)` |
| clearPdfReflowArtifact | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2620) | 2620–2637 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`clearPdfReflowArtifact(session)` |
| exportPdfReflowCopy | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2639) | 2639–2754 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`exportPdfReflowCopy()` |
| paperDimensions | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2655) | 2655–2661 | PDF-DIRECT-EDIT-001 | Internal |
| fontBytes | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2675) | 2675–2675 | PDF-DIRECT-EDIT-001 | Internal |
| addPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2687) | 2687–2691 | PDF-DIRECT-EDIT-001 | Internal<br>`addPage()` |
| ensureSpace | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2692) | 2692–2694 | PDF-DIRECT-EDIT-001 | Internal<br>`ensureSpace()` |
| drawLine | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2695) | 2695–2714 | PDF-DIRECT-EDIT-001 | Internal<br>`drawLine(line)` |
| bytes | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2721) | 2721–2721 | PDF-DIRECT-EDIT-001 | Internal |
| wrapPdfReflowLine | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2756) | 2756–2781 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`wrapPdfReflowLine(line, font, fontSize, maxWidth)` |
| renderPdfReflowPreview | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2783) | 2783–2831 | SHARED-PREVIEW-001, SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfReflowPreview(bytes, session)` |
| renderPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2808) | 2808–2821 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPage(pageNumber)` |
| restorePdfPreviewHistory | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2833) | 2833–2868 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`restorePdfPreviewHistory(direction)` |
| applyPdfPageOrder | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2870) | 2870–2888 | PDF-DIRECT-EDIT-001 | Internal<br>`applyPdfPageOrder(output, session)` |
| exportEditedPdfPreview | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2890) | 2890–2977 | SHARED-PREVIEW-001, SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`exportEditedPdfPreview()` |
| pdfFontCoversText | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2979) | 2979–2982 | PDF-DIRECT-EDIT-001 | Internal<br>`pdfFontCoversText(font, text)` |
| getPdfOriginalStandardFont | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2984) | 2984–3005 | PDF-DIRECT-EDIT-001 | Internal<br>`getPdfOriginalStandardFont(standardFonts, replacement)` |
| standardFontNames | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2987) | 2987–3002 | PDF-DIRECT-EDIT-001 | Internal |
| drawPdfPreviewReplacement | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L3007) | 3007–3026 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`drawPdfPreviewReplacement(replacement, page, font, rgb)` |
| drawReplacementLine | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L3028) | 3028–3057 | PDF-DIRECT-EDIT-001 | Internal<br>`drawReplacementLine(replacement, text, index, page, font, rgb)` |
| pdfDecorationOffsets | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L3059) | 3059–3064 | PDF-DIRECT-EDIT-001 | Internal<br>`pdfDecorationOffsets(style, size)` |
| pdfFontSize | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L3066) | 3066–3068 | PDF-DIRECT-EDIT-001 | Internal<br>`pdfFontSize(replacement)` |
| drawPdfPreviewAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L3070) | 3070–3122 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`drawPdfPreviewAnnotation(annotation, page, font, degrees, rgb)` |
| options | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L3088) | 3088–3088 | PDF-DIRECT-EDIT-001 | Internal |
| wrapPdfAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L3124) | 3124–3149 | PDF-DIRECT-EDIT-001 | Internal<br>`wrapPdfAnnotation(text, font, size, maxWidth, characterSpacing = 0)` |
| measure | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L3126) | 3126–3127 | PDF-DIRECT-EDIT-001 | Internal<br>`measure(value)` |
| extractPdfLines | Function | [`pdf-to-word-core.mjs`](../../pdf-to-word-core.mjs#L1) | 1–43 | PDF-WORD-001 | Exported<br>`extractPdfLines(items, styles = {})` |
| fitPdfPageToWord | Function | [`pdf-to-word-core.mjs`](../../pdf-to-word-core.mjs#L45) | 45–57 | PDF-WORD-001 | Exported<br>`fitPdfPageToWord(pageWidth, pageHeight)` |
| fitImageToPage | Function | [`pdf-to-word-core.mjs`](../../pdf-to-word-core.mjs#L59) | 59–69 | PDF-WORD-001 | Exported<br>`fitImageToPage(width, height, maxWidth, maxHeight)` |
| scalePdfFontSize | Function | [`pdf-to-word-core.mjs`](../../pdf-to-word-core.mjs#L71) | 71–80 | PDF-WORD-001 | Exported<br>`scalePdfFontSize(fontSize, scale)` |
| pdfToolFeatures | Constant/configuration | [`pdf-tools.js`](../../pdf-tools.js#L67) | 67–98 | PDF-UTILS-001 | Internal |
| selectPdfTool | Function | [`pdf-tools.js`](../../pdf-tools.js#L100) | 100–125 | PDF-UTILS-001 | Internal<br>`selectPdfTool(feature)` |
| showPdfToolHome | Function | [`pdf-tools.js`](../../pdf-tools.js#L127) | 127–130 | PDF-UTILS-001 | Internal<br>`showPdfToolHome()` |
| updatePdfToPdfMode | Function | [`pdf-tools.js`](../../pdf-tools.js#L202) | 202–232 | PDF-COMPRESS-001, PDF-RESIZE-001, PDF-WATERMARK-001, PDF-FLATTEN-001 | Internal<br>`updatePdfToPdfMode()` |
| isPdfFile | Function | [`pdf-tools.js`](../../pdf-tools.js#L235) | 235–237 | PDF-UTILS-001 | Internal<br>`isPdfFile(file)` |
| renderMergePdfFiles | Function | [`pdf-tools.js`](../../pdf-tools.js#L239) | 239–269 | PDF-MERGE-001 | Internal<br>`renderMergePdfFiles()` |
| createOrderButton | Function | [`pdf-tools.js`](../../pdf-tools.js#L271) | 271–279 | PDF-UTILS-001 | Internal<br>`createOrderButton(label, text, disabled)` |
| moveMergePdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L281) | 281–287 | PDF-MERGE-001 | Internal<br>`moveMergePdf(index, offset)` |
| loadPdfLib | Function | [`pdf-tools.js`](../../pdf-tools.js#L289) | 289–292 | PDF-UTILS-001 | Internal<br>`loadPdfLib()` |
| mergePdfs | Function | [`pdf-tools.js`](../../pdf-tools.js#L294) | 294–320 | PDF-MERGE-001 | Internal<br>`mergePdfs()` |
| splitPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L322) | 322–365 | PDF-SPLIT-001 | Internal<br>`splitPdf()` |
| updateManagePdfButtons | Function | [`pdf-tools.js`](../../pdf-tools.js#L367) | 367–373 | PDF-UTILS-001 | Internal<br>`updateManagePdfButtons()` |
| refreshManagePdfButtons | Function | [`pdf-tools.js`](../../pdf-tools.js#L375) | 375–379 | PDF-UTILS-001 | Internal<br>`refreshManagePdfButtons()` |
| processManagedPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L381) | 381–402 | PDF-UTILS-001 | Internal<br>`processManagedPdf(action, label, errorAction)` |
| parsePageList | Function | [`pdf-tools.js`](../../pdf-tools.js#L404) | 404–417 | PDF-UTILS-001 | Internal<br>`parsePageList(value, pageCount)` |
| parseSinglePageRange | Function | [`pdf-tools.js`](../../pdf-tools.js#L419) | 419–425 | PDF-UTILS-001 | Internal<br>`parseSinglePageRange(value, pageCount)` |
| organizePdfPages | Function | [`pdf-tools.js`](../../pdf-tools.js#L427) | 427–438 | PDF-REORDER-001 | Internal<br>`organizePdfPages()` |
| rotatePdfPages | Function | [`pdf-tools.js`](../../pdf-tools.js#L440) | 440–450 | PDF-ROTATE-001 | Internal<br>`rotatePdfPages()` |
| removePdfPages | Function | [`pdf-tools.js`](../../pdf-tools.js#L452) | 452–461 | PDF-REMOVE-001 | Internal<br>`removePdfPages()` |
| extractPdfPages | Function | [`pdf-tools.js`](../../pdf-tools.js#L463) | 463–471 | PDF-EXTRACT-001 | Internal<br>`extractPdfPages()` |
| convertPdfToPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L473) | 473–578 | PDF-COMPRESS-001, PDF-RESIZE-001, PDF-WATERMARK-001, PDF-FLATTEN-001 | Internal<br>`convertPdfToPdf()` |
| labels | Constant/configuration | [`pdf-tools.js`](../../pdf-tools.js#L477) | 477–482 | PDF-UTILS-001 | Internal |
| bytes | Constant/configuration | [`pdf-tools.js`](../../pdf-tools.js#L515) | 515–515 | PDF-UTILS-001 | Internal |
| compressPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L580) | 580–612 | PDF-COMPRESS-001 | Internal<br>`compressPdf(bytes, mode = "structure", quality = 0.72)` |
| resizePdfPages | Function | [`pdf-tools.js`](../../pdf-tools.js#L614) | 614–645 | PDF-RESIZE-001 | Internal<br>`resizePdfPages(bytes, paperSize)` |
| paperDimensions | Constant/configuration | [`pdf-tools.js`](../../pdf-tools.js#L618) | 618–622 | PDF-UTILS-001 | Internal |
| watermarkPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L647) | 647–672 | PDF-WATERMARK-001 | Internal<br>`watermarkPdf(bytes, watermark)` |
| loadPdfJsForTools | Function | [`pdf-tools.js`](../../pdf-tools.js#L674) | 674–678 | PDF-UTILS-001 | Internal<br>`loadPdfJsForTools()` |
| flattenPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L680) | 680–729 | PDF-FLATTEN-001 | Internal<br>`flattenPdf(bytes, quality)` |
| parsePdfPageGroups | Function | [`pdf-tools.js`](../../pdf-tools.js#L731) | 731–754 | PDF-UTILS-001 | Internal<br>`parsePdfPageGroups(value, pageCount)` |
| safePdfOutputName | Function | [`pdf-tools.js`](../../pdf-tools.js#L756) | 756–762 | PDF-UTILS-001 | Internal<br>`safePdfOutputName(value, fallback)` |
| downloadPdfToolBlob | Function | [`pdf-tools.js`](../../pdf-tools.js#L764) | 764–778 | PDF-UTILS-001, SHARED-DOWNLOAD-001 | Internal<br>`downloadPdfToolBlob(blob, filename, statusElement)` |
| url | Constant/configuration | [`pdf-tools.js`](../../pdf-tools.js#L765) | 765–765 | PDF-UTILS-001 | Internal |
| formatPdfToolBytes | Function | [`pdf-tools.js`](../../pdf-tools.js#L780) | 780–790 | PDF-UTILS-001 | Internal<br>`formatPdfToolBytes(bytes)` |
| pdfToolErrorMessage | Function | [`pdf-tools.js`](../../pdf-tools.js#L792) | 792–794 | PDF-UTILS-001 | Internal<br>`pdfToolErrorMessage(error)` |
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
| renderPdfWordAnalysis | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L216) | 216–288 | PDF-EDIT-001 | Internal<br>`renderPdfWordAnalysis(analysis)` |
| addProperty | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L246) | 246–253 | PDF-EDIT-001, PDF-FORMS-001, SIZE-CONTROLS-001, SHARED-PREVIEW-001, SHARED-DOWNLOAD-001 | Internal<br>`addProperty(label, value)` |
| startPdfWordEditor | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L290) | 290–306 | PDF-EDIT-001 | Internal<br>`startPdfWordEditor()` |
| runPdfWordOcr | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L308) | 308–333 | PDF-EDIT-001 | Internal<br>`runPdfWordOcr()` |
| pdfWordWordEditorEnable | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L335) | 335–337 | PDF-EDIT-001 | Internal<br>`pdfWordWordEditorEnable()` |
| loadOnlyOfficeApi | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L339) | 339–361 | PDF-EDIT-001, PDF-FORMS-001, SIZE-CONTROLS-001, SHARED-PREVIEW-001, SHARED-DOWNLOAD-001 | Internal<br>`loadOnlyOfficeApi(apiUrl)` |
| openPdfWordEditor | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L363) | 363–392 | PDF-EDIT-001 | Internal<br>`openPdfWordEditor(session)` |
| editorConfig | Constant/configuration | [`pdf-word-editor.js`](../../pdf-word-editor.js#L376) | 376–378 | PDF-EDIT-001, PDF-FORMS-001, SIZE-CONTROLS-001, SHARED-PREVIEW-001, SHARED-DOWNLOAD-001 | Internal |
| exportPdfWord | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L394) | 394–438 | PDF-EDIT-001, SHARED-EXPORT-001 | Internal<br>`exportPdfWord(format)` |
| targetBytes | Constant/configuration | [`pdf-word-editor.js`](../../pdf-word-editor.js#L400) | 400–400 | SIZE-CONTROLS-001 | Internal |
| setPdfWordDownload | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L440) | 440–446 | PDF-EDIT-001, SHARED-DOWNLOAD-001 | Internal<br>`setPdfWordDownload(anchor, blob, filename, urlKey)` |
| renderPdfWordFinalPreview | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L448) | 448–462 | PDF-EDIT-001, SHARED-PREVIEW-001 | Internal<br>`renderPdfWordFinalPreview(blob)` |
| bytes | Constant/configuration | [`pdf-word-editor.js`](../../pdf-word-editor.js#L449) | 449–449 | PDF-EDIT-001, PDF-FORMS-001, SIZE-CONTROLS-001, SHARED-PREVIEW-001, SHARED-DOWNLOAD-001 | Internal |
| deletePdfWordSession | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L464) | 464–485 | PDF-EDIT-001 | Internal<br>`deletePdfWordSession()` |

### Static import lookup

| Importing file | Line | Module | Imported names |
|---|---:|---|---|


### HTTP route registrations

Routes are statically identified from Express `app`/`router` registrations and FastAPI decorators. Express mount prefixes are combined only where explicitly mapped; callback behavior, request/response schemas and middleware semantics still require reading the handler.

| Method | Path | Handler file | Registration / handler lines | Handler |
|---|---|---|---:|---|

<!-- SYMBOL-GROUP:browser-pdf:END -->

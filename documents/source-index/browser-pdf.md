# KAI Studio — browser-pdf source index

<!-- SYMBOL-GROUP:browser-pdf:START -->
## browser-pdf — generated source mapping

- Last indexed: 2026-12-17
- Indexed Git Commit: `715c4cb06659269c6e4e79b424f6157cbfe630d6`
- Index Schema Version: 1
- Source Index Status: 863f295b030c1bb57348064e4deaad7273c2702f4db1e14e4792596c6c5c4919
- Files: 6; symbols: 183; imports: 0; HTTP routes: 0

### Source-file lookup

| File | Lines | Feature IDs |
|---|---:|---|
| [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js) | 1057 | PDF-UTILS-001, PDF-TO-PPTX-001, PDF-TO-EXCEL-001, PPTX-TO-PDF-001, XLSX-TO-PDF-001, PDF-TO-JPG-001, PDF-SIGN-001, HTML-TO-PDF-001, PDF-UNLOCK-001, PDF-PDFA-001, PDF-REPAIR-001, PDF-PAGENUM-001, PDF-OCR-001, PDF-COMPARE-001, PDF-CROP-001, PDF-AI-SUMMARY-001, PDF-TRANSLATE-001, PDF-MARKDOWN-001, PDF-WORKFLOW-001, SHARED-PREVIEW-001, SHARED-EXPORT-001, SHARED-DOWNLOAD-001 |
| [`pdf-ai-core.mjs`](../../pdf-ai-core.mjs) | 48 | — |
| [`pdf-preview-editor.js`](../../pdf-preview-editor.js) | 1483 | PDF-DIRECT-EDIT-001, PDF-FORMS-001 |
| [`pdf-to-word-core.mjs`](../../pdf-to-word-core.mjs) | 81 | PDF-WORD-001 |
| [`pdf-tools.js`](../../pdf-tools.js) | 737 | PDF-UTILS-001, PDF-MERGE-001, PDF-SPLIT-001, PDF-REORDER-001, PDF-ROTATE-001, PDF-REMOVE-001, PDF-EXTRACT-001, PDF-COMPRESS-001, PDF-RESIZE-001, PDF-WATERMARK-001, PDF-FLATTEN-001, PDF-FORMS-001, PDF-WORKFLOW-001, SHARED-PREVIEW-001, SHARED-EXPORT-001, SHARED-DOWNLOAD-001 |
| [`pdf-word-editor.js`](../../pdf-word-editor.js) | 440 | PDF-EDIT-001, PDF-FORMS-001, SIZE-CONTROLS-001, SHARED-PREVIEW-001, SHARED-DOWNLOAD-001 |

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
| setPdfPreviewStatus | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L77) | 77–81 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`setPdfPreviewStatus(message, state)` |
| setPdfReflowStatus | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L83) | 83–87 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`setPdfReflowStatus(message, state)` |
| selectPdfEditorMode | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L89) | 89–136 | PDF-DIRECT-EDIT-001 | Internal<br>`selectPdfEditorMode(mode)` |
| continuePdfReplacementInReflow | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L138) | 138–172 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`continuePdfReplacementInReflow()` |
| extractPdfPageReflowText | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L174) | 174–215 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`extractPdfPageReflowText(content)` |
| finishLine | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L181) | 181–194 | PDF-DIRECT-EDIT-001 | Internal<br>`finishLine(baseline, fontSize)` |
| loadPdfForPreviewEditing | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L217) | 217–292 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`loadPdfForPreviewEditing(file)` |
| pageCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L273) | 273–273 | PDF-DIRECT-EDIT-001 | Internal |
| renderPdfEditPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L294) | 294–367 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfEditPage(session, pageNumber)` |
| preview | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L296) | 296–296 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal |
| isCurrent | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L298) | 298–298 | PDF-DIRECT-EDIT-001 | Internal<br>`isCurrent()` |
| selectableCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L348) | 348–348 | PDF-DIRECT-EDIT-001 | Internal |
| renderPdfPreviewTextTargets | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L369) | 369–473 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPreviewTextTargets(session, preview, textContent)` |
| textItem | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L414) | 414–444 | PDF-DIRECT-EDIT-001 | Internal |
| selectTarget | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L466) | 466–466 | PDF-DIRECT-EDIT-001 | Internal<br>`selectTarget(focusReplacement = true)` |
| selectPdfPreviewTextAtPoint | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L475) | 475–490 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`selectPdfPreviewTextAtPoint(session, preview, event)` |
| getPdfPreviewSourceFont | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L492) | 492–496 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`getPdfPreviewSourceFont(session, fontId)` |
| loadPdfPreviewSourceFont | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L498) | 498–532 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`loadPdfPreviewSourceFont(session, fontId)` |
| bytes | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L502) | 502–502 | PDF-DIRECT-EDIT-001 | Internal |
| getPdfPreviewFontBytes | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L534) | 534–541 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`getPdfPreviewFontBytes(data)` |
| releasePdfSourceFontFaces | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L543) | 543–547 | PDF-DIRECT-EDIT-001 | Internal<br>`releasePdfSourceFontFaces(session)` |
| getPdfPreviewFontFamily | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L549) | 549–554 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`getPdfPreviewFontFamily(fontName, fallback)` |
| selectPdfPreviewText | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L556) | 556–593 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`selectPdfPreviewText(item, { focusReplacement = true } = {})` |
| applyPdfPreviewReplacement | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L595) | 595–712 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`applyPdfPreviewReplacement()` |
| replacement | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L643) | 643–669 | PDF-DIRECT-EDIT-001 | Internal |
| clearPdfPreviewSelection | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L714) | 714–725 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`clearPdfPreviewSelection()` |
| resetPdfPreviewFontProperties | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L727) | 727–733 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`resetPdfPreviewFontProperties()` |
| renderPdfPreviewReplacement | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L735) | 735–770 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPreviewReplacement(preview, replacement)` |
| selectSource | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L761) | 761–761 | PDF-DIRECT-EDIT-001 | Internal<br>`selectSource()` |
| pdfPreviewReplacementFits | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L772) | 772–782 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`pdfPreviewReplacementFits(replacement)` |
| renderPdfPreviewFormFields | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L784) | 784–822 | SHARED-PREVIEW-001, PDF-FORMS-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPreviewFormFields(session, preview, fields)` |
| addPdfPreviewAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L824) | 824–869 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`addPdfPreviewAnnotation()` |
| samePageCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L828) | 828–828 | PDF-DIRECT-EDIT-001 | Internal |
| annotation | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L839) | 839–861 | PDF-DIRECT-EDIT-001 | Internal |
| renderPdfPreviewAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L871) | 871–941 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPreviewAnnotation(session, preview, annotation)` |
| directions | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L928) | 928–928 | PDF-DIRECT-EDIT-001 | Internal |
| movePdfPreviewAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L943) | 943–953 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`movePdfPreviewAnnotation(box, annotation, x, y)` |
| startPdfAnnotationDrag | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L955) | 955–983 | PDF-DIRECT-EDIT-001 | Internal<br>`startPdfAnnotationDrag(event, annotation, box, overlay)` |
| move | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L962) | 962–967 | PDF-DIRECT-EDIT-001 | Internal<br>`move(moveEvent)` |
| trackMove | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L970) | 970–973 | PDF-DIRECT-EDIT-001 | Internal<br>`trackMove(moveEvent)` |
| finish | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L974) | 974–979 | PDF-DIRECT-EDIT-001 | Internal<br>`finish()` |
| updatePdfPreviewEditControls | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L985) | 985–1000 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`updatePdfPreviewEditControls()` |
| recordPdfPreviewHistory | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1002) | 1002–1020 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`recordPdfPreviewHistory(session, baseline = false)` |
| snapshot | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1005) | 1005–1009 | PDF-DIRECT-EDIT-001 | Internal |
| clearPdfPreviewDownload | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1022) | 1022–1030 | SHARED-DOWNLOAD-001, SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`clearPdfPreviewDownload(session)` |
| clearPdfReflowArtifact | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1032) | 1032–1049 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`clearPdfReflowArtifact(session)` |
| exportPdfReflowCopy | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1051) | 1051–1153 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`exportPdfReflowCopy()` |
| fontBytes | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1074) | 1074–1074 | PDF-DIRECT-EDIT-001 | Internal |
| addPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1086) | 1086–1090 | PDF-DIRECT-EDIT-001 | Internal<br>`addPage()` |
| ensureSpace | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1091) | 1091–1093 | PDF-DIRECT-EDIT-001 | Internal<br>`ensureSpace()` |
| drawLine | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1094) | 1094–1113 | PDF-DIRECT-EDIT-001 | Internal<br>`drawLine(line)` |
| bytes | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1120) | 1120–1120 | PDF-DIRECT-EDIT-001 | Internal |
| wrapPdfReflowLine | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1155) | 1155–1180 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`wrapPdfReflowLine(line, font, fontSize, maxWidth)` |
| renderPdfReflowPreview | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1182) | 1182–1230 | SHARED-PREVIEW-001, SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfReflowPreview(bytes, session)` |
| renderPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1207) | 1207–1220 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPage(pageNumber)` |
| restorePdfPreviewHistory | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1232) | 1232–1250 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`restorePdfPreviewHistory(direction)` |
| exportEditedPdfPreview | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1252) | 1252–1316 | SHARED-PREVIEW-001, SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`exportEditedPdfPreview()` |
| pdfFontCoversText | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1318) | 1318–1321 | PDF-DIRECT-EDIT-001 | Internal<br>`pdfFontCoversText(font, text)` |
| getPdfOriginalStandardFont | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1323) | 1323–1344 | PDF-DIRECT-EDIT-001 | Internal<br>`getPdfOriginalStandardFont(standardFonts, replacement)` |
| standardFontNames | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1326) | 1326–1341 | PDF-DIRECT-EDIT-001 | Internal |
| drawPdfPreviewReplacement | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1346) | 1346–1393 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`drawPdfPreviewReplacement(replacement, page, font, rgb)` |
| pdfFontSize | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1395) | 1395–1397 | PDF-DIRECT-EDIT-001 | Internal<br>`pdfFontSize(replacement)` |
| drawPdfPreviewAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1399) | 1399–1455 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`drawPdfPreviewAnnotation(annotation, page, font, degrees, rgb)` |
| options | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1417) | 1417–1417 | PDF-DIRECT-EDIT-001 | Internal |
| wrapPdfAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1457) | 1457–1482 | PDF-DIRECT-EDIT-001 | Internal<br>`wrapPdfAnnotation(text, font, size, maxWidth, characterSpacing = 0)` |
| measure | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1459) | 1459–1460 | PDF-DIRECT-EDIT-001 | Internal<br>`measure(value)` |
| extractPdfLines | Function | [`pdf-to-word-core.mjs`](../../pdf-to-word-core.mjs#L1) | 1–43 | PDF-WORD-001 | Exported<br>`extractPdfLines(items, styles = {})` |
| fitPdfPageToWord | Function | [`pdf-to-word-core.mjs`](../../pdf-to-word-core.mjs#L45) | 45–57 | PDF-WORD-001 | Exported<br>`fitPdfPageToWord(pageWidth, pageHeight)` |
| fitImageToPage | Function | [`pdf-to-word-core.mjs`](../../pdf-to-word-core.mjs#L59) | 59–69 | PDF-WORD-001 | Exported<br>`fitImageToPage(width, height, maxWidth, maxHeight)` |
| scalePdfFontSize | Function | [`pdf-to-word-core.mjs`](../../pdf-to-word-core.mjs#L71) | 71–80 | PDF-WORD-001 | Exported<br>`scalePdfFontSize(fontSize, scale)` |
| pdfToolFeatures | Constant/configuration | [`pdf-tools.js`](../../pdf-tools.js#L63) | 63–94 | PDF-UTILS-001 | Internal |
| selectPdfTool | Function | [`pdf-tools.js`](../../pdf-tools.js#L96) | 96–121 | PDF-UTILS-001 | Internal<br>`selectPdfTool(feature)` |
| showPdfToolHome | Function | [`pdf-tools.js`](../../pdf-tools.js#L123) | 123–126 | PDF-UTILS-001 | Internal<br>`showPdfToolHome()` |
| updatePdfToPdfMode | Function | [`pdf-tools.js`](../../pdf-tools.js#L193) | 193–222 | PDF-COMPRESS-001, PDF-RESIZE-001, PDF-WATERMARK-001, PDF-FLATTEN-001 | Internal<br>`updatePdfToPdfMode()` |
| isPdfFile | Function | [`pdf-tools.js`](../../pdf-tools.js#L225) | 225–227 | PDF-UTILS-001 | Internal<br>`isPdfFile(file)` |
| renderMergePdfFiles | Function | [`pdf-tools.js`](../../pdf-tools.js#L229) | 229–259 | PDF-MERGE-001 | Internal<br>`renderMergePdfFiles()` |
| createOrderButton | Function | [`pdf-tools.js`](../../pdf-tools.js#L261) | 261–269 | PDF-UTILS-001 | Internal<br>`createOrderButton(label, text, disabled)` |
| moveMergePdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L271) | 271–277 | PDF-MERGE-001 | Internal<br>`moveMergePdf(index, offset)` |
| loadPdfLib | Function | [`pdf-tools.js`](../../pdf-tools.js#L279) | 279–282 | PDF-UTILS-001 | Internal<br>`loadPdfLib()` |
| mergePdfs | Function | [`pdf-tools.js`](../../pdf-tools.js#L284) | 284–310 | PDF-MERGE-001 | Internal<br>`mergePdfs()` |
| splitPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L312) | 312–355 | PDF-SPLIT-001 | Internal<br>`splitPdf()` |
| updateManagePdfButtons | Function | [`pdf-tools.js`](../../pdf-tools.js#L357) | 357–363 | PDF-UTILS-001 | Internal<br>`updateManagePdfButtons()` |
| refreshManagePdfButtons | Function | [`pdf-tools.js`](../../pdf-tools.js#L365) | 365–369 | PDF-UTILS-001 | Internal<br>`refreshManagePdfButtons()` |
| processManagedPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L371) | 371–392 | PDF-UTILS-001 | Internal<br>`processManagedPdf(action, label, errorAction)` |
| parsePageList | Function | [`pdf-tools.js`](../../pdf-tools.js#L394) | 394–407 | PDF-UTILS-001 | Internal<br>`parsePageList(value, pageCount)` |
| parseSinglePageRange | Function | [`pdf-tools.js`](../../pdf-tools.js#L409) | 409–415 | PDF-UTILS-001 | Internal<br>`parseSinglePageRange(value, pageCount)` |
| organizePdfPages | Function | [`pdf-tools.js`](../../pdf-tools.js#L417) | 417–428 | PDF-REORDER-001 | Internal<br>`organizePdfPages()` |
| rotatePdfPages | Function | [`pdf-tools.js`](../../pdf-tools.js#L430) | 430–440 | PDF-ROTATE-001 | Internal<br>`rotatePdfPages()` |
| removePdfPages | Function | [`pdf-tools.js`](../../pdf-tools.js#L442) | 442–451 | PDF-REMOVE-001 | Internal<br>`removePdfPages()` |
| extractPdfPages | Function | [`pdf-tools.js`](../../pdf-tools.js#L453) | 453–461 | PDF-EXTRACT-001 | Internal<br>`extractPdfPages()` |
| convertPdfToPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L463) | 463–554 | PDF-COMPRESS-001, PDF-RESIZE-001, PDF-WATERMARK-001, PDF-FLATTEN-001 | Internal<br>`convertPdfToPdf()` |
| labels | Constant/configuration | [`pdf-tools.js`](../../pdf-tools.js#L467) | 467–472 | PDF-UTILS-001 | Internal |
| bytes | Constant/configuration | [`pdf-tools.js`](../../pdf-tools.js#L502) | 502–502 | PDF-UTILS-001 | Internal |
| compressPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L556) | 556–566 | PDF-COMPRESS-001 | Internal<br>`compressPdf(bytes)` |
| resizePdfPages | Function | [`pdf-tools.js`](../../pdf-tools.js#L568) | 568–599 | PDF-RESIZE-001 | Internal<br>`resizePdfPages(bytes, paperSize)` |
| paperDimensions | Constant/configuration | [`pdf-tools.js`](../../pdf-tools.js#L572) | 572–576 | PDF-UTILS-001 | Internal |
| watermarkPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L601) | 601–626 | PDF-WATERMARK-001 | Internal<br>`watermarkPdf(bytes, watermark)` |
| loadPdfJsForTools | Function | [`pdf-tools.js`](../../pdf-tools.js#L628) | 628–632 | PDF-UTILS-001 | Internal<br>`loadPdfJsForTools()` |
| flattenPdf | Function | [`pdf-tools.js`](../../pdf-tools.js#L634) | 634–676 | PDF-FLATTEN-001 | Internal<br>`flattenPdf(bytes, quality)` |
| parsePdfPageGroups | Function | [`pdf-tools.js`](../../pdf-tools.js#L678) | 678–701 | PDF-UTILS-001 | Internal<br>`parsePdfPageGroups(value, pageCount)` |
| safePdfOutputName | Function | [`pdf-tools.js`](../../pdf-tools.js#L703) | 703–709 | PDF-UTILS-001 | Internal<br>`safePdfOutputName(value, fallback)` |
| downloadPdfToolBlob | Function | [`pdf-tools.js`](../../pdf-tools.js#L711) | 711–720 | PDF-UTILS-001, SHARED-DOWNLOAD-001 | Internal<br>`downloadPdfToolBlob(blob, filename)` |
| url | Constant/configuration | [`pdf-tools.js`](../../pdf-tools.js#L712) | 712–712 | PDF-UTILS-001 | Internal |
| formatPdfToolBytes | Function | [`pdf-tools.js`](../../pdf-tools.js#L722) | 722–732 | PDF-UTILS-001 | Internal<br>`formatPdfToolBytes(bytes)` |
| pdfToolErrorMessage | Function | [`pdf-tools.js`](../../pdf-tools.js#L734) | 734–736 | PDF-UTILS-001 | Internal<br>`pdfToolErrorMessage(error)` |
| pdfWordState | Constant/configuration | [`pdf-word-editor.js`](../../pdf-word-editor.js#L20) | 20–31 | PDF-EDIT-001 | Internal |
| setPdfWordStatus | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L59) | 59–63 | PDF-EDIT-001 | Internal<br>`setPdfWordStatus(message, state)` |
| pdfWordRequest | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L65) | 65–90 | PDF-EDIT-001 | Internal<br>`pdfWordRequest(path, options = {})` |
| refreshPdfWordSession | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L92) | 92–106 | PDF-EDIT-001 | Internal<br>`refreshPdfWordSession()` |
| loadPdfWordAvailability | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L108) | 108–124 | PDF-EDIT-001 | Internal<br>`loadPdfWordAvailability()` |
| replacePdfWordSource | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L126) | 126–174 | PDF-EDIT-001 | Internal<br>`replacePdfWordSource(file)` |
| renderPdfWordSource | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L176) | 176–191 | PDF-EDIT-001, SHARED-PREVIEW-001 | Internal<br>`renderPdfWordSource()` |
| bytes | Constant/configuration | [`pdf-word-editor.js`](../../pdf-word-editor.js#L179) | 179–179 | PDF-EDIT-001, PDF-FORMS-001, SIZE-CONTROLS-001, SHARED-PREVIEW-001, SHARED-DOWNLOAD-001 | Internal |
| renderPdfWordPage | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L193) | 193–204 | PDF-EDIT-001, SHARED-PREVIEW-001 | Internal<br>`renderPdfWordPage(documentProxy, canvas, pageNumber)` |
| ensurePdfWordSession | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L206) | 206–217 | PDF-EDIT-001 | Internal<br>`ensurePdfWordSession()` |
| renderPdfWordAnalysis | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L219) | 219–242 | PDF-EDIT-001 | Internal<br>`renderPdfWordAnalysis(analysis)` |
| startPdfWordEditor | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L244) | 244–260 | PDF-EDIT-001 | Internal<br>`startPdfWordEditor()` |
| runPdfWordOcr | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L262) | 262–287 | PDF-EDIT-001 | Internal<br>`runPdfWordOcr()` |
| pdfWordWordEditorEnable | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L289) | 289–291 | PDF-EDIT-001 | Internal<br>`pdfWordWordEditorEnable()` |
| loadOnlyOfficeApi | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L293) | 293–315 | PDF-EDIT-001, PDF-FORMS-001, SIZE-CONTROLS-001, SHARED-PREVIEW-001, SHARED-DOWNLOAD-001 | Internal<br>`loadOnlyOfficeApi(apiUrl)` |
| openPdfWordEditor | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L317) | 317–346 | PDF-EDIT-001 | Internal<br>`openPdfWordEditor(session)` |
| editorConfig | Constant/configuration | [`pdf-word-editor.js`](../../pdf-word-editor.js#L330) | 330–332 | PDF-EDIT-001, PDF-FORMS-001, SIZE-CONTROLS-001, SHARED-PREVIEW-001, SHARED-DOWNLOAD-001 | Internal |
| exportPdfWord | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L348) | 348–392 | PDF-EDIT-001, SHARED-EXPORT-001 | Internal<br>`exportPdfWord(format)` |
| targetBytes | Constant/configuration | [`pdf-word-editor.js`](../../pdf-word-editor.js#L354) | 354–354 | SIZE-CONTROLS-001 | Internal |
| setPdfWordDownload | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L394) | 394–400 | PDF-EDIT-001, SHARED-DOWNLOAD-001 | Internal<br>`setPdfWordDownload(anchor, blob, filename, urlKey)` |
| renderPdfWordFinalPreview | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L402) | 402–416 | PDF-EDIT-001, SHARED-PREVIEW-001 | Internal<br>`renderPdfWordFinalPreview(blob)` |
| bytes | Constant/configuration | [`pdf-word-editor.js`](../../pdf-word-editor.js#L403) | 403–403 | PDF-EDIT-001, PDF-FORMS-001, SIZE-CONTROLS-001, SHARED-PREVIEW-001, SHARED-DOWNLOAD-001 | Internal |
| deletePdfWordSession | Function | [`pdf-word-editor.js`](../../pdf-word-editor.js#L418) | 418–439 | PDF-EDIT-001 | Internal<br>`deletePdfWordSession()` |

### Static import lookup

| Importing file | Line | Module | Imported names |
|---|---:|---|---|


### HTTP route registrations

Routes are statically identified from Express `app`/`router` registrations and FastAPI decorators. Express mount prefixes are combined only where explicitly mapped; callback behavior, request/response schemas and middleware semantics still require reading the handler.

| Method | Path | Handler file | Registration / handler lines | Handler |
|---|---|---|---:|---|

<!-- SYMBOL-GROUP:browser-pdf:END -->

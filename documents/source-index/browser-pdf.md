# KAI Studio — browser-pdf source index

<!-- SYMBOL-GROUP:browser-pdf:START -->
## browser-pdf — generated source mapping

- Last indexed: 2026-12-17
- Indexed Git Commit: `d54094928ab460399d8b0e78fb0b1d3ff92e0647`
- Index Schema Version: 1
- Source Index Status: 95b342771a570e5000eeb90720ca91e7cfbe372d9fc97ac85d38de8da5c7cb21
- Files: 6; symbols: 224; imports: 0; HTTP routes: 0

### Source-file lookup

| File | Lines | Feature IDs |
|---|---:|---|
| [`pdf-advanced-tools.js`](../../pdf-advanced-tools.js) | 1057 | PDF-UTILS-001, PDF-TO-PPTX-001, PDF-TO-EXCEL-001, PPTX-TO-PDF-001, XLSX-TO-PDF-001, PDF-TO-JPG-001, PDF-SIGN-001, HTML-TO-PDF-001, PDF-UNLOCK-001, PDF-PDFA-001, PDF-REPAIR-001, PDF-PAGENUM-001, PDF-OCR-001, PDF-COMPARE-001, PDF-CROP-001, PDF-AI-SUMMARY-001, PDF-TRANSLATE-001, PDF-MARKDOWN-001, PDF-WORKFLOW-001, SHARED-PREVIEW-001, SHARED-EXPORT-001, SHARED-DOWNLOAD-001 |
| [`pdf-ai-core.mjs`](../../pdf-ai-core.mjs) | 48 | — |
| [`pdf-preview-editor.js`](../../pdf-preview-editor.js) | 2588 | PDF-DIRECT-EDIT-001, PDF-FORMS-001 |
| [`pdf-to-word-core.mjs`](../../pdf-to-word-core.mjs) | 81 | PDF-WORD-001 |
| [`pdf-tools.js`](../../pdf-tools.js) | 736 | PDF-UTILS-001, PDF-MERGE-001, PDF-SPLIT-001, PDF-REORDER-001, PDF-ROTATE-001, PDF-REMOVE-001, PDF-EXTRACT-001, PDF-COMPRESS-001, PDF-RESIZE-001, PDF-WATERMARK-001, PDF-FLATTEN-001, PDF-FORMS-001, PDF-WORKFLOW-001, SHARED-PREVIEW-001, SHARED-EXPORT-001, SHARED-DOWNLOAD-001 |
| [`pdf-word-editor.js`](../../pdf-word-editor.js) | 486 | PDF-EDIT-001, PDF-FORMS-001, SIZE-CONTROLS-001, SHARED-PREVIEW-001, SHARED-DOWNLOAD-001 |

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
| count | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L145) | 145–145 | PDF-DIRECT-EDIT-001 | Internal |
| detectPdfFontFormat | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L275) | 275–284 | PDF-FORMS-001, PDF-DIRECT-EDIT-001 | Internal<br>`detectPdfFontFormat(bytes)` |
| setPdfPreviewStatus | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L286) | 286–290 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`setPdfPreviewStatus(message, state)` |
| setPdfReflowStatus | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L292) | 292–296 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`setPdfReflowStatus(message, state)` |
| selectPdfEditorMode | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L298) | 298–345 | PDF-DIRECT-EDIT-001 | Internal<br>`selectPdfEditorMode(mode)` |
| extractPdfPageReflowText | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L347) | 347–388 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`extractPdfPageReflowText(content)` |
| finishLine | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L354) | 354–367 | PDF-DIRECT-EDIT-001 | Internal<br>`finishLine(baseline, fontSize)` |
| loadPdfForPreviewEditing | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L390) | 390–485 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`loadPdfForPreviewEditing(file)` |
| pageCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L458) | 458–458 | PDF-DIRECT-EDIT-001 | Internal |
| setStructuredPdfStatus | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L487) | 487–491 | PDF-DIRECT-EDIT-001 | Internal<br>`setStructuredPdfStatus(message, state)` |
| clearStructuredPdfDownloads | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L493) | 493–518 | SHARED-DOWNLOAD-001, PDF-DIRECT-EDIT-001 | Internal<br>`clearStructuredPdfDownloads()` |
| markStructuredPdfSettingsChanged | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L520) | 520–524 | PDF-DIRECT-EDIT-001 | Internal<br>`markStructuredPdfSettingsChanged()` |
| initializeStructuredPdfDocument | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L526) | 526–575 | PDF-DIRECT-EDIT-001 | Internal<br>`initializeStructuredPdfDocument(session, pdfjs)` |
| loadStructuredPdfFonts | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L577) | 577–602 | PDF-DIRECT-EDIT-001 | Internal<br>`loadStructuredPdfFonts(model, session)` |
| visit | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L583) | 583–599 | PDF-DIRECT-EDIT-001 | Internal<br>`visit(node)` |
| renderStructuredPdfThumbnails | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L604) | 604–651 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderStructuredPdfThumbnails(pdf, pages, isCurrent)` |
| count | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L606) | 606–606 | PDF-DIRECT-EDIT-001 | Internal |
| selectStructuredPdfMode | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L653) | 653–684 | PDF-DIRECT-EDIT-001 | Internal<br>`selectStructuredPdfMode(mode)` |
| renderStructuredPdfPages | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L686) | 686–712 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderStructuredPdfPages(pdf, host, isCurrent)` |
| currentStructuredExportSettings | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L714) | 714–731 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`currentStructuredExportSettings({ includeTarget = true } = {})` |
| getStructuredPdfFontResources | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L733) | 733–780 | PDF-DIRECT-EDIT-001 | Internal<br>`getStructuredPdfFontResources(session, model)` |
| registeredPdfFonts | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L750) | 750–750 | PDF-DIRECT-EDIT-001 | Internal |
| visit | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L752) | 752–774 | PDF-DIRECT-EDIT-001 | Internal<br>`visit(node)` |
| exportStructuredPdf | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L782) | 782–853 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`exportStructuredPdf()` |
| settings | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L796) | 796–799 | PDF-DIRECT-EDIT-001 | Internal |
| pageCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L844) | 844–844 | PDF-DIRECT-EDIT-001 | Internal |
| hasDirectPdfEdits | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L855) | 855–859 | PDF-DIRECT-EDIT-001 | Internal<br>`hasDirectPdfEdits(session = pdfPreviewSession)` |
| hasStructuredPdfEdits | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L861) | 861–864 | PDF-DIRECT-EDIT-001 | Internal<br>`hasStructuredPdfEdits()` |
| saveStructuredPdf | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L866) | 866–893 | PDF-DIRECT-EDIT-001 | Internal<br>`saveStructuredPdf()` |
| exportStructuredDocx | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L895) | 895–933 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`exportStructuredDocx()` |
| applyDirectPdfReplacementsToDocument | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L935) | 935–962 | PDF-DIRECT-EDIT-001 | Internal<br>`applyDirectPdfReplacementsToDocument(content, session)` |
| visit | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L940) | 940–951 | PDF-DIRECT-EDIT-001 | Internal<br>`visit(node)` |
| downloadStructuredArtifact | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L964) | 964–980 | SHARED-DOWNLOAD-001, PDF-DIRECT-EDIT-001 | Internal<br>`downloadStructuredArtifact(format)` |
| runStructuredPdfOcr | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L982) | 982–1031 | PDF-DIRECT-EDIT-001 | Internal<br>`runStructuredPdfOcr()` |
| renderPdfEditPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1033) | 1033–1114 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfEditPage(session, pageNumber)` |
| preview | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1037) | 1037–1037 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal |
| isCurrent | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1039) | 1039–1039 | PDF-DIRECT-EDIT-001 | Internal<br>`isCurrent()` |
| selectableCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1095) | 1095–1095 | PDF-DIRECT-EDIT-001 | Internal |
| renderBlankPdfEditPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1116) | 1116–1150 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderBlankPdfEditPage(session, preview, pageSpec)` |
| renderPdfPreviewTextTargets | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1152) | 1152–1267 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPreviewTextTargets(session, preview, textContent)` |
| textItem | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1199) | 1199–1238 | PDF-DIRECT-EDIT-001 | Internal |
| selectTarget | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1260) | 1260–1260 | PDF-DIRECT-EDIT-001 | Internal<br>`selectTarget(focusReplacement = true)` |
| selectPdfPreviewTextAtPoint | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1269) | 1269–1284 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`selectPdfPreviewTextAtPoint(session, preview, event)` |
| getPdfPreviewSourceFont | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1286) | 1286–1290 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`getPdfPreviewSourceFont(session, fontId)` |
| loadPdfPreviewSourceFont | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1292) | 1292–1364 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`loadPdfPreviewSourceFont(session, fontId)` |
| bytes | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1296) | 1296–1296 | PDF-DIRECT-EDIT-001 | Internal |
| metadata | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1315) | 1315–1339 | PDF-DIRECT-EDIT-001 | Internal |
| getPdfPreviewFontBytes | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1366) | 1366–1373 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`getPdfPreviewFontBytes(data)` |
| releasePdfSourceFontFaces | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1375) | 1375–1379 | PDF-DIRECT-EDIT-001 | Internal<br>`releasePdfSourceFontFaces(session)` |
| getPdfPreviewFontFamily | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1381) | 1381–1386 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`getPdfPreviewFontFamily(fontName, fallback)` |
| selectPdfPreviewText | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1388) | 1388–1435 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`selectPdfPreviewText(item, { focusReplacement = true } = {})` |
| applyPdfPreviewReplacement | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1437) | 1437–1561 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`applyPdfPreviewReplacement()` |
| clearPdfPreviewSelection | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1563) | 1563–1574 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`clearPdfPreviewSelection()` |
| resetPdfPreviewFontProperties | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1576) | 1576–1582 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`resetPdfPreviewFontProperties()` |
| renderPdfPreviewReplacement | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1584) | 1584–1619 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPreviewReplacement(preview, replacement)` |
| selectSource | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1610) | 1610–1610 | PDF-DIRECT-EDIT-001 | Internal<br>`selectSource()` |
| fitPdfPreviewReplacement | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1621) | 1621–1642 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`fitPdfPreviewReplacement(replacement)` |
| renderPdfPreviewFormFields | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1644) | 1644–1682 | SHARED-PREVIEW-001, PDF-FORMS-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPreviewFormFields(session, preview, fields)` |
| addPdfPreviewAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1684) | 1684–1730 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`addPdfPreviewAnnotation()` |
| samePageCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1688) | 1688–1688 | PDF-DIRECT-EDIT-001 | Internal |
| annotation | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1699) | 1699–1722 | PDF-DIRECT-EDIT-001 | Internal |
| renderPdfPreviewAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1732) | 1732–1802 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPreviewAnnotation(session, preview, annotation)` |
| directions | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1789) | 1789–1789 | PDF-DIRECT-EDIT-001 | Internal |
| movePdfPreviewAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1804) | 1804–1814 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`movePdfPreviewAnnotation(box, annotation, x, y)` |
| startPdfAnnotationDrag | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1816) | 1816–1844 | PDF-DIRECT-EDIT-001 | Internal<br>`startPdfAnnotationDrag(event, annotation, box, overlay)` |
| move | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1823) | 1823–1828 | PDF-DIRECT-EDIT-001 | Internal<br>`move(moveEvent)` |
| trackMove | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1831) | 1831–1834 | PDF-DIRECT-EDIT-001 | Internal<br>`trackMove(moveEvent)` |
| finish | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1835) | 1835–1840 | PDF-DIRECT-EDIT-001 | Internal<br>`finish()` |
| updatePdfPreviewEditControls | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1846) | 1846–1863 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`updatePdfPreviewEditControls()` |
| refreshPdfPageControls | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1865) | 1865–1878 | PDF-DIRECT-EDIT-001 | Internal<br>`refreshPdfPageControls(session, selectedPageNumber)` |
| updatePdfPageManagerControls | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1880) | 1880–1890 | PDF-DIRECT-EDIT-001 | Internal<br>`updatePdfPageManagerControls(session)` |
| pageCount | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1883) | 1883–1883 | PDF-DIRECT-EDIT-001 | Internal |
| isPdfPageOrderChanged | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1892) | 1892–1897 | PDF-DIRECT-EDIT-001 | Internal<br>`isPdfPageOrderChanged(session)` |
| insertBlankPdfPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1899) | 1899–1924 | PDF-DIRECT-EDIT-001 | Internal<br>`insertBlankPdfPage()` |
| page | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1911) | 1911–1915 | PDF-DIRECT-EDIT-001 | Internal |
| movePdfPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1926) | 1926–1939 | PDF-DIRECT-EDIT-001 | Internal<br>`movePdfPage(direction)` |
| deletePdfPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1941) | 1941–1956 | PDF-DIRECT-EDIT-001 | Internal<br>`deletePdfPage()` |
| renderPdfPageOrderThumbnails | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1958) | 1958–2014 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfPageOrderThumbnails(session)` |
| isCurrent | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1961) | 1961–1961 | PDF-DIRECT-EDIT-001 | Internal<br>`isCurrent()` |
| count | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L1963) | 1963–1963 | PDF-DIRECT-EDIT-001 | Internal |
| recordPdfPreviewHistory | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2016) | 2016–2040 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`recordPdfPreviewHistory(session, baseline = false)` |
| snapshot | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2023) | 2023–2029 | PDF-DIRECT-EDIT-001 | Internal |
| clearPdfPreviewDownload | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2042) | 2042–2050 | SHARED-DOWNLOAD-001, SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`clearPdfPreviewDownload(session)` |
| clearPdfReflowArtifact | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2052) | 2052–2069 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`clearPdfReflowArtifact(session)` |
| exportPdfReflowCopy | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2071) | 2071–2186 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`exportPdfReflowCopy()` |
| paperDimensions | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2087) | 2087–2093 | PDF-DIRECT-EDIT-001 | Internal |
| fontBytes | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2107) | 2107–2107 | PDF-DIRECT-EDIT-001 | Internal |
| addPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2119) | 2119–2123 | PDF-DIRECT-EDIT-001 | Internal<br>`addPage()` |
| ensureSpace | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2124) | 2124–2126 | PDF-DIRECT-EDIT-001 | Internal<br>`ensureSpace()` |
| drawLine | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2127) | 2127–2146 | PDF-DIRECT-EDIT-001 | Internal<br>`drawLine(line)` |
| bytes | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2153) | 2153–2153 | PDF-DIRECT-EDIT-001 | Internal |
| wrapPdfReflowLine | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2188) | 2188–2213 | SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`wrapPdfReflowLine(line, font, fontSize, maxWidth)` |
| renderPdfReflowPreview | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2215) | 2215–2263 | SHARED-PREVIEW-001, SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPdfReflowPreview(bytes, session)` |
| renderPage | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2240) | 2240–2253 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`renderPage(pageNumber)` |
| restorePdfPreviewHistory | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2265) | 2265–2297 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`restorePdfPreviewHistory(direction)` |
| applyPdfPageOrder | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2299) | 2299–2317 | PDF-DIRECT-EDIT-001 | Internal<br>`applyPdfPageOrder(output, session)` |
| exportEditedPdfPreview | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2319) | 2319–2415 | SHARED-PREVIEW-001, SHARED-EXPORT-001, PDF-DIRECT-EDIT-001 | Internal<br>`exportEditedPdfPreview()` |
| pdfFontCoversText | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2417) | 2417–2420 | PDF-DIRECT-EDIT-001 | Internal<br>`pdfFontCoversText(font, text)` |
| getPdfOriginalStandardFont | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2422) | 2422–2443 | PDF-DIRECT-EDIT-001 | Internal<br>`getPdfOriginalStandardFont(standardFonts, replacement)` |
| standardFontNames | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2425) | 2425–2440 | PDF-DIRECT-EDIT-001 | Internal |
| drawPdfPreviewReplacement | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2445) | 2445–2498 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`drawPdfPreviewReplacement(replacement, page, font, rgb)` |
| pdfFontSize | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2500) | 2500–2502 | PDF-DIRECT-EDIT-001 | Internal<br>`pdfFontSize(replacement)` |
| drawPdfPreviewAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2504) | 2504–2560 | SHARED-PREVIEW-001, PDF-DIRECT-EDIT-001 | Internal<br>`drawPdfPreviewAnnotation(annotation, page, font, degrees, rgb)` |
| options | Constant/configuration | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2522) | 2522–2522 | PDF-DIRECT-EDIT-001 | Internal |
| wrapPdfAnnotation | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2562) | 2562–2587 | PDF-DIRECT-EDIT-001 | Internal<br>`wrapPdfAnnotation(text, font, size, maxWidth, characterSpacing = 0)` |
| measure | Function | [`pdf-preview-editor.js`](../../pdf-preview-editor.js#L2564) | 2564–2565 | PDF-DIRECT-EDIT-001 | Internal<br>`measure(value)` |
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

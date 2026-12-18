# KAI Studio — browser-documents source index

<!-- SYMBOL-GROUP:browser-documents:START -->
## browser-documents — generated source mapping

- Last indexed: 2026-12-18
- Indexed Git Commit: `667aeff9e6fd24c4572667c97a8e73d9a308711d`
- Index Schema Version: 1
- Source Index Status: 755ed651f01e40be6a0510b040fade239a1e7a329c221e1bbd7ba4dde49267a1
- Files: 7; symbols: 213; imports: 0; HTTP routes: 0

### Source-file lookup

| File | Lines | Feature IDs |
|---|---:|---|
| [`app.js`](../../app.js) | 3824 | IMG-DOC-001, IMG-DOC-OCR-001, WORD-PDF-001, PDF-WORD-001, WORD-EDIT-001, APP-CORE-001, OCR-001, SHARED-PREVIEW-001, SHARED-EXPORT-001, SHARED-DOWNLOAD-001 |
| [`document-crop-core.mjs`](../../document-crop-core.mjs) | 335 | IMG-DOC-001 |
| [`document-size-controls.js`](../../document-size-controls.js) | 94 | IMG-DOC-001, SIZE-CONTROLS-001 |
| [`document-size-core.mjs`](../../document-size-core.mjs) | 161 | PDF-RESIZE-001, SIZE-CONTROLS-001 |
| [`image-ocr-word-core.mjs`](../../image-ocr-word-core.mjs) | 62 | IMG-DOC-001, IMG-DOC-OCR-001 |
| [`text-converter.js`](../../text-converter.js) | 401 | WORD-PDF-001, WORD-EDIT-001 |
| [`text-to-word.js`](../../text-to-word.js) | 107 | TEXT-TOOLS-001 |

### Function and symbol lookup

Source locations are 1-based inclusive. The Python and Java parser limitations are stated in the primary index. Import sites are static syntax only; runtime dispatch and dynamic browser wiring are not a complete call graph.

| Symbol | Type | File | Lines | Feature IDs | Visibility / signature |
|---|---|---|---|---|---|
| emptyState | Constant/configuration | [`app.js`](../../app.js#L15) | 15–15 | APP-CORE-001 | Internal |
| imageCount | Constant/configuration | [`app.js`](../../app.js#L17) | 17–17 | IMG-DOC-001 | Internal |
| documentLibraries | Constant/configuration | [`app.js`](../../app.js#L73) | 73–78 | APP-CORE-001 | Internal |
| addSelectedImages | Function | [`app.js`](../../app.js#L181) | 181–214 | IMG-DOC-001 | Internal<br>`addSelectedImages(input)` |
| unsupportedCount | Constant/configuration | [`app.js`](../../app.js#L187) | 187–187 | APP-CORE-001 | Internal |
| createImageEntry | Function | [`app.js`](../../app.js#L216) | 216–236 | IMG-DOC-001 | Internal<br>`createImageEntry(file)` |
| interpolatePaperPoint | Function | [`app.js`](../../app.js#L238) | 238–246 | APP-CORE-001 | Internal<br>`interpolatePaperPoint(corners, u, v)` |
| drawPaperTriangle | Function | [`app.js`](../../app.js#L248) | 248–280 | APP-CORE-001 | Internal<br>`drawPaperTriangle(context, image, source, destination)` |
| affine | Function | [`app.js`](../../app.js#L256) | 256–262 | APP-CORE-001 | Internal<br>`affine(a, b, c)` |
| rectifyPaperToCanvas | Function | [`app.js`](../../app.js#L282) | 282–299 | APP-CORE-001 | Internal<br>`rectifyPaperToCanvas(image, crop, maxDimension = 0)` |
| drawRectifiedPaper | Function | [`app.js`](../../app.js#L301) | 301–325 | APP-CORE-001 | Internal<br>`drawRectifiedPaper(context, image, crop, width, height)` |
| analyzeImageCrop | Function | [`app.js`](../../app.js#L327) | 327–366 | IMG-DOC-001 | Internal<br>`analyzeImageCrop(entry)` |
| createCropPreview | Function | [`app.js`](../../app.js#L368) | 368–376 | IMG-DOC-001, SHARED-PREVIEW-001 | Internal<br>`createCropPreview(image, crop)` |
| clonePaperCrop | Function | [`app.js`](../../app.js#L378) | 378–383 | IMG-DOC-001 | Internal<br>`clonePaperCrop(crop)` |
| paperCropDimensions | Function | [`app.js`](../../app.js#L385) | 385–392 | IMG-DOC-001 | Internal<br>`paperCropDimensions(corners)` |
| edgeLength | Function | [`app.js`](../../app.js#L387) | 387–387 | APP-CORE-001 | Internal<br>`edgeLength(first, second)` |
| fullImageCrop | Function | [`app.js`](../../app.js#L394) | 394–402 | IMG-DOC-001 | Internal<br>`fullImageCrop(entry)` |
| isValidEntryCrop | Function | [`app.js`](../../app.js#L404) | 404–407 | IMG-DOC-001 | Internal<br>`isValidEntryCrop(entry)` |
| renderCropEdgeOverlay | Function | [`app.js`](../../app.js#L409) | 409–456 | IMG-DOC-001 | Internal<br>`renderCropEdgeOverlay(entry, focusCorner = null)` |
| updateCropCorner | Function | [`app.js`](../../app.js#L458) | 458–475 | IMG-DOC-001 | Internal<br>`updateCropCorner(entry, index, point, focusCorner = null)` |
| pointFromCropPointer | Function | [`app.js`](../../app.js#L477) | 477–485 | IMG-DOC-001 | Internal<br>`pointFromCropPointer(event)` |
| refreshCropPreview | Function | [`app.js`](../../app.js#L487) | 487–515 | IMG-DOC-001, SHARED-PREVIEW-001 | Internal<br>`refreshCropPreview(entry)` |
| previousUrl | Constant/configuration | [`app.js`](../../app.js#L499) | 499–499 | APP-CORE-001 | Internal |
| showNextCropReview | Function | [`app.js`](../../app.js#L517) | 517–530 | IMG-DOC-001, SHARED-PREVIEW-001 | Internal<br>`showNextCropReview()` |
| finishCropReview | Function | [`app.js`](../../app.js#L532) | 532–542 | IMG-DOC-001, SHARED-PREVIEW-001 | Internal<br>`finishCropReview(accepted)` |
| reviewImageCrop | Function | [`app.js`](../../app.js#L544) | 544–561 | IMG-DOC-001 | Internal<br>`reviewImageCrop(entry)` |
| loadDocumentLibrary | Function | [`app.js`](../../app.js#L793) | 793–812 | APP-CORE-001 | Internal<br>`loadDocumentLibrary(globalName)` |
| fail | Function | [`app.js`](../../app.js#L800) | 800–800 | APP-CORE-001 | Internal<br>`fail()` |
| addSignaturePad | Function | [`app.js`](../../app.js#L814) | 814–921 | APP-CORE-001 | Internal<br>`addSignaturePad(editor)` |
| pointFromEvent | Function | [`app.js`](../../app.js#L855) | 855–862 | APP-CORE-001 | Internal<br>`pointFromEvent(event)` |
| finishStroke | Function | [`app.js`](../../app.js#L887) | 887–890 | APP-CORE-001 | Internal<br>`finishStroke()` |
| selectSignature | Function | [`app.js`](../../app.js#L923) | 923–982 | APP-CORE-001 | Internal<br>`selectSignature(editor, signature)` |
| updateSignatureSize | Function | [`app.js`](../../app.js#L984) | 984–996 | APP-CORE-001 | Internal<br>`updateSignatureSize(controls, signature, dimension, rawValue)` |
| resetSignatureOptions | Function | [`app.js`](../../app.js#L998) | 998–1001 | APP-CORE-001 | Internal<br>`resetSignatureOptions(editor)` |
| setSignaturePosition | Function | [`app.js`](../../app.js#L1003) | 1003–1011 | APP-CORE-001 | Internal<br>`setSignaturePosition(signature, x, y)` |
| enableSignatureMovement | Function | [`app.js`](../../app.js#L1013) | 1013–1066 | APP-CORE-001 | Internal<br>`enableSignatureMovement(signature)` |
| finishMoving | Function | [`app.js`](../../app.js#L1043) | 1043–1047 | APP-CORE-001 | Internal<br>`finishMoving(event)` |
| openImagePicker | Function | [`app.js`](../../app.js#L1068) | 1068–1070 | IMG-DOC-001 | Internal<br>`openImagePicker()` |
| openCamera | Function | [`app.js`](../../app.js#L1072) | 1072–1115 | IMG-DOC-001 | Internal<br>`openCamera()` |
| captureCameraImage | Function | [`app.js`](../../app.js#L1117) | 1117–1156 | IMG-DOC-001 | Internal<br>`captureCameraImage()` |
| stopCameraStream | Function | [`app.js`](../../app.js#L1158) | 1158–1163 | IMG-DOC-001 | Internal<br>`stopCameraStream()` |
| closeCamera | Function | [`app.js`](../../app.js#L1165) | 1165–1171 | IMG-DOC-001 | Internal<br>`closeCamera()` |
| renderImages | Function | [`app.js`](../../app.js#L1173) | 1173–1301 | IMG-DOC-001 | Internal<br>`renderImages()` |
| resetImageArtifactPreview | Function | [`app.js`](../../app.js#L1303) | 1303–1310 | IMG-DOC-001, SHARED-PREVIEW-001 | Internal<br>`resetImageArtifactPreview()` |
| clearImageOcrPreview | Function | [`app.js`](../../app.js#L1312) | 1312–1319 | IMG-DOC-001, IMG-DOC-OCR-001, OCR-001, SHARED-PREVIEW-001 | Internal<br>`clearImageOcrPreview()` |
| clearImageDocumentPreviews | Function | [`app.js`](../../app.js#L1321) | 1321–1324 | IMG-DOC-001, SHARED-PREVIEW-001 | Internal<br>`clearImageDocumentPreviews()` |
| showImageArtifactPreview | Function | [`app.js`](../../app.js#L1326) | 1326–1376 | IMG-DOC-001, SHARED-PREVIEW-001 | Internal<br>`showImageArtifactPreview(blob, filename)` |
| createPdf | Function | [`app.js`](../../app.js#L1378) | 1378–1431 | IMG-DOC-001 | Internal<br>`createPdf()` |
| targetBytes | Constant/configuration | [`app.js`](../../app.js#L1392) | 1392–1392 | APP-CORE-001 | Internal |
| createWordFromImages | Function | [`app.js`](../../app.js#L1433) | 1433–1525 | IMG-DOC-001 | Internal<br>`createWordFromImages()` |
| createOcrWordFromImages | Function | [`app.js`](../../app.js#L1527) | 1527–1616 | IMG-DOC-001, IMG-DOC-OCR-001, OCR-001 | Internal<br>`createOcrWordFromImages()` |
| reportProgress | Function | [`app.js`](../../app.js#L1554) | 1554–1559 | APP-CORE-001 | Internal<br>`reportProgress(progress)` |
| layoutLines | Function | [`app.js`](../../app.js#L1563) | 1563–1568 | APP-CORE-001 | Internal<br>`layoutLines()` |
| renderImageOcrPreview | Function | [`app.js`](../../app.js#L1618) | 1618–1664 | IMG-DOC-001, IMG-DOC-OCR-001, OCR-001, SHARED-PREVIEW-001 | Internal<br>`renderImageOcrPreview(pages)` |
| syncImageOcrModel | Function | [`app.js`](../../app.js#L1666) | 1666–1675 | IMG-DOC-001, IMG-DOC-OCR-001, OCR-001 | Internal<br>`syncImageOcrModel()` |
| invalidateOcrWordPreview | Function | [`app.js`](../../app.js#L1677) | 1677–1685 | IMG-DOC-OCR-001, OCR-001, SHARED-PREVIEW-001 | Internal<br>`invalidateOcrWordPreview()` |
| createOcrModelEditor | Function | [`app.js`](../../app.js#L1687) | 1687–1699 | IMG-DOC-OCR-001, OCR-001 | Internal<br>`createOcrModelEditor()` |
| sanitizeOcrExportEditor | Function | [`app.js`](../../app.js#L1701) | 1701–1728 | IMG-DOC-OCR-001, OCR-001, SHARED-EXPORT-001 | Internal<br>`sanitizeOcrExportEditor(editor)` |
| markdownInline | Function | [`app.js`](../../app.js#L1730) | 1730–1743 | APP-CORE-001 | Internal<br>`markdownInline(node)` |
| serializeOcrMarkdown | Function | [`app.js`](../../app.js#L1745) | 1745–1771 | IMG-DOC-OCR-001, OCR-001 | Internal<br>`serializeOcrMarkdown(editor)` |
| generateOcrOutputPreview | Function | [`app.js`](../../app.js#L1773) | 1773–1854 | IMG-DOC-OCR-001, OCR-001, SHARED-PREVIEW-001 | Internal<br>`generateOcrOutputPreview()` |
| applyDocxParagraphIndentation | Function | [`app.js`](../../app.js#L1856) | 1856–1876 | APP-CORE-001 | Internal<br>`applyDocxParagraphIndentation(previewNodes, documentXml)` |
| createImageOcrCanvas | Function | [`app.js`](../../app.js#L1878) | 1878–1891 | IMG-DOC-001, IMG-DOC-OCR-001, OCR-001 | Internal<br>`createImageOcrCanvas(image, maxDimension)` |
| getRecognizedImageLines | Function | [`app.js`](../../app.js#L1893) | 1893–1898 | IMG-DOC-001, IMG-DOC-OCR-001, OCR-001 | Internal<br>`getRecognizedImageLines(result)` |
| createEnhancedImageOcrCanvas | Function | [`app.js`](../../app.js#L1900) | 1900–1982 | IMG-DOC-001, IMG-DOC-OCR-001, OCR-001 | Internal<br>`createEnhancedImageOcrCanvas(image, maxDimension)` |
| pixelCount | Constant/configuration | [`app.js`](../../app.js#L1918) | 1918–1918 | APP-CORE-001 | Internal |
| scaleOcrCanvas | Function | [`app.js`](../../app.js#L1984) | 1984–1998 | IMG-DOC-OCR-001, OCR-001 | Internal<br>`scaleOcrCanvas(source, maxDimension)` |
| imageToPdfPage | Function | [`app.js`](../../app.js#L2000) | 2000–2055 | IMG-DOC-001 | Internal<br>`imageToPdfPage(file, shouldAutoCrop, shouldOptimizeSize, useFastCompression = true, preview, selectedCrop, decodedImage)` |
| readPdfCompatiblePng | Function | [`app.js`](../../app.js#L2057) | 2057–2094 | APP-CORE-001 | Internal<br>`readPdfCompatiblePng(file, width, height)` |
| bytes | Constant/configuration | [`app.js`](../../app.js#L2067) | 2067–2067 | APP-CORE-001 | Internal |
| encodeCanvasRgb | Function | [`app.js`](../../app.js#L2096) | 2096–2129 | APP-CORE-001 | Internal<br>`encodeCanvasRgb(context, width, height, shouldCompress)` |
| rowCount | Constant/configuration | [`app.js`](../../app.js#L2107) | 2107–2107 | APP-CORE-001 | Internal |
| hasNormalJpegOrientation | Function | [`app.js`](../../app.js#L2131) | 2131–2164 | APP-CORE-001 | Internal<br>`hasNormalJpegOrientation(bytes)` |
| stripJpegMetadata | Function | [`app.js`](../../app.js#L2166) | 2166–2205 | APP-CORE-001 | Internal<br>`stripJpegMetadata(bytes)` |
| detectPaperCrop | Function | [`app.js`](../../app.js#L2207) | 2207–2265 | IMG-DOC-001 | Internal<br>`detectPaperCrop(image)` |
| loadImage | Function | [`app.js`](../../app.js#L2267) | 2267–2284 | IMG-DOC-001 | Internal<br>`loadImage(file)` |
| url | Constant/configuration | [`app.js`](../../app.js#L2272) | 2272–2272 | APP-CORE-001 | Internal |
| loadTiffImage | Function | [`app.js`](../../app.js#L2286) | 2286–2311 | IMG-DOC-001 | Internal<br>`loadTiffImage(file)` |
| bytes | Constant/configuration | [`app.js`](../../app.js#L2288) | 2288–2288 | APP-CORE-001 | Internal |
| canvasToBlob | Function | [`app.js`](../../app.js#L2313) | 2313–2320 | APP-CORE-001 | Internal<br>`canvasToBlob(canvas, type, quality)` |
| buildPdf | Function | [`app.js`](../../app.js#L2322) | 2322–2386 | SHARED-EXPORT-001 | Internal<br>`buildPdf(pages, paperSize)` |
| paperDimensions | Constant/configuration | [`app.js`](../../app.js#L2327) | 2327–2333 | APP-CORE-001 | Internal |
| append | Function | [`app.js`](../../app.js#L2336) | 2336–2339 | APP-CORE-001 | Internal<br>`append(chunk)` |
| appendText | Function | [`app.js`](../../app.js#L2340) | 2340–2340 | APP-CORE-001 | Internal<br>`appendText(text)` |
| addObject | Function | [`app.js`](../../app.js#L2341) | 2341–2346 | APP-CORE-001 | Internal<br>`addObject(id, body)` |
| contentBytes | Constant/configuration | [`app.js`](../../app.js#L2370) | 2370–2370 | APP-CORE-001 | Internal |
| convertWordToPdf | Function | [`app.js`](../../app.js#L2388) | 2388–2446 | WORD-PDF-001 | Internal<br>`convertWordToPdf()` |
| sanitizeWordPreview | Function | [`app.js`](../../app.js#L2448) | 2448–2493 | WORD-PDF-001, SHARED-PREVIEW-001 | Internal<br>`sanitizeWordPreview(html)` |
| copySafeNode | Function | [`app.js`](../../app.js#L2457) | 2457–2488 | APP-CORE-001 | Internal<br>`copySafeNode(node)` |
| applyWordParagraphLayout | Function | [`app.js`](../../app.js#L2495) | 2495–2546 | APP-CORE-001 | Internal<br>`applyWordParagraphLayout(file, editor)` |
| clearWordFontFaces | Function | [`app.js`](../../app.js#L2548) | 2548–2554 | APP-CORE-001 | Internal<br>`clearWordFontFaces(editor)` |
| state | Constant/configuration | [`app.js`](../../app.js#L2549) | 2549–2549 | APP-CORE-001 | Internal |
| applyWordFontInformation | Function | [`app.js`](../../app.js#L2556) | 2556–2604 | WORD-PDF-001 | Internal<br>`applyWordFontInformation(file, editor)` |
| setWordPreviewFont | Function | [`app.js`](../../app.js#L2606) | 2606–2611 | SHARED-PREVIEW-001 | Internal<br>`setWordPreviewFont(element, family, aliases)` |
| getWordFontFromProperties | Function | [`app.js`](../../app.js#L2613) | 2613–2618 | APP-CORE-001 | Internal<br>`getWordFontFromProperties(properties, wordNamespace)` |
| getWordStyleFont | Function | [`app.js`](../../app.js#L2620) | 2620–2633 | APP-CORE-001 | Internal<br>`getWordStyleFont(styleId, styles, wordNamespace, seen = new Set())` |
| getWordParagraphFont | Function | [`app.js`](../../app.js#L2635) | 2635–2643 | APP-CORE-001 | Internal<br>`getWordParagraphFont(paragraph, wordNamespace, styles, defaultFont)` |
| getWordRunFont | Function | [`app.js`](../../app.js#L2645) | 2645–2652 | APP-CORE-001 | Internal<br>`getWordRunFont(run, wordNamespace, inheritedFont, styles)` |
| buildNormalizedTextMap | Function | [`app.js`](../../app.js#L2654) | 2654–2682 | APP-CORE-001 | Internal<br>`buildNormalizedTextMap(element)` |
| applyWordRunFonts | Function | [`app.js`](../../app.js#L2684) | 2684–2725 | APP-CORE-001 | Internal<br>`applyWordRunFonts(paragraph, block, wordNamespace, inheritedFont, styles, aliases)` |
| wordRelationshipTarget | Function | [`app.js`](../../app.js#L2727) | 2727–2735 | APP-CORE-001 | Internal<br>`wordRelationshipTarget(path)` |
| deobfuscateWordFont | Function | [`app.js`](../../app.js#L2737) | 2737–2750 | APP-CORE-001 | Internal<br>`deobfuscateWordFont(bytes, keyValue)` |
| bytesToBase64 | Function | [`app.js`](../../app.js#L2752) | 2752–2758 | APP-CORE-001 | Internal<br>`bytesToBase64(bytes)` |
| loadEmbeddedWordFonts | Function | [`app.js`](../../app.js#L2760) | 2760–2813 | APP-CORE-001 | Internal<br>`loadEmbeddedWordFonts(zip, parser, relationshipNamespace, packageRelationshipNamespace, wordNamespace, editor)` |
| bytes | Constant/configuration | [`app.js`](../../app.js#L2795) | 2795–2796 | APP-CORE-001 | Internal |
| url | Constant/configuration | [`app.js`](../../app.js#L2798) | 2798–2798 | APP-CORE-001 | Internal |
| preserveEmbeddedWordFonts | Function | [`app.js`](../../app.js#L2815) | 2815–2866 | APP-CORE-001 | Internal<br>`preserveEmbeddedWordFonts(outputBlob, sourceFile)` |
| getWordParagraphStyle | Function | [`app.js`](../../app.js#L2868) | 2868–2886 | APP-CORE-001 | Internal<br>`getWordParagraphStyle(paragraph, wordNamespace, styles, seen)` |
| getWordStyleProperties | Function | [`app.js`](../../app.js#L2888) | 2888–2898 | APP-CORE-001 | Internal<br>`getWordStyleProperties(style, wordNamespace, styles, seen)` |
| getWordParagraphProperties | Function | [`app.js`](../../app.js#L2900) | 2900–2935 | APP-CORE-001 | Internal<br>`getWordParagraphProperties(element, wordNamespace)` |
| readNumber | Function | [`app.js`](../../app.js#L2907) | 2907–2913 | APP-CORE-001 | Internal<br>`readNumber(node, ...names)` |
| properties | Constant/configuration | [`app.js`](../../app.js#L2914) | 2914–2914 | APP-CORE-001 | Internal |
| mergeWordParagraphProperties | Function | [`app.js`](../../app.js#L2937) | 2937–2939 | APP-CORE-001 | Internal<br>`mergeWordParagraphProperties(base, override)` |
| applyWordParagraphProperties | Function | [`app.js`](../../app.js#L2941) | 2941–2946 | APP-CORE-001 | Internal<br>`applyWordParagraphProperties(element, properties)` |
| applyWordTableLayout | Function | [`app.js`](../../app.js#L2948) | 2948–2978 | WORD-PDF-001 | Internal<br>`applyWordTableLayout(wordDocument, editor, wordNamespace)` |
| normalizeWordText | Function | [`app.js`](../../app.js#L2980) | 2980–2982 | APP-CORE-001 | Internal<br>`normalizeWordText(value)` |
| cleanupPrintDocument | Function | [`app.js`](../../app.js#L2984) | 2984–2990 | APP-CORE-001 | Internal<br>`cleanupPrintDocument()` |
| removeTrailingEmptyBlocks | Function | [`app.js`](../../app.js#L2992) | 2992–2999 | APP-CORE-001 | Internal<br>`removeTrailingEmptyBlocks(container)` |
| createDocxDocument | Function | [`app.js`](../../app.js#L3001) | 3001–3017 | IMG-DOC-001, SHARED-EXPORT-001 | Internal<br>`createDocxDocument(sections)` |
| convertWordToWord | Function | [`app.js`](../../app.js#L3019) | 3019–3081 | WORD-EDIT-001 | Internal<br>`convertWordToWord()` |
| rememberWordSelection | Function | [`app.js`](../../app.js#L3083) | 3083–3087 | APP-CORE-001 | Internal<br>`rememberWordSelection()` |
| restoreWordSelection | Function | [`app.js`](../../app.js#L3089) | 3089–3095 | APP-CORE-001 | Internal<br>`restoreWordSelection()` |
| applyWordFormatting | Function | [`app.js`](../../app.js#L3097) | 3097–3109 | WORD-EDIT-001 | Internal<br>`applyWordFormatting(command, value)` |
| applyWordInlineStyle | Function | [`app.js`](../../app.js#L3111) | 3111–3127 | APP-CORE-001 | Internal<br>`applyWordInlineStyle(property, value)` |
| applyManagedFontSettings | Function | [`app.js`](../../app.js#L3129) | 3129–3178 | APP-CORE-001 | Internal<br>`applyManagedFontSettings(root, editor, settings)` |
| styles | Constant/configuration | [`app.js`](../../app.js#L3132) | 3132–3132 | APP-CORE-001 | Internal |
| applyWordFontSize | Function | [`app.js`](../../app.js#L3180) | 3180–3192 | APP-CORE-001 | Internal<br>`applyWordFontSize(value)` |
| replaceWordText | Function | [`app.js`](../../app.js#L3194) | 3194–3217 | WORD-EDIT-001 | Internal<br>`replaceWordText()` |
| convertPdfToWord | Function | [`app.js`](../../app.js#L3219) | 3219–3287 | PDF-WORD-001 | Internal<br>`convertPdfToWord()` |
| preparePdfOcr | Function | [`app.js`](../../app.js#L3289) | 3289–3291 | IMG-DOC-OCR-001, OCR-001, PDF-WORD-001 | Internal<br>`preparePdfOcr()` |
| resetPdfPreview | Function | [`app.js`](../../app.js#L3293) | 3293–3300 | SHARED-PREVIEW-001 | Internal<br>`resetPdfPreview()` |
| loadPdfJs | Function | [`app.js`](../../app.js#L3302) | 3302–3312 | APP-CORE-001 | Internal<br>`loadPdfJs()` |
| buildPdfPreview | Function | [`app.js`](../../app.js#L3314) | 3314–3440 | PDF-WORD-001, SHARED-PREVIEW-001, SHARED-EXPORT-001 | Internal<br>`buildPdfPreview(pdfDocument, mode)` |
| resolvePdfSourceStyles | Function | [`app.js`](../../app.js#L3442) | 3442–3460 | APP-CORE-001 | Internal<br>`resolvePdfSourceStyles(pdfDocument, content)` |
| styles | Constant/configuration | [`app.js`](../../app.js#L3443) | 3443–3443 | APP-CORE-001 | Internal |
| createWordSectionsFromPreview | Function | [`app.js`](../../app.js#L3462) | 3462–3479 | PDF-WORD-001, SHARED-PREVIEW-001 | Internal<br>`createWordSectionsFromPreview(editor, fullPageImages)` |
| createDocxBlocks | Function | [`app.js`](../../app.js#L3481) | 3481–3578 | IMG-DOC-001, SHARED-EXPORT-001 | Internal<br>`createDocxBlocks(container, landscape = container.dataset.landscape === "true", fullPageImages = false)` |
| paragraphOptions | Constant/configuration | [`app.js`](../../app.js#L3537) | 3537–3547 | APP-CORE-001 | Internal |
| indent | Constant/configuration | [`app.js`](../../app.js#L3548) | 3548–3548 | APP-CORE-001 | Internal |
| createDocxTable | Function | [`app.js`](../../app.js#L3580) | 3580–3637 | IMG-DOC-001, SHARED-EXPORT-001 | Internal<br>`createDocxTable(element, landscape)` |
| border | Constant/configuration | [`app.js`](../../app.js#L3620) | 3620–3624 | APP-CORE-001 | Internal |
| createDocxRuns | Function | [`app.js`](../../app.js#L3639) | 3639–3691 | IMG-DOC-001, SHARED-EXPORT-001 | Internal<br>`createDocxRuns(nodes, formatting = {}, landscape = false, fullPageImages = false)` |
| nextFormatting | Constant/configuration | [`app.js`](../../app.js#L3671) | 3671–3687 | APP-CORE-001 | Internal |
| docxFontSize | Function | [`app.js`](../../app.js#L3693) | 3693–3696 | APP-CORE-001 | Internal<br>`docxFontSize(element)` |
| docxFontFamily | Function | [`app.js`](../../app.js#L3698) | 3698–3702 | APP-CORE-001 | Internal<br>`docxFontFamily(element)` |
| docxTextColor | Function | [`app.js`](../../app.js#L3704) | 3704–3712 | APP-CORE-001 | Internal<br>`docxTextColor(element)` |
| docxCharacterSpacing | Function | [`app.js`](../../app.js#L3714) | 3714–3717 | APP-CORE-001 | Internal<br>`docxCharacterSpacing(element)` |
| docxBackgroundColor | Function | [`app.js`](../../app.js#L3719) | 3719–3727 | APP-CORE-001 | Internal<br>`docxBackgroundColor(element)` |
| createDocxImage | Function | [`app.js`](../../app.js#L3729) | 3729–3775 | IMG-DOC-001, SHARED-EXPORT-001 | Internal<br>`createDocxImage(element, landscape, fullPageImages = false)` |
| a4PageProperties | Function | [`app.js`](../../app.js#L3777) | 3777–3786 | APP-CORE-001 | Internal<br>`a4PageProperties(landscape, noMargins = false)` |
| fullPageImagePosition | Function | [`app.js`](../../app.js#L3788) | 3788–3801 | IMG-DOC-001 | Internal<br>`fullPageImagePosition()` |
| downloadBlob | Function | [`app.js`](../../app.js#L3803) | 3803–3817 | SHARED-DOWNLOAD-001 | Internal<br>`downloadBlob(blob, filename)` |
| url | Constant/configuration | [`app.js`](../../app.js#L3804) | 3804–3804 | APP-CORE-001 | Internal |
| formatBytes | Function | [`app.js`](../../app.js#L3819) | 3819–3823 | APP-CORE-001 | Internal<br>`formatBytes(bytes)` |
| closeBinaryMask | Function | [`document-crop-core.mjs`](../../document-crop-core.mjs#L1) | 1–62 | IMG-DOC-001 | Exported<br>`closeBinaryMask(mask, width, height)` |
| createPaperMask | Function | [`document-crop-core.mjs`](../../document-crop-core.mjs#L64) | 64–106 | IMG-DOC-001 | Exported<br>`createPaperMask(pixels, width, height)` |
| histogramMedian | Function | [`document-crop-core.mjs`](../../document-crop-core.mjs#L108) | 108–116 | IMG-DOC-001 | Internal<br>`histogramMedian(histogram, count)` |
| otsuThreshold | Function | [`document-crop-core.mjs`](../../document-crop-core.mjs#L118) | 118–143 | IMG-DOC-001 | Internal<br>`otsuThreshold(histogram, count)` |
| foregroundCount | Constant/configuration | [`document-crop-core.mjs`](../../document-crop-core.mjs#L131) | 131–131 | IMG-DOC-001 | Internal |
| findLargestPaperRegion | Function | [`document-crop-core.mjs`](../../document-crop-core.mjs#L145) | 145–211 | IMG-DOC-001 | Exported<br>`findLargestPaperRegion(mask, width, height)` |
| fitPaperQuadrilateral | Function | [`document-crop-core.mjs`](../../document-crop-core.mjs#L213) | 213–255 | IMG-DOC-001 | Exported<br>`fitPaperQuadrilateral(points, width, height)` |
| missing | Constant/configuration | [`document-crop-core.mjs`](../../document-crop-core.mjs#L225) | 225–228 | IMG-DOC-001 | Internal |
| isValidPaperQuadrilateral | Function | [`document-crop-core.mjs`](../../document-crop-core.mjs#L257) | 257–261 | IMG-DOC-001 | Exported<br>`isValidPaperQuadrilateral(corners, width, height)` |
| normalizePaperCorners | Function | [`document-crop-core.mjs`](../../document-crop-core.mjs#L263) | 263–270 | IMG-DOC-001 | Internal<br>`normalizePaperCorners(corners)` |
| convexHull | Function | [`document-crop-core.mjs`](../../document-crop-core.mjs#L272) | 272–290 | IMG-DOC-001 | Internal<br>`convexHull(points)` |
| cross | Function | [`document-crop-core.mjs`](../../document-crop-core.mjs#L275) | 275–276 | IMG-DOC-001 | Internal<br>`cross(origin, first, second)` |
| largestTriangleAngle | Function | [`document-crop-core.mjs`](../../document-crop-core.mjs#L292) | 292–310 | IMG-DOC-001 | Internal<br>`largestTriangleAngle(points)` |
| firstVector | Constant/configuration | [`document-crop-core.mjs`](../../document-crop-core.mjs#L299) | 299–299 | IMG-DOC-001 | Internal |
| secondVector | Constant/configuration | [`document-crop-core.mjs`](../../document-crop-core.mjs#L300) | 300–300 | IMG-DOC-001 | Internal |
| validPaperQuadrilateral | Function | [`document-crop-core.mjs`](../../document-crop-core.mjs#L312) | 312–327 | IMG-DOC-001 | Internal<br>`validPaperQuadrilateral(corners, width, height)` |
| polygonArea | Function | [`document-crop-core.mjs`](../../document-crop-core.mjs#L329) | 329–334 | IMG-DOC-001 | Internal<br>`polygonArea(points)` |
| loadCore | Function | [`document-size-controls.js`](../../document-size-controls.js#L14) | 14–17 | IMG-DOC-001, SIZE-CONTROLS-001 | Internal<br>`loadCore()` |
| formatSize | Function | [`document-size-controls.js`](../../document-size-controls.js#L19) | 19–23 | IMG-DOC-001, SIZE-CONTROLS-001 | Internal<br>`formatSize(bytes)` |
| triggerDownload | Function | [`document-size-controls.js`](../../document-size-controls.js#L25) | 25–34 | IMG-DOC-001, SIZE-CONTROLS-001 | Internal<br>`triggerDownload(blob, filename)` |
| url | Constant/configuration | [`document-size-controls.js`](../../document-size-controls.js#L26) | 26–26 | IMG-DOC-001, SIZE-CONTROLS-001 | Internal |
| prepare | Function | [`document-size-controls.js`](../../document-size-controls.js#L36) | 36–64 | IMG-DOC-001, SIZE-CONTROLS-001 | Internal<br>`prepare(blob, filename)` |
| download | Function | [`document-size-controls.js`](../../document-size-controls.js#L66) | 66–77 | IMG-DOC-001, SIZE-CONTROLS-001 | Internal<br>`download(blob, filename)` |
| MAX_TARGET_BYTES | Constant/configuration | [`document-size-core.mjs`](../../document-size-core.mjs#L1) | 1–1 | PDF-RESIZE-001, SIZE-CONTROLS-001 | Exported |
| SIZE_UNITS | Constant/configuration | [`document-size-core.mjs`](../../document-size-core.mjs#L2) | 2–2 | PDF-RESIZE-001, SIZE-CONTROLS-001 | Exported |
| parseSizeRequest | Function | [`document-size-core.mjs`](../../document-size-core.mjs#L4) | 4–19 | PDF-RESIZE-001, SIZE-CONTROLS-001 | Exported<br>`parseSizeRequest({enabled, mode, amount, unit})` |
| targetBytes | Constant/configuration | [`document-size-core.mjs`](../../document-size-core.mjs#L14) | 14–14 | PDF-RESIZE-001, SIZE-CONTROLS-001 | Internal |
| evaluateTargetSize | Function | [`document-size-core.mjs`](../../document-size-core.mjs#L21) | 21–29 | PDF-RESIZE-001, SIZE-CONTROLS-001 | Exported<br>`evaluateTargetSize(actualBytes, request, tolerance = 0.02)` |
| differenceBytes | Constant/configuration | [`document-size-core.mjs`](../../document-size-core.mjs#L23) | 23–23 | PDF-RESIZE-001, SIZE-CONTROLS-001 | Internal |
| optimizeDocumentBlob | Function | [`document-size-core.mjs`](../../document-size-core.mjs#L31) | 31–143 | PDF-RESIZE-001, SIZE-CONTROLS-001 | Exported<br>`optimizeDocumentBlob(originalBlob, { filename = "document", request = {enabled: false}, JSZip } = {})` |
| originalBytes | Constant/configuration | [`document-size-core.mjs`](../../document-size-core.mjs#L37) | 37–37 | PDF-RESIZE-001, SIZE-CONTROLS-001 | Internal |
| original | Constant/configuration | [`document-size-core.mjs`](../../document-size-core.mjs#L38) | 38–44 | PDF-RESIZE-001, SIZE-CONTROLS-001 | Internal |
| bytes | Constant/configuration | [`document-size-core.mjs`](../../document-size-core.mjs#L115) | 115–115 | PDF-RESIZE-001, SIZE-CONTROLS-001 | Internal |
| finalBytes | Constant/configuration | [`document-size-core.mjs`](../../document-size-core.mjs#L121) | 121–121 | PDF-RESIZE-001, SIZE-CONTROLS-001 | Internal |
| selectByTarget | Function | [`document-size-core.mjs`](../../document-size-core.mjs#L145) | 145–152 | PDF-RESIZE-001, SIZE-CONTROLS-001 | Internal<br>`selectByTarget(original, candidate, request)` |
| bytesEqual | Function | [`document-size-core.mjs`](../../document-size-core.mjs#L154) | 154–160 | PDF-RESIZE-001, SIZE-CONTROLS-001 | Internal<br>`bytesEqual(left, right)` |
| layoutRecognizedImageLines | Function | [`image-ocr-word-core.mjs`](../../image-ocr-word-core.mjs#L1) | 1–61 | IMG-DOC-001, IMG-DOC-OCR-001 | Exported<br>`layoutRecognizedImageLines(lines, { imageWidth, imageHeight, pageWidthTwips, pageHeightTwips, pageMarginTwips = 850 })` |
| textPaperSizes | Constant/configuration | [`text-converter.js`](../../text-converter.js#L21) | 21–26 | WORD-PDF-001, WORD-EDIT-001 | Internal |
| getTextDocument | Function | [`text-converter.js`](../../text-converter.js#L34) | 34–49 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`getTextDocument()` |
| getTextCssFont | Function | [`text-converter.js`](../../text-converter.js#L51) | 51–55 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`getTextCssFont(font, size)` |
| getTextDocumentParagraphs | Function | [`text-converter.js`](../../text-converter.js#L57) | 57–71 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`getTextDocumentParagraphs(text)` |
| updateTextDownloadButtons | Function | [`text-converter.js`](../../text-converter.js#L73) | 73–77 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`updateTextDownloadButtons()` |
| setTextConversionBusy | Function | [`text-converter.js`](../../text-converter.js#L79) | 79–82 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`setTextConversionBusy(busy)` |
| setTextConversionStatus | Function | [`text-converter.js`](../../text-converter.js#L84) | 84–88 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`setTextConversionStatus(message, style = "")` |
| queueTextPdfPreview | Function | [`text-converter.js`](../../text-converter.js#L90) | 90–118 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`queueTextPdfPreview()` |
| queueTextFontLoad | Function | [`text-converter.js`](../../text-converter.js#L120) | 120–128 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`queueTextFontLoad()` |
| refreshTextPdfPreview | Function | [`text-converter.js`](../../text-converter.js#L130) | 130–143 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`refreshTextPdfPreview(settings, revision)` |
| createTextPdfDocument | Function | [`text-converter.js`](../../text-converter.js#L145) | 145–150 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`createTextPdfDocument(settings)` |
| layoutTextPdf | Function | [`text-converter.js`](../../text-converter.js#L152) | 152–191 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`layoutTextPdf(settings, font)` |
| measure | Function | [`text-converter.js`](../../text-converter.js#L161) | 161–176 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`measure(textRun)` |
| wrapTextPdfLine | Function | [`text-converter.js`](../../text-converter.js#L193) | 193–235 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`wrapTextPdfLine(line, contentWidth, measure)` |
| positionTextPdfLine | Function | [`text-converter.js`](../../text-converter.js#L237) | 237–261 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`positionTextPdfLine(line, margin, contentWidth, alignment, measure)` |
| renderTextPdfPreview | Function | [`text-converter.js`](../../text-converter.js#L263) | 263–312 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`renderTextPdfPreview(message = "")` |
| downloadTextPdf | Function | [`text-converter.js`](../../text-converter.js#L314) | 314–364 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`downloadTextPdf()` |
| bytes | Constant/configuration | [`text-converter.js`](../../text-converter.js#L356) | 356–356 | WORD-PDF-001, WORD-EDIT-001 | Internal |
| setTextPreviewEditing | Function | [`text-converter.js`](../../text-converter.js#L366) | 366–374 | WORD-PDF-001, WORD-EDIT-001 | Internal<br>`setTextPreviewEditing(editing)` |
| createTextWordDocument | Function | [`text-to-word.js`](../../text-to-word.js#L32) | 32–102 | TEXT-TOOLS-001 | Internal<br>`createTextWordDocument(docx, settings, title)` |
| spacing | Constant/configuration | [`text-to-word.js`](../../text-to-word.js#L42) | 42–47 | TEXT-TOOLS-001 | Internal |
| replaceInvalidWordCharacters | Function | [`text-to-word.js`](../../text-to-word.js#L104) | 104–106 | TEXT-TOOLS-001 | Internal<br>`replaceInvalidWordCharacters(text)` |

### Static import lookup

| Importing file | Line | Module | Imported names |
|---|---:|---|---|


### HTTP route registrations

Routes are statically identified from Express `app`/`router` registrations and FastAPI decorators. Express mount prefixes are combined only where explicitly mapped; callback behavior, request/response schemas and middleware semantics still require reading the handler.

| Method | Path | Handler file | Registration / handler lines | Handler |
|---|---|---|---:|---|

<!-- SYMBOL-GROUP:browser-documents:END -->

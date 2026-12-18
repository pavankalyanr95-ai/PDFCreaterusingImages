# KAI Studio — tests-and-poc source index

<!-- SYMBOL-GROUP:tests-and-poc:START -->
## tests-and-poc — generated source mapping

- Last indexed: 2026-12-18
- Indexed Git Commit: `667aeff9e6fd24c4572667c97a8e73d9a308711d`
- Index Schema Version: 1
- Source Index Status: 755ed651f01e40be6a0510b040fade239a1e7a329c221e1bbd7ba4dde49267a1
- Files: 38; symbols: 227; imports: 169; HTTP routes: 0

### Source-file lookup

| File | Lines | Feature IDs |
|---|---:|---|
| [`e2e/document-workflows.spec.mjs`](../../e2e/document-workflows.spec.mjs) | 236 | — |
| [`e2e/image-to-document.spec.mjs`](../../e2e/image-to-document.spec.mjs) | 167 | — |
| [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs) | 1098 | — |
| [`e2e/pdf-import.spec.mjs`](../../e2e/pdf-import.spec.mjs) | 52 | — |
| [`e2e/pdf-utilities.spec.mjs`](../../e2e/pdf-utilities.spec.mjs) | 186 | — |
| [`e2e/resume-builder.spec.mjs`](../../e2e/resume-builder.spec.mjs) | 49 | — |
| [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs) | 177 | — |
| [`e2e/tool-routes.spec.mjs`](../../e2e/tool-routes.spec.mjs) | 72 | — |
| [`e2e/workspace-routes.spec.mjs`](../../e2e/workspace-routes.spec.mjs) | 79 | — |
| [`poc/onlyoffice/evaluate-pdf-to-docx.py`](../../poc/onlyoffice/evaluate-pdf-to-docx.py) | 108 | — |
| [`poc/onlyoffice/generate-sample.mjs`](../../poc/onlyoffice/generate-sample.mjs) | 59 | — |
| [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs) | 151 | — |
| [`tests/ai-api.test.mjs`](../../tests/ai-api.test.mjs) | 71 | — |
| [`tests/ai-service-python.test.mjs`](../../tests/ai-service-python.test.mjs) | 17 | — |
| [`tests/app-version.test.mjs`](../../tests/app-version.test.mjs) | 11 | — |
| [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs) | 176 | — |
| [`tests/code-tools.test.mjs`](../../tests/code-tools.test.mjs) | 206 | — |
| [`tests/compose-config.test.mjs`](../../tests/compose-config.test.mjs) | 18 | — |
| [`tests/docproc.test.py`](../../tests/docproc.test.py) | 202 | — |
| [`tests/document-download-service.test.mjs`](../../tests/document-download-service.test.mjs) | 53 | — |
| [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs) | 205 | — |
| [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs) | 115 | — |
| [`tests/file-optimizer.test.mjs`](../../tests/file-optimizer.test.mjs) | 37 | — |
| [`tests/font-manager.test.mjs`](../../tests/font-manager.test.mjs) | 125 | — |
| [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs) | 119 | — |
| [`tests/identity.test.mjs`](../../tests/identity.test.mjs) | 29 | — |
| [`tests/image-word.test.mjs`](../../tests/image-word.test.mjs) | 98 | — |
| [`tests/page-routes.test.mjs`](../../tests/page-routes.test.mjs) | 42 | — |
| [`tests/pdf-ai-core.test.mjs`](../../tests/pdf-ai-core.test.mjs) | 18 | — |
| [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs) | 122 | — |
| [`tests/pdf-preview-full-edit.test.mjs`](../../tests/pdf-preview-full-edit.test.mjs) | 115 | — |
| [`tests/pdf-to-word.test.mjs`](../../tests/pdf-to-word.test.mjs) | 51 | — |
| [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs) | 135 | — |
| [`tests/processing.test.mjs`](../../tests/processing.test.mjs) | 145 | — |
| [`tests/project-index.test.mjs`](../../tests/project-index.test.mjs) | 29 | — |
| [`tests/react-shell.test.mjs`](../../tests/react-shell.test.mjs) | 20 | — |
| [`tests/resume-builder.test.mjs`](../../tests/resume-builder.test.mjs) | 101 | — |
| [`tests/test_ai_service.py`](../../tests/test_ai_service.py) | 109 | — |

### Function and symbol lookup

Source locations are 1-based inclusive. The Python and Java parser limitations are stated in the primary index. Import sites are static syntax only; runtime dispatch and dynamic browser wiring are not a complete call graph.

| Symbol | Type | File | Lines | Feature IDs | Visibility / signature |
|---|---|---|---|---|---|
| finishImageCropReviews | Function | [`e2e/document-workflows.spec.mjs`](../../e2e/document-workflows.spec.mjs#L11) | 11–22 | — | Internal<br>`finishImageCropReviews(page)` |
| acceptPendingCropReview | Function | [`e2e/image-to-document.spec.mjs`](../../e2e/image-to-document.spec.mjs#L3) | 3–12 | — | Internal<br>`acceptPendingCropReview(page)` |
| useImageWorkspace | Function | [`e2e/image-to-document.spec.mjs`](../../e2e/image-to-document.spec.mjs#L14) | 14–26 | — | Internal<br>`useImageWorkspace(page)` |
| openPdfEditor | Function | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L69) | 69–80 | — | Internal<br>`openPdfEditor(page, buffer = fixture)` |
| openPdfEditorInDirectMode | Function | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L82) | 82–91 | — | Internal<br>`openPdfEditorInDirectMode(page, buffer = fixture)` |
| pdfTextTarget | Function | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L93) | 93–95 | — | Internal<br>`pdfTextTarget(page, text)` |
| readPdfText | Function | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L97) | 97–113 | — | Internal<br>`readPdfText(buffer)` |
| downloadEditedPdf | Function | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L115) | 115–122 | — | Internal<br>`downloadEditedPdf(page)` |
| readPdf | Function | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L124) | 124–137 | — | Internal<br>`readPdf(buffer)` |
| inspectPdf | Function | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L139) | 139–158 | — | Internal<br>`inspectPdf(buffer)` |
| readDocxDocumentXml | Function | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L160) | 160–184 | — | Internal<br>`readDocxDocumentXml(buffer)` |
| previewBytes | Constant/configuration | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L231) | 231–233 | — | Internal |
| pdfBytes | Constant/configuration | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L239) | 239–239 | — | Internal |
| docxBytes | Constant/configuration | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L260) | 260–260 | — | Internal |
| downloadedBytes | Constant/configuration | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L290) | 290–290 | — | Internal |
| previewBytes | Constant/configuration | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L308) | 308–310 | — | Internal |
| bytes | Constant/configuration | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L376) | 376–378 | — | Internal |
| regularFontCount | Constant/configuration | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L438) | 438–439 | — | Internal |
| render | Function | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L466) | 466–479 | — | Internal<br>`render(data)` |
| boldFontCount | Constant/configuration | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L584) | 584–585 | — | Internal |
| bytes | Constant/configuration | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L844) | 844–844 | — | Internal |
| bytes | Constant/configuration | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L893) | 893–893 | — | Internal |
| bytes | Constant/configuration | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L978) | 978–978 | — | Internal |
| bytes | Constant/configuration | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L1038) | 1038–1038 | — | Internal |
| bytes | Constant/configuration | [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L1088) | 1088–1088 | — | Internal |
| choosePdf | Function | [`e2e/pdf-import.spec.mjs`](../../e2e/pdf-import.spec.mjs#L6) | 6–17 | — | Internal<br>`choosePdf(page, picker)` |
| openPdfTool | Function | [`e2e/pdf-utilities.spec.mjs`](../../e2e/pdf-utilities.spec.mjs#L5) | 5–8 | — | Internal<br>`openPdfTool(page, feature)` |
| loadManagedPdf | Function | [`e2e/pdf-utilities.spec.mjs`](../../e2e/pdf-utilities.spec.mjs#L10) | 10–16 | — | Internal<br>`loadManagedPdf(page, texts = ["First page", "Second page"])` |
| exportManagedPdf | Function | [`e2e/pdf-utilities.spec.mjs`](../../e2e/pdf-utilities.spec.mjs#L18) | 18–22 | — | Internal<br>`exportManagedPdf(page, button)` |
| makePdf | Function | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L4) | 4–11 | — | Exported<br>`makePdf(texts = ["Browser test document"], size = [612, 792])` |
| downloadedBytes | Function | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L13) | 13–17 | — | Exported<br>`downloadedBytes(download)` |
| readPdfPages | Function | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L19) | 19–36 | — | Exported<br>`readPdfPages(bytes)` |
| installDocumentLibraryMocks | Function | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L38) | 38–117 | — | Exported<br>`installDocumentLibraryMocks(page)` |
| DocxNode | Class | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L40) | 40–44 | — | Internal<br>`DocxNode` |
| DocxNode.constructor | Constructor | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L41) | 41–43 | — | Internal<br>`constructor(options = {})` |
| toBlob | Method | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L65) | 65–69 | — | Internal<br>`toBlob()` |
| (anonymous class) | Class | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L76) | 76–110 | — | Internal<br>`(anonymous class)` |
| (anonymous class).constructor | Constructor | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L77) | 77–79 | — | Internal<br>`constructor()` |
| (anonymous class).loadAsync | Method | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L81) | 81–90 | — | Internal<br>`loadAsync()` |
| (anonymous class).async | Function property | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L82) | 82–82 | — | Internal<br>`async()` |
| documentEntry | Constant/configuration | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L82) | 82–82 | — | Internal |
| (anonymous class).file | Method | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L85) | 85–88 | — | Internal<br>`file(name)` |
| (anonymous class).file | Method | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L92) | 92–105 | — | Internal<br>`file(name, bytes)` |
| (anonymous class).generateAsync | Method | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L107) | 107–109 | — | Internal<br>`generateAsync()` |
| convertToHtml | Method | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L112) | 112–114 | — | Internal<br>`convertToHtml()` |
| installPdfJsMock | Function | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L119) | 119–157 | — | Exported<br>`installPdfJsMock(page, pages)` |
| moduleUrl | Constant/configuration | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L120) | 120–120 | — | Internal |
| readMockArchive | Function | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L159) | 159–161 | — | Exported<br>`readMockArchive(download)` |
| makePng | Function | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L163) | 163–176 | — | Exported<br>`makePng(page, color = "#334455")` |
| dataUrl | Constant/configuration | [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L164) | 164–174 | — | Internal |
| url | Constant/configuration | [`e2e/tool-routes.spec.mjs`](../../e2e/tool-routes.spec.mjs#L45) | 45–45 | — | Internal |
| mockWorkspace | Function | [`e2e/workspace-routes.spec.mjs`](../../e2e/workspace-routes.spec.mjs#L3) | 3–27 | — | Internal<br>`mockWorkspace(page, initialRole)` |
| conversion | Constant/configuration | [`e2e/workspace-routes.spec.mjs`](../../e2e/workspace-routes.spec.mjs#L57) | 57–57 | — | Internal |
| tokens | Function | [`poc/onlyoffice/evaluate-pdf-to-docx.py`](../../poc/onlyoffice/evaluate-pdf-to-docx.py#L16) | 16–17 | — | Exported<br>`tokens(value: str)` |
| main | Function | [`poc/onlyoffice/evaluate-pdf-to-docx.py`](../../poc/onlyoffice/evaluate-pdf-to-docx.py#L20) | 20–103 | — | Exported<br>`main()` |
| escapedUrl | Constant/configuration | [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L72) | 72–72 | — | Internal |
| config | Constant/configuration | [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L105) | 105–105 | — | Internal |
| storage | Constant/configuration | [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L121) | 121–124 | — | Internal |
| getItem | Function property | [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L122) | 122–122 | — | Internal<br>`getItem(key)` |
| setItem | Function property | [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L123) | 123–123 | — | Internal<br>`setItem(key, value)` |
| visit | Function | [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L125) | 125–136 | — | Internal<br>`visit(localStorage, globalPrivacyControl = false)` |
| status | Constant/configuration | [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L127) | 127–127 | — | Internal |
| elements | Constant/configuration | [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L128) | 128–128 | — | Internal |
| getElementById | Function property | [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L130) | 130–130 | — | Internal<br>`getElementById(id)` |
| getItem | Method | [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L147) | 147–147 | — | Internal<br>`getItem()` |
| pass | Function | [`tests/ai-api.test.mjs`](../../tests/ai-api.test.mjs#L6) | 6–6 | — | Internal<br>`pass(_req, _res, next)` |
| asyncRoute | Function | [`tests/ai-api.test.mjs`](../../tests/ai-api.test.mjs#L7) | 7–7 | — | Internal<br>`asyncRoute(handler)` |
| startApi | Function | [`tests/ai-api.test.mjs`](../../tests/ai-api.test.mjs#L9) | 9–27 | — | Internal<br>`startApi(fetchImpl)` |
| rateLimit | Function property | [`tests/ai-api.test.mjs`](../../tests/ai-api.test.mjs#L14) | 14–14 | — | Internal<br>`rateLimit()` |
| close | Function property | [`tests/ai-api.test.mjs`](../../tests/ai-api.test.mjs#L25) | 25–25 | — | Internal<br>`close()` |
| post | Function | [`tests/ai-api.test.mjs`](../../tests/ai-api.test.mjs#L38) | 38–42 | — | Internal<br>`post(feature, body)` |
| request | Function | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L9) | 9–20 | — | Internal<br>`request(feature, body, {ip = 'test-${Math.random()}', origin = "https://kalstudio.win"} = {})` |
| config | Constant/configuration | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L23) | 23–23 | — | Internal |
| run | Function property | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L38) | 38–41 | — | Internal<br>`run(model, input)` |
| run | Function property | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L54) | 54–57 | — | Internal<br>`run(model, input)` |
| env | Constant/configuration | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L69) | 69–72 | — | Internal |
| run | Function property | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L70) | 70–70 | — | Internal<br>`run()` |
| fetch | Function property | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L71) | 71–71 | — | Internal<br>`fetch(request)` |
| env | Constant/configuration | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L81) | 81–86 | — | Internal |
| fetch | Function property | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L82) | 82–85 | — | Internal<br>`fetch(request)` |
| run | Function property | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L115) | 115–118 | — | Internal<br>`run(model, input)` |
| run | Function property | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L133) | 133–136 | — | Internal<br>`run(model, input)` |
| run | Function property | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L145) | 145–145 | — | Internal<br>`run()` |
| run | Function property | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L148) | 148–148 | — | Internal<br>`run()` |
| ai | Constant/configuration | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L152) | 152–152 | — | Internal |
| run | Function property | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L152) | 152–152 | — | Internal<br>`run()` |
| ai | Constant/configuration | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L167) | 167–167 | — | Internal |
| run | Function property | [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L167) | 167–167 | — | Internal<br>`run()` |
| projectFixture | Constant/configuration | [`tests/code-tools.test.mjs`](../../tests/code-tools.test.mjs#L11) | 11–20 | — | Internal |
| right | Constant/configuration | [`tests/code-tools.test.mjs`](../../tests/code-tools.test.mjs#L37) | 37–37 | — | Internal |
| left | Constant/configuration | [`tests/code-tools.test.mjs`](../../tests/code-tools.test.mjs#L46) | 46–46 | — | Internal |
| right | Constant/configuration | [`tests/code-tools.test.mjs`](../../tests/code-tools.test.mjs#L47) | 47–47 | — | Internal |
| cross | Function | [`tests/code-tools.test.mjs`](../../tests/code-tools.test.mjs#L143) | 143–144 | — | Internal<br>`cross(origin, first, second)` |
| point | Constant/configuration | [`tests/code-tools.test.mjs`](../../tests/code-tools.test.mjs#L147) | 147–147 | — | Internal |
| InMemoryRequest | Class | [`tests/docproc.test.py`](../../tests/docproc.test.py#L25) | 25–31 | — | Exported<br>`InMemoryRequest()` |
| InMemoryRequest.__init__ | Method | [`tests/docproc.test.py`](../../tests/docproc.test.py#L26) | 26–28 | — | Internal<br>`__init__(self, data: bytes, headers: dict[str, str] \| None=None)` |
| InMemoryRequest.stream | Method | [`tests/docproc.test.py`](../../tests/docproc.test.py#L30) | 30–31 | — | Exported<br>`stream(self)` |
| DocumentProcessorTests | Class | [`tests/docproc.test.py`](../../tests/docproc.test.py#L34) | 34–197 | — | Exported<br>`DocumentProcessorTests()` |
| DocumentProcessorTests.setUp | Method | [`tests/docproc.test.py`](../../tests/docproc.test.py#L35) | 35–44 | — | Exported<br>`setUp(self)` |
| DocumentProcessorTests.tearDown | Method | [`tests/docproc.test.py`](../../tests/docproc.test.py#L46) | 46–47 | — | Exported<br>`tearDown(self)` |
| DocumentProcessorTests.test_analysis_and_session_isolation | Method | [`tests/docproc.test.py`](../../tests/docproc.test.py#L49) | 49–63 | — | Exported<br>`test_analysis_and_session_isolation(self)` |
| DocumentProcessorTests.test_subset_font_names_are_normalized_without_losing_pdf_identity | Method | [`tests/docproc.test.py`](../../tests/docproc.test.py#L65) | 65–71 | — | Exported<br>`test_subset_font_names_are_normalized_without_losing_pdf_identity(self)` |
| DocumentProcessorTests.test_embedded_font_inspection_reads_identity_metrics_glyphs_and_permissions | Method | [`tests/docproc.test.py`](../../tests/docproc.test.py#L73) | 73–121 | — | Exported<br>`test_embedded_font_inspection_reads_identity_metrics_glyphs_and_permissions(self)` |
| DocumentProcessorTests.test_analysis_reports_mixed_font_sizes_and_styles_without_document_text | Method | [`tests/docproc.test.py`](../../tests/docproc.test.py#L123) | 123–145 | — | Exported<br>`test_analysis_reports_mixed_font_sizes_and_styles_without_document_text(self)` |
| DocumentProcessorTests.test_analysis_limits_font_inventory_and_usage_profiles_with_warnings | Method | [`tests/docproc.test.py`](../../tests/docproc.test.py#L147) | 147–169 | — | Exported<br>`test_analysis_limits_font_inventory_and_usage_profiles_with_warnings(self)` |
| DocumentProcessorTests.test_layout_updates_docx_and_revision | Method | [`tests/docproc.test.py`](../../tests/docproc.test.py#L171) | 171–181 | — | Exported<br>`test_layout_updates_docx_and_revision(self)` |
| DocumentProcessorTests.test_lossless_optimizer_preserves_page_count_and_text | Method | [`tests/docproc.test.py`](../../tests/docproc.test.py#L183) | 183–189 | — | Exported<br>`test_lossless_optimizer_preserves_page_count_and_text(self)` |
| DocumentProcessorTests.test_internal_token_is_required | Method | [`tests/docproc.test.py`](../../tests/docproc.test.py#L191) | 191–197 | — | Exported<br>`test_internal_token_is_required(self)` |
| context | Constant/configuration | [`tests/document-download-service.test.mjs`](../../tests/document-download-service.test.mjs#L11) | 11–27 | — | Internal |
| createObjectURL | Function property | [`tests/document-download-service.test.mjs`](../../tests/document-download-service.test.mjs#L16) | 16–16 | — | Internal<br>`createObjectURL(blob)` |
| revokeObjectURL | Function property | [`tests/document-download-service.test.mjs`](../../tests/document-download-service.test.mjs#L17) | 17–17 | — | Internal<br>`revokeObjectURL(url)` |
| append | Method | [`tests/document-download-service.test.mjs`](../../tests/document-download-service.test.mjs#L20) | 20–20 | — | Internal<br>`append()` |
| createElement | Function property | [`tests/document-download-service.test.mjs`](../../tests/document-download-service.test.mjs#L21) | 21–24 | — | Internal<br>`createElement()` |
| click | Method | [`tests/document-download-service.test.mjs`](../../tests/document-download-service.test.mjs#L22) | 22–22 | — | Internal<br>`click()` |
| remove | Method | [`tests/document-download-service.test.mjs`](../../tests/document-download-service.test.mjs#L23) | 23–23 | — | Internal<br>`remove()` |
| setTimeout | Function property | [`tests/document-download-service.test.mjs`](../../tests/document-download-service.test.mjs#L26) | 26–26 | — | Internal<br>`setTimeout(callback)` |
| docxBytes | Constant/configuration | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L10) | 10–10 | — | Internal |
| response | Function | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L12) | 12–14 | — | Internal<br>`response(body, status = 200, headers = {})` |
| signedJwt | Function | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L16) | 16–19 | — | Internal<br>`signedJwt(payload)` |
| previousEnvironment | Constant/configuration | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L22) | 22–27 | — | Internal |
| state | Constant/configuration | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L38) | 38–44 | — | Internal |
| fail | Function | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L51) | 51–51 | — | Internal<br>`fail(status, message)` |
| fetchImpl | Function | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L52) | 52–94 | — | Internal<br>`fetchImpl(input, options = {})` |
| url | Constant/configuration | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L53) | 53–53 | — | Internal |
| passthrough | Function | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L95) | 95–95 | — | Internal<br>`passthrough(_req, _res, next)` |
| rateLimit | Function property | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L100) | 100–100 | — | Internal<br>`rateLimit()` |
| asyncRoute | Function property | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L101) | 101–101 | — | Internal<br>`asyncRoute(handler)` |
| secret | Function property | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L103) | 103–106 | — | Internal<br>`secret(name)` |
| baseUrl | Constant/configuration | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L115) | 115–115 | — | Internal |
| callbackUrl | Constant/configuration | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L135) | 135–135 | — | Internal |
| fail | Function | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L182) | 182–182 | — | Internal<br>`fail(status, message)` |
| passthrough | Function | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L183) | 183–183 | — | Internal<br>`passthrough(_req, _res, next)` |
| rateLimit | Function property | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L188) | 188–188 | — | Internal<br>`rateLimit()` |
| asyncRoute | Function property | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L189) | 189–189 | — | Internal<br>`asyncRoute(handler)` |
| secret | Function property | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L191) | 191–191 | — | Internal<br>`secret(name)` |
| fetchImpl | Function property | [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L192) | 192–192 | — | Internal<br>`fetchImpl()` |
| content | Constant/configuration | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L30) | 30–34 | — | Internal |
| makeEntries | Function | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L39) | 39–43 | — | Internal<br>`makeEntries()` |
| async | Function property | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L42) | 42–42 | — | Internal<br>`async()` |
| FakeZip | Class | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L44) | 44–59 | — | Internal<br>`FakeZip` |
| FakeZip.loadAsync | Method | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L46) | 46–51 | — | Internal<br>`loadAsync(blob)` |
| FakeZip.async | Function property | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L49) | 49–49 | — | Internal<br>`async()` |
| FakeZip.file | Function property | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L49) | 49–49 | — | Internal<br>`file(name)` |
| FakeZip.file | Method | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L52) | 52–52 | — | Internal<br>`file(name, bytes)` |
| FakeZip.folder | Method | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L53) | 53–53 | — | Internal<br>`folder()` |
| FakeZip.generateAsync | Method | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L54) | 54–58 | — | Internal<br>`generateAsync(options)` |
| content | Constant/configuration | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L73) | 73–76 | — | Internal |
| makeEntries | Function | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L82) | 82–86 | — | Internal<br>`makeEntries(mutated)` |
| async | Function property | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L85) | 85–85 | — | Internal<br>`async()` |
| packageBytes | Function | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L87) | 87–89 | — | Internal<br>`packageBytes(name, mutated)` |
| FakeZip | Class | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L90) | 90–104 | — | Internal<br>`FakeZip` |
| FakeZip.loadAsync | Method | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L92) | 92–100 | — | Internal<br>`loadAsync(blob)` |
| FakeZip.file | Function property | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L96) | 96–98 | — | Internal<br>`file(name)` |
| FakeZip.async | Function property | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L97) | 97–97 | — | Internal<br>`async()` |
| FakeZip.file | Method | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L101) | 101–101 | — | Internal<br>`file(name, bytes)` |
| FakeZip.folder | Method | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L102) | 102–102 | — | Internal<br>`folder()` |
| FakeZip.generateAsync | Method | [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L103) | 103–103 | — | Internal<br>`generateAsync()` |
| signature | Function | [`tests/font-manager.test.mjs`](../../tests/font-manager.test.mjs#L22) | 22–22 | — | Internal<br>`signature(value)` |
| dbUrl | Constant/configuration | [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs#L8) | 8–8 | — | Internal |
| deliverCode | Function property | [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs#L37) | 37–37 | — | Internal<br>`deliverCode({email,code})` |
| request | Function | [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs#L40) | 40–46 | — | Internal<br>`request(path, {method='GET',body,session,origin=process.env.APP_ORIGIN,omitCsrf=false}={})` |
| headers | Constant/configuration | [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs#L41) | 41–41 | — | Internal |
| post | Function | [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs#L47) | 47–47 | — | Internal<br>`post(path, body, session)` |
| cookies | Function | [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs#L48) | 48–48 | — | Internal<br>`cookies(res)` |
| register | Function | [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs#L50) | 50–63 | — | Internal<br>`register(email)` |
| edit | Constant/configuration | [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs#L72) | 72–72 | — | Internal |
| dataUrl | Constant/configuration | [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs#L80) | 80–80 | — | Internal |
| state | Constant/configuration | [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs#L89) | 89–89 | — | Internal |
| flowCount | Function | [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs#L92) | 92–92 | — | Internal<br>`flowCount()` |
| freshSession | Constant/configuration | [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs#L109) | 109–109 | — | Internal |
| makePdfPages | Function | [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L5) | 5–28 | — | Internal<br>`makePdfPages(pageItems, fonts = {})` |
| has | Function property | [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L11) | 11–11 | — | Internal<br>`has(fontId)` |
| get | Function property | [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L12) | 12–12 | — | Internal<br>`get(fontId, callback)` |
| getPage | Function property | [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L15) | 15–26 | — | Internal<br>`getPage(pageNumber)` |
| getViewport | Function property | [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L18) | 18–18 | — | Internal<br>`getViewport()` |
| getTextContent | Function property | [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L19) | 19–22 | — | Internal<br>`getTextContent()` |
| getOperatorList | Function property | [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L23) | 23–23 | — | Internal<br>`getOperatorList()` |
| getAnnotations | Function property | [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L24) | 24–24 | — | Internal<br>`getAnnotations()` |
| cleanup | Method | [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L25) | 25–25 | — | Internal<br>`cleanup()` |
| makePdf | Function | [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L30) | 30–32 | — | Internal<br>`makePdf(items, fonts)` |
| item | Function | [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L34) | 34–43 | — | Internal<br>`item(str, x, y, width = 100)` |
| regular | Constant/configuration | [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L81) | 81–81 | — | Internal |
| semibold | Constant/configuration | [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L82) | 82–82 | — | Internal |
| bold | Constant/configuration | [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L83) | 83–83 | — | Internal |
| expectedFeatures | Constant/configuration | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L6) | 6–12 | — | Internal |
| menuFeatures | Constant/configuration | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L19) | 19–19 | — | Internal |
| routedFeatures | Constant/configuration | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L22) | 22–22 | — | Internal |
| consent | Constant/configuration | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L78) | 78–78 | — | Internal |
| source | Constant/configuration | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L79) | 79–79 | — | Internal |
| summaryText | Constant/configuration | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L80) | 80–80 | — | Internal |
| addEventListener | Method | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L81) | 81–81 | — | Internal<br>`addEventListener()` |
| run | Constant/configuration | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L81) | 81–81 | — | Internal |
| controls | Constant/configuration | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L82) | 82–85 | — | Internal |
| addEventListener | Method | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L83) | 83–83 | — | Internal<br>`addEventListener()` |
| querySelector | Function property | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L84) | 84–84 | — | Internal<br>`querySelector(selector)` |
| files | Constant/configuration | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L86) | 86–88 | — | Internal |
| querySelector | Function property | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L87) | 87–87 | — | Internal<br>`querySelector(selector)` |
| settings | Constant/configuration | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L89) | 89–92 | — | Internal |
| addEventListener | Method | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L90) | 90–90 | — | Internal<br>`addEventListener()` |
| querySelector | Function property | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L91) | 91–91 | — | Internal<br>`querySelector(selector)` |
| addEventListener | Method | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L94) | 94–94 | — | Internal<br>`addEventListener()` |
| querySelector | Function property | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L95) | 95–100 | — | Internal<br>`querySelector(selector)` |
| update | Function | [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L107) | 107–112 | — | Internal<br>`update(files, checked)` |
| pgUrl | Constant/configuration | [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L12) | 12–12 | — | Internal |
| url | Constant/configuration | [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L15) | 15–15 | — | Internal |
| textPdf | Function | [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L25) | 25–43 | — | Internal<br>`textPdf()` |
| bytes | Constant/configuration | [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L60) | 60–60 | — | Internal |
| pass | Function | [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L93) | 93–93 | — | Internal<br>`pass(_req, _res, next)` |
| requireSession | Function property | [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L94) | 94–96 | — | Internal<br>`requireSession(req, _res, next)` |
| asyncRoute | Function property | [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L97) | 97–97 | — | Internal<br>`asyncRoute(fn)` |
| req | Function | [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L101) | 101–106 | — | Internal<br>`req(route, {user=0,method='GET',json,data,headers={}}={})` |
| read | Function | [`tests/react-shell.test.mjs`](../../tests/react-shell.test.mjs#L7) | 7–7 | — | Internal<br>`read(file)` |
| FakeTokenizer | Class | [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L14) | 14–24 | — | Exported<br>`FakeTokenizer()` |
| FakeTokenizer.__call__ | Method | [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L17) | 17–18 | — | Internal<br>`__call__(self, _text, **_kwargs)` |
| FakeTokenizer.convert_tokens_to_ids | Method | [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L20) | 20–21 | — | Exported<br>`convert_tokens_to_ids(self, code)` |
| FakeTokenizer.batch_decode | Method | [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L23) | 23–24 | — | Exported<br>`batch_decode(self, _generated, **_kwargs)` |
| FakeModel | Class | [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L27) | 27–30 | — | Exported<br>`FakeModel()` |
| FakeModel.generate | Method | [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L28) | 28–30 | — | Exported<br>`generate(self, **kwargs)` |
| AiServiceTests | Class | [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L33) | 33–104 | — | Exported<br>`AiServiceTests()` |
| AiServiceTests.setUp | Method | [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L34) | 34–38 | — | Exported<br>`setUp(self)` |
| AiServiceTests.tearDown | Method | [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L40) | 40–43 | — | Exported<br>`tearDown(self)` |
| AiServiceTests.test_health_is_available_and_busy_inference_is_rejected | Method | [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L45) | 45–62 | — | Exported<br>`test_health_is_available_and_busy_inference_is_rejected(self)` |
| AiServiceTests.test_split_text_preserves_words_and_caps_chunks | Method | [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L64) | 64–69 | — | Exported<br>`test_split_text_preserves_words_and_caps_chunks(self)` |
| AiServiceTests.test_summary_is_chunked_and_combined | Method | [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L71) | 71–81 | — | Exported<br>`test_summary_is_chunked_and_combined(self)` |
| AiServiceTests.fake_pipeline | Method | [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L74) | 74–76 | — | Exported<br>`fake_pipeline(text, **_kwargs)` |
| AiServiceTests.test_translation_supports_telugu_and_uses_nllb_target_code | Method | [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L83) | 83–93 | — | Exported<br>`test_translation_supports_telugu_and_uses_nllb_target_code(self)` |
| AiServiceTests.test_input_limits_and_language_pairs_are_checked | Method | [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L95) | 95–104 | — | Exported<br>`test_input_limits_and_language_pairs_are_checked(self)` |

### Static import lookup

| Importing file | Line | Module | Imported names |
|---|---:|---|---|
| [`e2e/document-workflows.spec.mjs`](../../e2e/document-workflows.spec.mjs#L1) | 1 | `@playwright/test` | test, expect |
| [`e2e/document-workflows.spec.mjs`](../../e2e/document-workflows.spec.mjs#L2) | 2 | `./support/document-fixtures.mjs` | makePdf, makePng, downloadedBytes, readPdfPages, installDocumentLibraryMocks, installPdfJsMock |
| [`e2e/image-to-document.spec.mjs`](../../e2e/image-to-document.spec.mjs#L1) | 1 | `@playwright/test` | test, expect |
| [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L1) | 1 | `@playwright/test` | test, expect |
| [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L2) | 2 | `pdf-lib` | degrees, PDFDict, PDFDocument, PDFName, StandardFonts, rgb, setTextRenderingMode, TextRenderingMode |
| [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L3) | 3 | `pdfjs-dist/legacy/build/pdf.mjs` | pdfjs |
| [`e2e/pdf-editor.spec.mjs`](../../e2e/pdf-editor.spec.mjs#L4) | 4 | `node:zlib` | inflateRawSync |
| [`e2e/pdf-import.spec.mjs`](../../e2e/pdf-import.spec.mjs#L1) | 1 | `@playwright/test` | test, expect |
| [`e2e/pdf-import.spec.mjs`](../../e2e/pdf-import.spec.mjs#L2) | 2 | `pdf-lib` | PDFDocument |
| [`e2e/pdf-utilities.spec.mjs`](../../e2e/pdf-utilities.spec.mjs#L1) | 1 | `@playwright/test` | test, expect |
| [`e2e/pdf-utilities.spec.mjs`](../../e2e/pdf-utilities.spec.mjs#L2) | 2 | `pdf-lib` | PDFDocument |
| [`e2e/pdf-utilities.spec.mjs`](../../e2e/pdf-utilities.spec.mjs#L3) | 3 | `./support/document-fixtures.mjs` | makePdf, downloadedBytes, readPdfPages, installDocumentLibraryMocks, readMockArchive |
| [`e2e/resume-builder.spec.mjs`](../../e2e/resume-builder.spec.mjs#L1) | 1 | `@playwright/test` | test, expect |
| [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L1) | 1 | `pdf-lib` | PDFDocument, StandardFonts |
| [`e2e/support/document-fixtures.mjs`](../../e2e/support/document-fixtures.mjs#L2) | 2 | `node:fs/promises` | readFile |
| [`e2e/tool-routes.spec.mjs`](../../e2e/tool-routes.spec.mjs#L1) | 1 | `@playwright/test` | test, expect |
| [`e2e/tool-routes.spec.mjs`](../../e2e/tool-routes.spec.mjs#L2) | 2 | `../page-routes.mjs` | toolPaths, pdfFeatures |
| [`e2e/workspace-routes.spec.mjs`](../../e2e/workspace-routes.spec.mjs#L1) | 1 | `@playwright/test` | test, expect |
| [`poc/onlyoffice/evaluate-pdf-to-docx.py`](../../poc/onlyoffice/evaluate-pdf-to-docx.py#L3) | 3 | `__future__` | annotations |
| [`poc/onlyoffice/evaluate-pdf-to-docx.py`](../../poc/onlyoffice/evaluate-pdf-to-docx.py#L5) | 5 | `json` | json |
| [`poc/onlyoffice/evaluate-pdf-to-docx.py`](../../poc/onlyoffice/evaluate-pdf-to-docx.py#L6) | 6 | `re` | re |
| [`poc/onlyoffice/evaluate-pdf-to-docx.py`](../../poc/onlyoffice/evaluate-pdf-to-docx.py#L7) | 7 | `sys` | sys |
| [`poc/onlyoffice/evaluate-pdf-to-docx.py`](../../poc/onlyoffice/evaluate-pdf-to-docx.py#L8) | 8 | `collections` | Counter |
| [`poc/onlyoffice/evaluate-pdf-to-docx.py`](../../poc/onlyoffice/evaluate-pdf-to-docx.py#L9) | 9 | `pathlib` | Path |
| [`poc/onlyoffice/evaluate-pdf-to-docx.py`](../../poc/onlyoffice/evaluate-pdf-to-docx.py#L11) | 11 | `fitz` | fitz |
| [`poc/onlyoffice/evaluate-pdf-to-docx.py`](../../poc/onlyoffice/evaluate-pdf-to-docx.py#L12) | 12 | `docx` | Document |
| [`poc/onlyoffice/evaluate-pdf-to-docx.py`](../../poc/onlyoffice/evaluate-pdf-to-docx.py#L13) | 13 | `pdf2docx` | Converter |
| [`poc/onlyoffice/generate-sample.mjs`](../../poc/onlyoffice/generate-sample.mjs#L1) | 1 | `node:fs/promises` | writeFile |
| [`poc/onlyoffice/generate-sample.mjs`](../../poc/onlyoffice/generate-sample.mjs#L2) | 2 | `pdf-lib` | PDFDocument, StandardFonts, rgb |
| [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L3) | 3 | `node:events` | once |
| [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L4) | 4 | `node:fs/promises` | mkdtemp, readFile, readdir, rm |
| [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L5) | 5 | `node:os` | tmpdir |
| [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L6) | 6 | `node:path` | join, relative |
| [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L7) | 7 | `node:vm` | runInNewContext |
| [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L8) | 8 | `../public-assets.mjs` | publicAssets |
| [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L9) | 9 | `../page-routes.mjs` | pageRoutes |
| [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L10) | 10 | `../ops/build-static.mjs` | writePublicAssets |
| [`tests/adsense.test.mjs`](../../tests/adsense.test.mjs#L11) | 11 | `../server.mjs` | createApp |
| [`tests/ai-api.test.mjs`](../../tests/ai-api.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/ai-api.test.mjs`](../../tests/ai-api.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/ai-api.test.mjs`](../../tests/ai-api.test.mjs#L3) | 3 | `express` | express |
| [`tests/ai-api.test.mjs`](../../tests/ai-api.test.mjs#L4) | 4 | `../backend/ai.mjs` | mountAi |
| [`tests/ai-service-python.test.mjs`](../../tests/ai-service-python.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/ai-service-python.test.mjs`](../../tests/ai-service-python.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/ai-service-python.test.mjs`](../../tests/ai-service-python.test.mjs#L3) | 3 | `node:child_process` | spawnSync |
| [`tests/ai-service-python.test.mjs`](../../tests/ai-service-python.test.mjs#L4) | 4 | `node:path` | path |
| [`tests/ai-service-python.test.mjs`](../../tests/ai-service-python.test.mjs#L5) | 5 | `node:url` | fileURLToPath |
| [`tests/app-version.test.mjs`](../../tests/app-version.test.mjs#L1) | 1 | `node:assert/strict` | assert |
| [`tests/app-version.test.mjs`](../../tests/app-version.test.mjs#L2) | 2 | `node:fs/promises` | readFile |
| [`tests/app-version.test.mjs`](../../tests/app-version.test.mjs#L3) | 3 | `node:test` | test |
| [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L3) | 3 | `node:fs/promises` | readFile |
| [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L4) | 4 | `../cloudflare-ai.mjs` | handleAiRequest |
| [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L5) | 5 | `../cloudflare-worker.mjs` | cloudflareWorker |
| [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L6) | 6 | `../functions/api/ai/[[path]].js` | onRequest |
| [`tests/cloudflare-ai.test.mjs`](../../tests/cloudflare-ai.test.mjs#L7) | 7 | `../pdf-ai-core.mjs` | pdfAiLanguages, pdfAiModels, resumeAiMaxCharacters |
| [`tests/code-tools.test.mjs`](../../tests/code-tools.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/code-tools.test.mjs`](../../tests/code-tools.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/code-tools.test.mjs`](../../tests/code-tools.test.mjs#L3) | 3 | `../code-tools-core.mjs` | applyJsonCopy, compareJson, formatJson, mapJsonLines, parseJson |
| [`tests/code-tools.test.mjs`](../../tests/code-tools.test.mjs#L4) | 4 | `../document-crop-core.mjs` | createPaperMask, findLargestPaperRegion, fitPaperQuadrilateral, isValidPaperQuadrilateral |
| [`tests/compose-config.test.mjs`](../../tests/compose-config.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/compose-config.test.mjs`](../../tests/compose-config.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/compose-config.test.mjs`](../../tests/compose-config.test.mjs#L3) | 3 | `node:fs/promises` | readFile |
| [`tests/docproc.test.py`](../../tests/docproc.test.py#L1) | 1 | `asyncio` | asyncio |
| [`tests/docproc.test.py`](../../tests/docproc.test.py#L2) | 2 | `os` | os |
| [`tests/docproc.test.py`](../../tests/docproc.test.py#L3) | 3 | `sys` | sys |
| [`tests/docproc.test.py`](../../tests/docproc.test.py#L4) | 4 | `tempfile` | tempfile |
| [`tests/docproc.test.py`](../../tests/docproc.test.py#L5) | 5 | `unittest` | unittest |
| [`tests/docproc.test.py`](../../tests/docproc.test.py#L6) | 6 | `io` | BytesIO |
| [`tests/docproc.test.py`](../../tests/docproc.test.py#L7) | 7 | `pathlib` | Path |
| [`tests/docproc.test.py`](../../tests/docproc.test.py#L15) | 15 | `fitz` | fitz |
| [`tests/docproc.test.py`](../../tests/docproc.test.py#L16) | 16 | `fontTools.fontBuilder` | FontBuilder |
| [`tests/docproc.test.py`](../../tests/docproc.test.py#L17) | 17 | `fontTools.pens.ttGlyphPen` | TTGlyphPen |
| [`tests/docproc.test.py`](../../tests/docproc.test.py#L18) | 18 | `docx` | Document |
| [`tests/docproc.test.py`](../../tests/docproc.test.py#L19) | 19 | `fastapi` | HTTPException |
| [`tests/docproc.test.py`](../../tests/docproc.test.py#L20) | 20 | `fastapi.security` | HTTPAuthorizationCredentials |
| [`tests/docproc.test.py`](../../tests/docproc.test.py#L22) | 22 | `backend.docproc` | app |
| [`tests/document-download-service.test.mjs`](../../tests/document-download-service.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/document-download-service.test.mjs`](../../tests/document-download-service.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/document-download-service.test.mjs`](../../tests/document-download-service.test.mjs#L3) | 3 | `node:fs/promises` | readFile |
| [`tests/document-download-service.test.mjs`](../../tests/document-download-service.test.mjs#L4) | 4 | `node:vm` | vm |
| [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L1) | 1 | `node:assert/strict` | assert |
| [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L2) | 2 | `node:events` | once |
| [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L3) | 3 | `express` | express |
| [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L4) | 4 | `jose` | SignJWT |
| [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L5) | 5 | `node:test` | test |
| [`tests/document-edit.test.mjs`](../../tests/document-edit.test.mjs#L6) | 6 | `../backend/document-edit.mjs` | mountDocumentEdit |
| [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/document-size.test.mjs`](../../tests/document-size.test.mjs#L3) | 3 | `../document-size-core.mjs` | evaluateTargetSize, optimizeDocumentBlob, parseSizeRequest |
| [`tests/file-optimizer.test.mjs`](../../tests/file-optimizer.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/file-optimizer.test.mjs`](../../tests/file-optimizer.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/file-optimizer.test.mjs`](../../tests/file-optimizer.test.mjs#L3) | 3 | `node:fs/promises` | readFile |
| [`tests/file-optimizer.test.mjs`](../../tests/file-optimizer.test.mjs#L4) | 4 | `../file-optimizer.mjs` | optimizationLabel |
| [`tests/font-manager.test.mjs`](../../tests/font-manager.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/font-manager.test.mjs`](../../tests/font-manager.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/font-manager.test.mjs`](../../tests/font-manager.test.mjs#L3) | 3 | `node:fs/promises` | readFile |
| [`tests/font-manager.test.mjs`](../../tests/font-manager.test.mjs#L4) | 4 | `../font-manager-core.mjs` | detectFontFormat, COMPLETE_FONT_CATALOG, FONT_CATALOG, FONT_CATEGORIES, FONT_LANGUAGES, getFontWeight, findFontMatch, findGoogleFont, nearestGoogleFontWeight, matchesUnicodeRange, MAX_FONT_FILE_BYTES, normalizeFontFamilyName, requiresComplexShaping |
| [`tests/font-manager.test.mjs`](../../tests/font-manager.test.mjs#L19) | 19 | `../google-font-catalog.mjs` | GOOGLE_FONT_CATALOG, GOOGLE_FONT_CATALOG_UPDATED |
| [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs#L3) | 3 | `node:crypto` | randomBytes, randomUUID |
| [`tests/identity.integration.test.mjs`](../../tests/identity.integration.test.mjs#L4) | 4 | `pg` | pg |
| [`tests/identity.test.mjs`](../../tests/identity.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/identity.test.mjs`](../../tests/identity.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/identity.test.mjs`](../../tests/identity.test.mjs#L3) | 3 | `../backend/security.mjs` | safeReturnPath, equalSecret |
| [`tests/identity.test.mjs`](../../tests/identity.test.mjs#L4) | 4 | `../backend/email-auth.mjs` | nameInput, emailInput, passwordInput |
| [`tests/identity.test.mjs`](../../tests/identity.test.mjs#L5) | 5 | `../backend/signatures.mjs` | validateSignature |
| [`tests/image-word.test.mjs`](../../tests/image-word.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/image-word.test.mjs`](../../tests/image-word.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/image-word.test.mjs`](../../tests/image-word.test.mjs#L3) | 3 | `node:fs/promises` | readFile |
| [`tests/page-routes.test.mjs`](../../tests/page-routes.test.mjs#L1) | 1 | `node:assert/strict` | assert |
| [`tests/page-routes.test.mjs`](../../tests/page-routes.test.mjs#L2) | 2 | `node:events` | once |
| [`tests/page-routes.test.mjs`](../../tests/page-routes.test.mjs#L3) | 3 | `node:fs/promises` | readFile |
| [`tests/page-routes.test.mjs`](../../tests/page-routes.test.mjs#L4) | 4 | `node:test` | test |
| [`tests/page-routes.test.mjs`](../../tests/page-routes.test.mjs#L5) | 5 | `../page-routes.mjs` | pageRoutes, pdfFeatures, toolPaths |
| [`tests/page-routes.test.mjs`](../../tests/page-routes.test.mjs#L6) | 6 | `../server.mjs` | createApp |
| [`tests/pdf-ai-core.test.mjs`](../../tests/pdf-ai-core.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/pdf-ai-core.test.mjs`](../../tests/pdf-ai-core.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/pdf-ai-core.test.mjs`](../../tests/pdf-ai-core.test.mjs#L3) | 3 | `../pdf-ai-core.mjs` | pdfAiLanguages, pdfAiModels, resumeAiMaxCharacters |
| [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/pdf-document-model.test.mjs`](../../tests/pdf-document-model.test.mjs#L3) | 3 | `../pdf-document-model.mjs` | reconstructPdfDocument |
| [`tests/pdf-preview-full-edit.test.mjs`](../../tests/pdf-preview-full-edit.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/pdf-preview-full-edit.test.mjs`](../../tests/pdf-preview-full-edit.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/pdf-preview-full-edit.test.mjs`](../../tests/pdf-preview-full-edit.test.mjs#L3) | 3 | `node:fs/promises` | readFile |
| [`tests/pdf-to-word.test.mjs`](../../tests/pdf-to-word.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/pdf-to-word.test.mjs`](../../tests/pdf-to-word.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/pdf-to-word.test.mjs`](../../tests/pdf-to-word.test.mjs#L3) | 3 | `../pdf-to-word-core.mjs` | extractPdfLines, fitImageToPage, fitPdfPageToWord, scalePdfFontSize |
| [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L3) | 3 | `node:fs/promises` | readFile |
| [`tests/pdf-tools-navigation.test.mjs`](../../tests/pdf-tools-navigation.test.mjs#L4) | 4 | `node:vm` | createContext, runInContext |
| [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L3) | 3 | `node:fs/promises` | mkdtemp, readFile, writeFile, rm |
| [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L4) | 4 | `node:child_process` | spawnSync |
| [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L5) | 5 | `node:os` | tmpdir |
| [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L6) | 6 | `node:path` | path |
| [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L7) | 7 | `node:crypto` | randomUUID |
| [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L8) | 8 | `express` | express |
| [`tests/processing.test.mjs`](../../tests/processing.test.mjs#L9) | 9 | `pg` | pg |
| [`tests/project-index.test.mjs`](../../tests/project-index.test.mjs#L1) | 1 | `node:assert/strict` | assert |
| [`tests/project-index.test.mjs`](../../tests/project-index.test.mjs#L2) | 2 | `node:child_process` | execFileSync |
| [`tests/project-index.test.mjs`](../../tests/project-index.test.mjs#L3) | 3 | `node:fs` | readFileSync |
| [`tests/project-index.test.mjs`](../../tests/project-index.test.mjs#L4) | 4 | `node:path` | path |
| [`tests/project-index.test.mjs`](../../tests/project-index.test.mjs#L5) | 5 | `node:test` | test |
| [`tests/project-index.test.mjs`](../../tests/project-index.test.mjs#L6) | 6 | `node:url` | fileURLToPath |
| [`tests/react-shell.test.mjs`](../../tests/react-shell.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/react-shell.test.mjs`](../../tests/react-shell.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/react-shell.test.mjs`](../../tests/react-shell.test.mjs#L3) | 3 | `node:fs/promises` | readFile |
| [`tests/react-shell.test.mjs`](../../tests/react-shell.test.mjs#L4) | 4 | `../page-routes.mjs` | toolPaths |
| [`tests/resume-builder.test.mjs`](../../tests/resume-builder.test.mjs#L1) | 1 | `node:test` | test |
| [`tests/resume-builder.test.mjs`](../../tests/resume-builder.test.mjs#L2) | 2 | `node:assert/strict` | assert |
| [`tests/resume-builder.test.mjs`](../../tests/resume-builder.test.mjs#L3) | 3 | `node:fs/promises` | readFile |
| [`tests/resume-builder.test.mjs`](../../tests/resume-builder.test.mjs#L4) | 4 | `../resume-builder-core.mjs` | normalizeResumeTemplate, parseResumeText, prepareResume, resumeTemplates |
| [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L1) | 1 | `contextlib` | contextlib |
| [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L2) | 2 | `json` | json |
| [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L3) | 3 | `sys` | sys |
| [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L4) | 4 | `threading` | threading |
| [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L5) | 5 | `types` | types |
| [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L6) | 6 | `urllib.error` | urllib.error |
| [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L7) | 7 | `urllib.request` | urllib.request |
| [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L8) | 8 | `unittest` | unittest |
| [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L9) | 9 | `unittest.mock` | patch |
| [`tests/test_ai_service.py`](../../tests/test_ai_service.py#L11) | 11 | `backend` | ai_service |

### HTTP route registrations

Routes are statically identified from Express `app`/`router` registrations and FastAPI decorators. Express mount prefixes are combined only where explicitly mapped; callback behavior, request/response schemas and middleware semantics still require reading the handler.

| Method | Path | Handler file | Registration / handler lines | Handler |
|---|---|---|---:|---|

<!-- SYMBOL-GROUP:tests-and-poc:END -->

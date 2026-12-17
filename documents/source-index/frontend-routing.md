# KAI Studio — frontend-routing source index

<!-- SYMBOL-GROUP:frontend-routing:START -->
## frontend-routing — generated source mapping

- Last indexed: 2026-12-17
- Indexed Git Commit: `c594d80a560fec58b884e13637ff093fd4285f5f`
- Index Schema Version: 1
- Source Index Status: ac772adf1c34375159af1162129bc1952cce68027f675d4c6d0a669cfab4778f
- Files: 7; symbols: 95; imports: 27; HTTP routes: 0

### Source-file lookup

| File | Lines | Feature IDs |
|---|---:|---|
| [`frontend/app-bridge.d.ts`](../../frontend/app-bridge.d.ts) | 9 | — |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts) | 750 | WORD-EDIT-001, SHARED-EXPORT-001 |
| [`frontend/main.tsx`](../../frontend/main.tsx) | 110 | APP-SHELL-001 |
| [`frontend/navigation.ts`](../../frontend/navigation.ts) | 23 | — |
| [`frontend/pdf-runtime.ts`](../../frontend/pdf-runtime.ts) | 23 | — |
| [`frontend/pdfjs-build.d.ts`](../../frontend/pdfjs-build.d.ts) | 4 | — |
| [`frontend/ToolCards.tsx`](../../frontend/ToolCards.tsx) | 97 | APP-SHELL-001 |

### Function and symbol lookup

Source locations are 1-based inclusive. The Python and Java parser limitations are stated in the primary index. Import sites are static syntax only; runtime dispatch and dynamic browser wiring are not a complete call graph.

| Symbol | Type | File | Lines | Feature IDs | Visibility / signature |
|---|---|---|---|---|---|
| Window | Interface | [`frontend/app-bridge.d.ts`](../../frontend/app-bridge.d.ts#L1) | 1–8 | — | Internal |
| openTool | Method signature | [`frontend/app-bridge.d.ts`](../../frontend/app-bridge.d.ts#L2) | 2–2 | — | Internal<br>`openTool(tabId: string): void` |
| navigate | Method signature | [`frontend/app-bridge.d.ts`](../../frontend/app-bridge.d.ts#L3) | 3–3 | — | Internal<br>`navigate(path: string, options?: { replace?: boolean }): void` |
| renderRoute | Method signature | [`frontend/app-bridge.d.ts`](../../frontend/app-bridge.d.ts#L4) | 4–4 | — | Internal<br>`renderRoute(): void` |
| closeCamera | Method signature | [`frontend/app-bridge.d.ts`](../../frontend/app-bridge.d.ts#L5) | 5–5 | — | Internal<br>`closeCamera(): void` |
| selectPdfTool | Method signature | [`frontend/app-bridge.d.ts`](../../frontend/app-bridge.d.ts#L6) | 6–6 | — | Internal<br>`selectPdfTool(feature: string): void` |
| showPdfToolHome | Method signature | [`frontend/app-bridge.d.ts`](../../frontend/app-bridge.d.ts#L7) | 7–7 | — | Internal<br>`showPdfToolHome(): void` |
| JsonNode | Type | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L34) | 34–40 | WORD-EDIT-001 | Internal |
| ExportSettings | Type | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L42) | 42–51 | WORD-EDIT-001, SHARED-EXPORT-001 | Exported |
| addAttributes | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L54) | 54–114 | WORD-EDIT-001 | Internal<br>`addAttributes()` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L59) | 59–59 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L60) | 60–62 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { leftIndent: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L66) | 66–66 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L67) | 67–69 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { firstLineIndent: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L73) | 73–73 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L74) | 74–76 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { spaceBefore: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L80) | 80–80 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L81) | 81–83 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { spaceAfter: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L87) | 87–87 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L88) | 88–90 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { lineSpacing: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L94) | 94–94 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L95) | 95–97 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { listMarker: string \| null })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L101) | 101–101 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L102) | 102–104 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { sourcePage: number \| null })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L108) | 108–108 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L109) | 109–111 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { id: string \| null })` |
| addAttributes | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L118) | 118–127 | WORD-EDIT-001 | Internal<br>`addAttributes()` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L123) | 123–123 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L124) | 124–124 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { fontSize: string \| null })` |
| parseHTML | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L134) | 134–136 | WORD-EDIT-001 | Internal<br>`parseHTML()` |
| renderHTML | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L137) | 137–139 | WORD-EDIT-001 | Internal<br>`renderHTML({ HTMLAttributes })` |
| addGlobalAttributes | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L144) | 144–190 | WORD-EDIT-001 | Internal<br>`addGlobalAttributes()` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L150) | 150–150 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L151) | 151–153 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L157) | 157–157 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L158) | 158–160 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L164) | 164–164 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L165) | 165–167 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L171) | 171–171 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L172) | 172–174 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L178) | 178–178 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L179) | 179–179 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L183) | 183–183 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L184) | 184–186 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| MountedDocumentEditor | Type | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L210) | 210–213 | WORD-EDIT-001 | Exported |
| destroy | Method signature | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L212) | 212–212 | WORD-EDIT-001 | Internal<br>`destroy(): void` |
| mountDocumentEditor | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L215) | 215–243 | WORD-EDIT-001 | Exported<br>`mountDocumentEditor(host: HTMLElement, content: JsonNode, onUpdate: (document: JsonNode) => void): MountedDocumentEditor` |
| onUpdate | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L234) | 234–234 | WORD-EDIT-001 | Internal<br>`onUpdate({ editor: current })` |
| destroy | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L238) | 238–241 | WORD-EDIT-001 | Internal<br>`destroy()` |
| setDocumentEditorFontSize | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L245) | 245–247 | WORD-EDIT-001 | Exported<br>`setDocumentEditorFontSize(editor: Editor, fontSize: string): void` |
| changeDocumentIndent | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L249) | 249–252 | WORD-EDIT-001 | Exported<br>`changeDocumentIndent(editor: Editor, delta: number): void` |
| findAndReplaceDocumentText | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L254) | 254–273 | WORD-EDIT-001 | Exported<br>`findAndReplaceDocumentText(editor: Editor, search: string, replacement: string): number` |
| exportStructuredDocx | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L275) | 275–303 | WORD-EDIT-001, SHARED-EXPORT-001 | Exported<br>`exportStructuredDocx(documentModel: JsonNode, settings: ExportSettings = {}): Promise<{ blob: Blob; warnings: string[] }>` |
| validateDocxPackage | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L305) | 305–346 | WORD-EDIT-001 | Internal<br>`validateDocxPackage(blob: Blob): Promise<void>` |
| bytes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L306) | 306–306 | WORD-EDIT-001 | Internal |
| entryCount | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L317) | 317–317 | WORD-EDIT-001 | Internal |
| docxBlocks | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L348) | 348–420 | WORD-EDIT-001 | Internal<br>`docxBlocks(node: JsonNode, warnings: Set<string>): Array<DocxParagraph \| DocxTable>` |
| options | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L355) | 355–371 | WORD-EDIT-001 | Internal |
| options | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L377) | 377–382 | WORD-EDIT-001 | Internal |
| docxInlineRuns | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L422) | 422–450 | WORD-EDIT-001 | Internal<br>`docxInlineRuns(nodes: JsonNode[], warnings: Set<string>): Array<TextRun \| ExternalHyperlink>` |
| docxAlignment | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L452) | 452–457 | WORD-EDIT-001 | Internal<br>`docxAlignment(value: unknown): (typeof AlignmentType)[keyof typeof AlignmentType] \| undefined` |
| exportStructuredPdf | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L459) | 459–647 | WORD-EDIT-001, SHARED-EXPORT-001 | Exported<br>`exportStructuredPdf(documentModel: JsonNode, settings: ExportSettings): Promise<{ blob: Blob; warnings: string[]; pageCount: number; sizeBytes: number; targetBytes: number; targetA` |
| fontBytes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L473) | 473–473 | WORD-EDIT-001 | Internal |
| addPage | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L483) | 483–487 | WORD-EDIT-001 | Internal<br>`addPage()` |
| ensureHeight | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L488) | 488–490 | WORD-EDIT-001 | Internal<br>`ensureHeight(height: number)` |
| drawParagraph | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L491) | 491–556 | WORD-EDIT-001 | Internal<br>`drawParagraph(node: JsonNode)` |
| measure | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L502) | 502–503 | WORD-EDIT-001 | Internal<br>`measure(token: (typeof tokens)[number])` |
| flush | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L504) | 504–508 | WORD-EDIT-001 | Internal<br>`flush()` |
| characterToken | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L518) | 518–518 | WORD-EDIT-001 | Internal |
| drawNode | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L558) | 558–621 | WORD-EDIT-001 | Internal<br>`drawNode(node: JsonNode): Promise<void>` |
| bytes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L630) | 630–630 | WORD-EDIT-001 | Internal |
| targetBytes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L633) | 633–633 | WORD-EDIT-001 | Internal |
| pdfRuns | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L649) | 649–667 | WORD-EDIT-001 | Internal<br>`pdfRuns(nodes: JsonNode[], warnings: Set<string>)` |
| loadPdfFonts | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L669) | 669–681 | WORD-EDIT-001 | Internal<br>`loadPdfFonts(): Promise<Uint8Array[]>` |
| resolvePageSize | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L683) | 683–697 | WORD-EDIT-001 | Internal<br>`resolvePageSize(settings: ExportSettings): { width: number; height: number }` |
| sizes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L684) | 684–690 | WORD-EDIT-001 | Internal |
| docxPageProperties | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L699) | 699–718 | WORD-EDIT-001 | Internal<br>`docxPageProperties(settings: ExportSettings)` |
| extractNodeText | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L720) | 720–724 | WORD-EDIT-001 | Internal<br>`extractNodeText(node: JsonNode): string` |
| hexColor | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L726) | 726–734 | WORD-EDIT-001 | Internal<br>`hexColor(value: string): [number, number, number]` |
| parseEmbeddedImage | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L736) | 736–745 | WORD-EDIT-001 | Internal<br>`parseEmbeddedImage(source: unknown): { bytes: Uint8Array; type: "png" \| "jpeg" } \| undefined` |
| formatBytes | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L747) | 747–749 | WORD-EDIT-001 | Internal<br>`formatBytes(bytes: number): string` |
| handleLink | Function | [`frontend/main.tsx`](../../frontend/main.tsx#L12) | 12–21 | APP-SHELL-001 | Internal<br>`handleLink(event: MouseEvent)` |
| url | Constant/configuration | [`frontend/main.tsx`](../../frontend/main.tsx#L17) | 17–17 | APP-SHELL-001 | Internal |
| WorkspaceRouter | Function | [`frontend/main.tsx`](../../frontend/main.tsx#L23) | 23–27 | APP-SHELL-001 | Internal<br>`WorkspaceRouter()` |
| openAdjacentTab | Function | [`frontend/main.tsx`](../../frontend/main.tsx#L29) | 29–36 | APP-SHELL-001 | Internal<br>`openAdjacentTab(event: KeyboardEvent<HTMLAnchorElement>, index: number)` |
| ToolRouter | Component or function | [`frontend/main.tsx`](../../frontend/main.tsx#L38) | 38–96 | APP-SHELL-001 | Internal<br>`ToolRouter()` |
| url | Constant/configuration | [`frontend/main.tsx`](../../frontend/main.tsx#L39) | 39–39 | APP-SHELL-001 | Internal |
| openTool | Method | [`frontend/main.tsx`](../../frontend/main.tsx#L100) | 100–104 | APP-SHELL-001 | Internal<br>`openTool(tabId: string)` |
| navigate | Function | [`frontend/navigation.ts`](../../frontend/navigation.ts#L5) | 5–11 | — | Exported<br>`navigate(path: string, { replace = false } = {})` |
| url | Constant/configuration | [`frontend/navigation.ts`](../../frontend/navigation.ts#L6) | 6–6 | — | Internal |
| subscribe | Function | [`frontend/navigation.ts`](../../frontend/navigation.ts#L13) | 13–18 | — | Internal<br>`subscribe(onChange: () => void)` |
| useLocation | Function | [`frontend/navigation.ts`](../../frontend/navigation.ts#L20) | 20–22 | — | Exported<br>`useLocation()` |
| runtimeUrl | Constant/configuration | [`frontend/pdf-runtime.ts`](../../frontend/pdf-runtime.ts#L6) | 6–6 | — | Internal |
| tools | Constant/configuration | [`frontend/ToolCards.tsx`](../../frontend/ToolCards.tsx#L3) | 3–80 | APP-SHELL-001 | Exported |
| ToolCards | Component or function | [`frontend/ToolCards.tsx`](../../frontend/ToolCards.tsx#L82) | 82–96 | APP-SHELL-001 | Exported<br>`ToolCards()` |

### Static import lookup

| Importing file | Line | Module | Imported names |
|---|---:|---|---|
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L1) | 1 | `@tiptap/core` | Editor, Extension, Node, mergeAttributes |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L2) | 2 | `@tiptap/extension-color` | Color |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L3) | 3 | `@tiptap/extension-font-family` | FontFamily |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L4) | 4 | `@tiptap/extension-image` | Image |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L5) | 5 | `@tiptap/extension-paragraph` | Paragraph |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L6) | 6 | `@tiptap/starter-kit` | StarterKit |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L7) | 7 | `@tiptap/extension-table` | Table |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L8) | 8 | `@tiptap/extension-table-cell` | TableCell |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L9) | 9 | `@tiptap/extension-table-header` | TableHeader |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L10) | 10 | `@tiptap/extension-table-row` | TableRow |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L11) | 11 | `@tiptap/extension-text-align` | TextAlign |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L12) | 12 | `@tiptap/extension-text-style` | TextStyle |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L13) | 13 | `@tiptap/extension-underline` | Underline |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L14) | 14 | `@pdf-lib/fontkit` | fontkit |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L15) | 15 | `docx` | AlignmentType, Document, ExternalHyperlink, HeadingLevel, ImageRun, LevelFormat, PageOrientation, PageBreak, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L32) | 32 | `pdf-lib` | PDFDocument, rgb |
| [`frontend/main.tsx`](../../frontend/main.tsx#L1) | 1 | `react` | useLayoutEffect, useRef, KeyboardEvent |
| [`frontend/main.tsx`](../../frontend/main.tsx#L2) | 2 | `react-dom` | createPortal |
| [`frontend/main.tsx`](../../frontend/main.tsx#L3) | 3 | `react-dom/client` | createRoot |
| [`frontend/main.tsx`](../../frontend/main.tsx#L4) | 4 | `../page-routes.mjs` | pageRoutes, toolPaths |
| [`frontend/main.tsx`](../../frontend/main.tsx#L5) | 5 | `./navigation` | navigate, useLocation |
| [`frontend/main.tsx`](../../frontend/main.tsx#L6) | 6 | `./ToolCards` | ToolCards, tools |
| [`frontend/navigation.ts`](../../frontend/navigation.ts#L1) | 1 | `react` | useSyncExternalStore |
| [`frontend/pdf-runtime.ts`](../../frontend/pdf-runtime.ts#L1) | 1 | `pdfjs-dist/build/pdf.mjs` | pdfjs |
| [`frontend/pdf-runtime.ts`](../../frontend/pdf-runtime.ts#L2) | 2 | `pdf-lib` | pdfLib |
| [`frontend/pdfjs-build.d.ts`](../../frontend/pdfjs-build.d.ts#L2) | 2 | `pdfjs-dist` | side effect/dynamic |
| [`frontend/ToolCards.tsx`](../../frontend/ToolCards.tsx#L1) | 1 | `../page-routes.mjs` | toolPaths |

### HTTP route registrations

Routes are statically identified from Express `app`/`router` registrations and FastAPI decorators. Express mount prefixes are combined only where explicitly mapped; callback behavior, request/response schemas and middleware semantics still require reading the handler.

| Method | Path | Handler file | Registration / handler lines | Handler |
|---|---|---|---:|---|

<!-- SYMBOL-GROUP:frontend-routing:END -->

# KAI Studio — frontend-routing source index

<!-- SYMBOL-GROUP:frontend-routing:START -->
## frontend-routing — generated source mapping

- Last indexed: 2026-12-17
- Indexed Git Commit: `715c4cb06659269c6e4e79b424f6157cbfe630d6`
- Index Schema Version: 1
- Source Index Status: 863f295b030c1bb57348064e4deaad7273c2702f4db1e14e4792596c6c5c4919
- Files: 7; symbols: 79; imports: 27; HTTP routes: 0

### Source-file lookup

| File | Lines | Feature IDs |
|---|---:|---|
| [`frontend/app-bridge.d.ts`](../../frontend/app-bridge.d.ts) | 9 | — |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts) | 691 | WORD-EDIT-001, SHARED-EXPORT-001 |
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
| addAttributes | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L54) | 54–79 | WORD-EDIT-001 | Internal<br>`addAttributes()` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L59) | 59–59 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L60) | 60–62 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { leftIndent: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L66) | 66–66 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L67) | 67–69 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { firstLineIndent: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L73) | 73–73 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L74) | 74–76 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { spaceBefore: number })` |
| addAttributes | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L83) | 83–92 | WORD-EDIT-001 | Internal<br>`addAttributes()` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L88) | 88–88 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L89) | 89–89 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { fontSize: string \| null })` |
| parseHTML | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L99) | 99–101 | WORD-EDIT-001 | Internal<br>`parseHTML()` |
| renderHTML | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L102) | 102–104 | WORD-EDIT-001 | Internal<br>`renderHTML({ HTMLAttributes })` |
| addGlobalAttributes | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L109) | 109–136 | WORD-EDIT-001 | Internal<br>`addGlobalAttributes()` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L115) | 115–115 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L116) | 116–118 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L122) | 122–122 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L123) | 123–125 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L129) | 129–129 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L130) | 130–132 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| MountedDocumentEditor | Type | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L156) | 156–159 | WORD-EDIT-001 | Exported |
| destroy | Method signature | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L158) | 158–158 | WORD-EDIT-001 | Internal<br>`destroy(): void` |
| mountDocumentEditor | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L161) | 161–189 | WORD-EDIT-001 | Exported<br>`mountDocumentEditor(host: HTMLElement, content: JsonNode, onUpdate: (document: JsonNode) => void): MountedDocumentEditor` |
| onUpdate | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L180) | 180–180 | WORD-EDIT-001 | Internal<br>`onUpdate({ editor: current })` |
| destroy | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L184) | 184–187 | WORD-EDIT-001 | Internal<br>`destroy()` |
| setDocumentEditorFontSize | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L191) | 191–193 | WORD-EDIT-001 | Exported<br>`setDocumentEditorFontSize(editor: Editor, fontSize: string): void` |
| changeDocumentIndent | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L195) | 195–198 | WORD-EDIT-001 | Exported<br>`changeDocumentIndent(editor: Editor, delta: number): void` |
| findAndReplaceDocumentText | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L200) | 200–219 | WORD-EDIT-001 | Exported<br>`findAndReplaceDocumentText(editor: Editor, search: string, replacement: string): number` |
| exportStructuredDocx | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L221) | 221–249 | WORD-EDIT-001, SHARED-EXPORT-001 | Exported<br>`exportStructuredDocx(documentModel: JsonNode, settings: ExportSettings = {}): Promise<{ blob: Blob; warnings: string[] }>` |
| validateDocxPackage | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L251) | 251–292 | WORD-EDIT-001 | Internal<br>`validateDocxPackage(blob: Blob): Promise<void>` |
| bytes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L252) | 252–252 | WORD-EDIT-001 | Internal |
| entryCount | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L263) | 263–263 | WORD-EDIT-001 | Internal |
| docxBlocks | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L294) | 294–362 | WORD-EDIT-001 | Internal<br>`docxBlocks(node: JsonNode, warnings: Set<string>): Array<DocxParagraph \| DocxTable>` |
| options | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L301) | 301–313 | WORD-EDIT-001 | Internal |
| options | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L319) | 319–324 | WORD-EDIT-001 | Internal |
| docxInlineRuns | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L364) | 364–392 | WORD-EDIT-001 | Internal<br>`docxInlineRuns(nodes: JsonNode[], warnings: Set<string>): Array<TextRun \| ExternalHyperlink>` |
| docxAlignment | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L394) | 394–399 | WORD-EDIT-001 | Internal<br>`docxAlignment(value: unknown): (typeof AlignmentType)[keyof typeof AlignmentType] \| undefined` |
| exportStructuredPdf | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L401) | 401–588 | WORD-EDIT-001, SHARED-EXPORT-001 | Exported<br>`exportStructuredPdf(documentModel: JsonNode, settings: ExportSettings): Promise<{ blob: Blob; warnings: string[]; pageCount: number; sizeBytes: number; targetBytes: number; targetA` |
| fontBytes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L415) | 415–415 | WORD-EDIT-001 | Internal |
| addPage | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L425) | 425–429 | WORD-EDIT-001 | Internal<br>`addPage()` |
| ensureHeight | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L430) | 430–432 | WORD-EDIT-001 | Internal<br>`ensureHeight(height: number)` |
| drawParagraph | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L433) | 433–497 | WORD-EDIT-001 | Internal<br>`drawParagraph(node: JsonNode)` |
| measure | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L444) | 444–445 | WORD-EDIT-001 | Internal<br>`measure(token: (typeof tokens)[number])` |
| flush | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L446) | 446–450 | WORD-EDIT-001 | Internal<br>`flush()` |
| characterToken | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L460) | 460–460 | WORD-EDIT-001 | Internal |
| drawNode | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L499) | 499–562 | WORD-EDIT-001 | Internal<br>`drawNode(node: JsonNode): Promise<void>` |
| bytes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L571) | 571–571 | WORD-EDIT-001 | Internal |
| targetBytes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L574) | 574–574 | WORD-EDIT-001 | Internal |
| pdfRuns | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L590) | 590–608 | WORD-EDIT-001 | Internal<br>`pdfRuns(nodes: JsonNode[], warnings: Set<string>)` |
| loadPdfFonts | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L610) | 610–622 | WORD-EDIT-001 | Internal<br>`loadPdfFonts(): Promise<Uint8Array[]>` |
| resolvePageSize | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L624) | 624–638 | WORD-EDIT-001 | Internal<br>`resolvePageSize(settings: ExportSettings): { width: number; height: number }` |
| sizes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L625) | 625–631 | WORD-EDIT-001 | Internal |
| docxPageProperties | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L640) | 640–659 | WORD-EDIT-001 | Internal<br>`docxPageProperties(settings: ExportSettings)` |
| extractNodeText | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L661) | 661–665 | WORD-EDIT-001 | Internal<br>`extractNodeText(node: JsonNode): string` |
| hexColor | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L667) | 667–675 | WORD-EDIT-001 | Internal<br>`hexColor(value: string): [number, number, number]` |
| parseEmbeddedImage | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L677) | 677–686 | WORD-EDIT-001 | Internal<br>`parseEmbeddedImage(source: unknown): { bytes: Uint8Array; type: "png" \| "jpeg" } \| undefined` |
| formatBytes | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L688) | 688–690 | WORD-EDIT-001 | Internal<br>`formatBytes(bytes: number): string` |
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

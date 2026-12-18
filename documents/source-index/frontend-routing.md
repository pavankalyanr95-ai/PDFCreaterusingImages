# KAI Studio — frontend-routing source index

<!-- SYMBOL-GROUP:frontend-routing:START -->
## frontend-routing — generated source mapping

- Last indexed: 2026-12-17
- Indexed Git Commit: `d54094928ab460399d8b0e78fb0b1d3ff92e0647`
- Index Schema Version: 1
- Source Index Status: 95b342771a570e5000eeb90720ca91e7cfbe372d9fc97ac85d38de8da5c7cb21
- Files: 7; symbols: 102; imports: 27; HTTP routes: 0

### Source-file lookup

| File | Lines | Feature IDs |
|---|---:|---|
| [`frontend/app-bridge.d.ts`](../../frontend/app-bridge.d.ts) | 9 | — |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts) | 896 | WORD-EDIT-001, SHARED-EXPORT-001 |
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
| ExportSettings | Type | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L42) | 42–81 | WORD-EDIT-001, SHARED-EXPORT-001 | Exported |
| addAttributes | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L84) | 84–147 | WORD-EDIT-001 | Internal<br>`addAttributes()` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L89) | 89–89 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L90) | 90–92 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { leftIndent: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L96) | 96–96 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L97) | 97–99 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { firstLineIndent: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L103) | 103–103 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L104) | 104–106 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { spaceBefore: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L110) | 110–110 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L111) | 111–113 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { spaceAfter: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L117) | 117–117 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L118) | 118–123 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { lineSpacing: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L127) | 127–127 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L128) | 128–130 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { listMarker: string \| null })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L134) | 134–134 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L135) | 135–137 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { sourcePage: number \| null })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L141) | 141–141 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L142) | 142–144 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { id: string \| null })` |
| addAttributes | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L151) | 151–177 | WORD-EDIT-001 | Internal<br>`addAttributes()` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L156) | 156–156 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L157) | 157–157 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { fontSize: string \| null })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L161) | 161–161 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L162) | 162–164 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { fontResourceId: string \| null })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L168) | 168–168 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L169) | 169–174 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { fontWeight: number \| null })` |
| parseHTML | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L184) | 184–186 | WORD-EDIT-001 | Internal<br>`parseHTML()` |
| renderHTML | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L187) | 187–189 | WORD-EDIT-001 | Internal<br>`renderHTML({ HTMLAttributes })` |
| addGlobalAttributes | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L194) | 194–240 | WORD-EDIT-001 | Internal<br>`addGlobalAttributes()` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L200) | 200–200 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L201) | 201–203 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L207) | 207–207 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L208) | 208–210 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L214) | 214–214 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L215) | 215–217 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L221) | 221–221 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L222) | 222–224 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L228) | 228–228 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L229) | 229–229 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L233) | 233–233 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L234) | 234–236 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| MountedDocumentEditor | Type | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L260) | 260–263 | WORD-EDIT-001 | Exported |
| destroy | Method signature | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L262) | 262–262 | WORD-EDIT-001 | Internal<br>`destroy(): void` |
| mountDocumentEditor | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L265) | 265–293 | WORD-EDIT-001 | Exported<br>`mountDocumentEditor(host: HTMLElement, content: JsonNode, onUpdate: (document: JsonNode) => void): MountedDocumentEditor` |
| onUpdate | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L284) | 284–284 | WORD-EDIT-001 | Internal<br>`onUpdate({ editor: current })` |
| destroy | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L288) | 288–291 | WORD-EDIT-001 | Internal<br>`destroy()` |
| setDocumentEditorFontSize | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L295) | 295–297 | WORD-EDIT-001 | Exported<br>`setDocumentEditorFontSize(editor: Editor, fontSize: string): void` |
| changeDocumentIndent | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L299) | 299–302 | WORD-EDIT-001 | Exported<br>`changeDocumentIndent(editor: Editor, delta: number): void` |
| findAndReplaceDocumentText | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L304) | 304–323 | WORD-EDIT-001 | Exported<br>`findAndReplaceDocumentText(editor: Editor, search: string, replacement: string): number` |
| exportStructuredDocx | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L325) | 325–353 | WORD-EDIT-001, SHARED-EXPORT-001 | Exported<br>`exportStructuredDocx(documentModel: JsonNode, settings: ExportSettings = {}): Promise<{ blob: Blob; warnings: string[] }>` |
| validateDocxPackage | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L355) | 355–396 | WORD-EDIT-001 | Internal<br>`validateDocxPackage(blob: Blob): Promise<void>` |
| bytes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L356) | 356–356 | WORD-EDIT-001 | Internal |
| entryCount | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L367) | 367–367 | WORD-EDIT-001 | Internal |
| docxBlocks | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L398) | 398–470 | WORD-EDIT-001 | Internal<br>`docxBlocks(node: JsonNode, warnings: Set<string>): Array<DocxParagraph \| DocxTable>` |
| options | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L405) | 405–421 | WORD-EDIT-001 | Internal |
| options | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L427) | 427–432 | WORD-EDIT-001 | Internal |
| docxInlineRuns | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L472) | 472–500 | WORD-EDIT-001 | Internal<br>`docxInlineRuns(nodes: JsonNode[], warnings: Set<string>): Array<TextRun \| ExternalHyperlink>` |
| docxAlignment | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L502) | 502–507 | WORD-EDIT-001 | Internal<br>`docxAlignment(value: unknown): (typeof AlignmentType)[keyof typeof AlignmentType] \| undefined` |
| exportStructuredPdf | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L509) | 509–769 | WORD-EDIT-001, SHARED-EXPORT-001 | Exported<br>`exportStructuredPdf(documentModel: JsonNode, settings: ExportSettings): Promise<{ blob: Blob; warnings: string[]; pageCount: number; sizeBytes: number; targetBytes: number; targetA` |
| fontBytes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L523) | 523–523 | WORD-EDIT-001 | Internal |
| fontForToken | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L526) | 526–593 | WORD-EDIT-001 | Internal<br>`fontForToken(token: ReturnType<typeof pdfRuns>[number])` |
| addPage | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L602) | 602–606 | WORD-EDIT-001 | Internal<br>`addPage()` |
| ensureHeight | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L607) | 607–609 | WORD-EDIT-001 | Internal<br>`ensureHeight(height: number)` |
| drawParagraph | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L610) | 610–678 | WORD-EDIT-001 | Internal<br>`drawParagraph(node: JsonNode)` |
| measure | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L625) | 625–625 | WORD-EDIT-001 | Internal<br>`measure(token: (typeof tokens)[number])` |
| flush | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L626) | 626–630 | WORD-EDIT-001 | Internal<br>`flush()` |
| characterToken | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L640) | 640–640 | WORD-EDIT-001 | Internal |
| drawNode | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L680) | 680–743 | WORD-EDIT-001 | Internal<br>`drawNode(node: JsonNode): Promise<void>` |
| bytes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L752) | 752–752 | WORD-EDIT-001 | Internal |
| targetBytes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L755) | 755–755 | WORD-EDIT-001 | Internal |
| pdfRuns | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L771) | 771–792 | WORD-EDIT-001 | Internal<br>`pdfRuns(nodes: JsonNode[], warnings: Set<string>)` |
| getPdfStandardFont | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L794) | 794–813 | WORD-EDIT-001 | Internal<br>`getPdfStandardFont(postScriptName: string \| undefined)` |
| standardNames | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L796) | 796–809 | WORD-EDIT-001 | Internal |
| loadPdfFonts | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L815) | 815–827 | WORD-EDIT-001 | Internal<br>`loadPdfFonts(): Promise<Uint8Array[]>` |
| resolvePageSize | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L829) | 829–843 | WORD-EDIT-001 | Internal<br>`resolvePageSize(settings: ExportSettings): { width: number; height: number }` |
| sizes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L830) | 830–836 | WORD-EDIT-001 | Internal |
| docxPageProperties | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L845) | 845–864 | WORD-EDIT-001 | Internal<br>`docxPageProperties(settings: ExportSettings)` |
| extractNodeText | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L866) | 866–870 | WORD-EDIT-001 | Internal<br>`extractNodeText(node: JsonNode): string` |
| hexColor | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L872) | 872–880 | WORD-EDIT-001 | Internal<br>`hexColor(value: string): [number, number, number]` |
| parseEmbeddedImage | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L882) | 882–891 | WORD-EDIT-001 | Internal<br>`parseEmbeddedImage(source: unknown): { bytes: Uint8Array; type: "png" \| "jpeg" } \| undefined` |
| formatBytes | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L893) | 893–895 | WORD-EDIT-001 | Internal<br>`formatBytes(bytes: number): string` |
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
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L32) | 32 | `pdf-lib` | PDFDocument, rgb, StandardFonts |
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

# KAI Studio — frontend-routing source index

<!-- SYMBOL-GROUP:frontend-routing:START -->
## frontend-routing — generated source mapping

- Last indexed: 2026-12-18
- Indexed Git Commit: `667aeff9e6fd24c4572667c97a8e73d9a308711d`
- Index Schema Version: 1
- Source Index Status: 755ed651f01e40be6a0510b040fade239a1e7a329c221e1bbd7ba4dde49267a1
- Files: 7; symbols: 102; imports: 27; HTTP routes: 0

### Source-file lookup

| File | Lines | Feature IDs |
|---|---:|---|
| [`frontend/app-bridge.d.ts`](../../frontend/app-bridge.d.ts) | 9 | — |
| [`frontend/document-editor.ts`](../../frontend/document-editor.ts) | 903 | WORD-EDIT-001, SHARED-EXPORT-001 |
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
| ExportSettings | Type | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L42) | 42–85 | WORD-EDIT-001, SHARED-EXPORT-001 | Exported |
| addAttributes | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L88) | 88–151 | WORD-EDIT-001 | Internal<br>`addAttributes()` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L93) | 93–93 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L94) | 94–96 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { leftIndent: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L100) | 100–100 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L101) | 101–103 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { firstLineIndent: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L107) | 107–107 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L108) | 108–110 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { spaceBefore: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L114) | 114–114 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L115) | 115–117 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { spaceAfter: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L121) | 121–121 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L122) | 122–127 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { lineSpacing: number })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L131) | 131–131 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L132) | 132–134 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { listMarker: string \| null })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L138) | 138–138 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L139) | 139–141 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { sourcePage: number \| null })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L145) | 145–145 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L146) | 146–148 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { id: string \| null })` |
| addAttributes | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L155) | 155–181 | WORD-EDIT-001 | Internal<br>`addAttributes()` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L160) | 160–160 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L161) | 161–161 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { fontSize: string \| null })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L165) | 165–165 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L166) | 166–168 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { fontResourceId: string \| null })` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L172) | 172–172 | WORD-EDIT-001 | Internal<br>`parseHTML(element: HTMLElement)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L173) | 173–178 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes: { fontWeight: number \| null })` |
| parseHTML | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L188) | 188–190 | WORD-EDIT-001 | Internal<br>`parseHTML()` |
| renderHTML | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L191) | 191–193 | WORD-EDIT-001 | Internal<br>`renderHTML({ HTMLAttributes })` |
| addGlobalAttributes | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L198) | 198–244 | WORD-EDIT-001 | Internal<br>`addGlobalAttributes()` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L204) | 204–204 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L205) | 205–207 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L211) | 211–211 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L212) | 212–214 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L218) | 218–218 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L219) | 219–221 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L225) | 225–225 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L226) | 226–228 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L232) | 232–232 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L233) | 233–233 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| parseHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L237) | 237–237 | WORD-EDIT-001 | Internal<br>`parseHTML(element)` |
| renderHTML | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L238) | 238–240 | WORD-EDIT-001 | Internal<br>`renderHTML(attributes)` |
| MountedDocumentEditor | Type | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L264) | 264–267 | WORD-EDIT-001 | Exported |
| destroy | Method signature | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L266) | 266–266 | WORD-EDIT-001 | Internal<br>`destroy(): void` |
| mountDocumentEditor | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L269) | 269–298 | WORD-EDIT-001 | Exported<br>`mountDocumentEditor(host: HTMLElement, content: JsonNode, onUpdate: (document: JsonNode) => void): MountedDocumentEditor` |
| onUpdate | Function property | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L289) | 289–289 | WORD-EDIT-001 | Internal<br>`onUpdate({ editor: current })` |
| destroy | Method | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L293) | 293–296 | WORD-EDIT-001 | Internal<br>`destroy()` |
| setDocumentEditorFontSize | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L300) | 300–302 | WORD-EDIT-001 | Exported<br>`setDocumentEditorFontSize(editor: Editor, fontSize: string): void` |
| changeDocumentIndent | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L304) | 304–307 | WORD-EDIT-001 | Exported<br>`changeDocumentIndent(editor: Editor, delta: number): void` |
| findAndReplaceDocumentText | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L309) | 309–328 | WORD-EDIT-001 | Exported<br>`findAndReplaceDocumentText(editor: Editor, search: string, replacement: string): number` |
| exportStructuredDocx | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L330) | 330–358 | WORD-EDIT-001, SHARED-EXPORT-001 | Exported<br>`exportStructuredDocx(documentModel: JsonNode, settings: ExportSettings = {}): Promise<{ blob: Blob; warnings: string[] }>` |
| validateDocxPackage | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L360) | 360–401 | WORD-EDIT-001 | Internal<br>`validateDocxPackage(blob: Blob): Promise<void>` |
| bytes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L361) | 361–361 | WORD-EDIT-001 | Internal |
| entryCount | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L372) | 372–372 | WORD-EDIT-001 | Internal |
| docxBlocks | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L403) | 403–475 | WORD-EDIT-001 | Internal<br>`docxBlocks(node: JsonNode, warnings: Set<string>): Array<DocxParagraph \| DocxTable>` |
| options | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L410) | 410–426 | WORD-EDIT-001 | Internal |
| options | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L432) | 432–437 | WORD-EDIT-001 | Internal |
| docxInlineRuns | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L477) | 477–505 | WORD-EDIT-001 | Internal<br>`docxInlineRuns(nodes: JsonNode[], warnings: Set<string>): Array<TextRun \| ExternalHyperlink>` |
| docxAlignment | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L507) | 507–512 | WORD-EDIT-001 | Internal<br>`docxAlignment(value: unknown): (typeof AlignmentType)[keyof typeof AlignmentType] \| undefined` |
| exportStructuredPdf | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L514) | 514–776 | WORD-EDIT-001, SHARED-EXPORT-001 | Exported<br>`exportStructuredPdf(documentModel: JsonNode, settings: ExportSettings): Promise<{ blob: Blob; warnings: string[]; pageCount: number; sizeBytes: number; targetBytes: number; targetA` |
| fontBytes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L528) | 528–528 | WORD-EDIT-001 | Internal |
| fontForToken | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L531) | 531–600 | WORD-EDIT-001 | Internal<br>`fontForToken(token: ReturnType<typeof pdfRuns>[number])` |
| addPage | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L609) | 609–613 | WORD-EDIT-001 | Internal<br>`addPage()` |
| ensureHeight | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L614) | 614–616 | WORD-EDIT-001 | Internal<br>`ensureHeight(height: number)` |
| drawParagraph | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L617) | 617–685 | WORD-EDIT-001 | Internal<br>`drawParagraph(node: JsonNode)` |
| measure | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L632) | 632–632 | WORD-EDIT-001 | Internal<br>`measure(token: (typeof tokens)[number])` |
| flush | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L633) | 633–637 | WORD-EDIT-001 | Internal<br>`flush()` |
| characterToken | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L647) | 647–647 | WORD-EDIT-001 | Internal |
| drawNode | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L687) | 687–750 | WORD-EDIT-001 | Internal<br>`drawNode(node: JsonNode): Promise<void>` |
| bytes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L759) | 759–759 | WORD-EDIT-001 | Internal |
| targetBytes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L762) | 762–762 | WORD-EDIT-001 | Internal |
| pdfRuns | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L778) | 778–799 | WORD-EDIT-001 | Internal<br>`pdfRuns(nodes: JsonNode[], warnings: Set<string>)` |
| getPdfStandardFont | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L801) | 801–820 | WORD-EDIT-001 | Internal<br>`getPdfStandardFont(postScriptName: string \| undefined)` |
| standardNames | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L803) | 803–816 | WORD-EDIT-001 | Internal |
| loadPdfFonts | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L822) | 822–834 | WORD-EDIT-001 | Internal<br>`loadPdfFonts(): Promise<Uint8Array[]>` |
| resolvePageSize | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L836) | 836–850 | WORD-EDIT-001 | Internal<br>`resolvePageSize(settings: ExportSettings): { width: number; height: number }` |
| sizes | Constant/configuration | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L837) | 837–843 | WORD-EDIT-001 | Internal |
| docxPageProperties | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L852) | 852–871 | WORD-EDIT-001 | Internal<br>`docxPageProperties(settings: ExportSettings)` |
| extractNodeText | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L873) | 873–877 | WORD-EDIT-001 | Internal<br>`extractNodeText(node: JsonNode): string` |
| hexColor | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L879) | 879–887 | WORD-EDIT-001 | Internal<br>`hexColor(value: string): [number, number, number]` |
| parseEmbeddedImage | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L889) | 889–898 | WORD-EDIT-001 | Internal<br>`parseEmbeddedImage(source: unknown): { bytes: Uint8Array; type: "png" \| "jpeg" } \| undefined` |
| formatBytes | Function | [`frontend/document-editor.ts`](../../frontend/document-editor.ts#L900) | 900–902 | WORD-EDIT-001 | Internal<br>`formatBytes(bytes: number): string` |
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

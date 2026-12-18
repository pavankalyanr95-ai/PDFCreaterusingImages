import { Editor, Extension, Node, mergeAttributes } from "@tiptap/core";
import Color from "@tiptap/extension-color";
import FontFamily from "@tiptap/extension-font-family";
import Image from "@tiptap/extension-image";
import Paragraph from "@tiptap/extension-paragraph";
import StarterKit from "@tiptap/starter-kit";
import { Table } from "@tiptap/extension-table";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import TableRow from "@tiptap/extension-table-row";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import Underline from "@tiptap/extension-underline";
import fontkit from "@pdf-lib/fontkit";
import {
  AlignmentType,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  ImageRun,
  LevelFormat,
  PageOrientation,
  PageBreak,
  Packer,
  Paragraph as DocxParagraph,
  Table as DocxTable,
  TableCell as DocxTableCell,
  TableRow as DocxTableRow,
  TextRun,
  WidthType
} from "docx";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

type JsonNode = {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: Array<{ type?: string; attrs?: Record<string, unknown> }>;
  content?: JsonNode[];
};

export type ExportSettings = {
  pageSetup?: {
    width?: number;
    height?: number;
    margins?: { top?: number; right?: number; bottom?: number; left?: number };
  };
  paperSize?: string;
  orientation?: string;
  targetBytes?: number;
  pdfFontResources?: Record<string, {
    family?: string;
    editorFamily?: string;
    fullName?: string;
    postScriptName?: string;
    weight?: number;
    italic?: boolean;
    bytes?: Uint8Array;
    embeddingPermissions?: {
      restricted?: boolean;
      bitmapOnly?: boolean;
      previewAndPrint?: boolean;
      editable?: boolean;
      noSubsetting?: boolean;
    };
  }>;
  registeredPdfFonts?: Record<string, {
    family?: string;
    editorFamily?: string;
    fullName?: string;
    postScriptName?: string;
    weight?: number;
    italic?: boolean;
    standardFont?: string;
    fallbackNotice?: string;
    bytes?: Uint8Array;
    embeddingPermissions?: {
      restricted?: boolean;
      bitmapOnly?: boolean;
      previewAndPrint?: boolean;
      editable?: boolean;
      noSubsetting?: boolean;
    };
  }>;
};

const LayoutParagraph = Paragraph.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      leftIndent: {
        default: 0,
        parseHTML: (element: HTMLElement) => Number(element.getAttribute("data-left-indent")) || 0,
        renderHTML: (attributes: { leftIndent: number }) => attributes.leftIndent
          ? { "data-left-indent": String(attributes.leftIndent), style: `margin-left:${attributes.leftIndent}pt` }
          : {}
      },
      firstLineIndent: {
        default: 0,
        parseHTML: (element: HTMLElement) => Number(element.getAttribute("data-first-line-indent")) || 0,
        renderHTML: (attributes: { firstLineIndent: number }) => attributes.firstLineIndent
          ? { "data-first-line-indent": String(attributes.firstLineIndent), style: `text-indent:${attributes.firstLineIndent}pt` }
          : {}
      },
      spaceBefore: {
        default: 0,
        parseHTML: (element: HTMLElement) => Number(element.getAttribute("data-space-before")) || 0,
        renderHTML: (attributes: { spaceBefore: number }) => attributes.spaceBefore
          ? { "data-space-before": String(attributes.spaceBefore), style: `margin-top:${attributes.spaceBefore}pt` }
          : {}
      },
      spaceAfter: {
        default: 0,
        parseHTML: (element: HTMLElement) => Number(element.getAttribute("data-space-after")) || 0,
        renderHTML: (attributes: { spaceAfter: number }) => attributes.spaceAfter
          ? { "data-space-after": String(attributes.spaceAfter), style: `margin-bottom:${attributes.spaceAfter}pt` }
          : {}
      },
      lineSpacing: {
        default: 1.4,
        parseHTML: (element: HTMLElement) => Number(element.getAttribute("data-line-spacing")) || 1.4,
        renderHTML: (attributes: { lineSpacing: number }) => attributes.lineSpacing !== 1.4
          ? {
            "data-line-spacing": String(attributes.lineSpacing),
            style: `line-height:${attributes.lineSpacing}`
          }
          : {}
      },
      listMarker: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("data-list-marker"),
        renderHTML: (attributes: { listMarker: string | null }) => attributes.listMarker
          ? { "data-list-marker": attributes.listMarker }
          : {}
      },
      sourcePage: {
        default: null,
        parseHTML: (element: HTMLElement) => Number(element.getAttribute("data-source-page")) || null,
        renderHTML: (attributes: { sourcePage: number | null }) => attributes.sourcePage
          ? { "data-source-page": String(attributes.sourcePage) }
          : {}
      },
      id: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("data-section-id"),
        renderHTML: (attributes: { id: string | null }) => attributes.id
          ? { "data-section-id": attributes.id }
          : {}
      }
    };
  }
});

const StyledText = TextStyle.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      fontSize: {
        default: null,
        parseHTML: (element: HTMLElement) => element.style.fontSize || null,
        renderHTML: (attributes: { fontSize: string | null }) => attributes.fontSize ? { style: `font-size:${attributes.fontSize}` } : {}
      },
      fontResourceId: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("data-font-resource"),
        renderHTML: (attributes: { fontResourceId: string | null }) => attributes.fontResourceId
          ? { "data-font-resource": attributes.fontResourceId }
          : {}
      },
      fontWeight: {
        default: null,
        parseHTML: (element: HTMLElement) => Number(element.getAttribute("data-font-weight")) || null,
        renderHTML: (attributes: { fontWeight: number | null }) => attributes.fontWeight
          ? {
            "data-font-weight": String(attributes.fontWeight),
            style: `font-weight:${attributes.fontWeight}`
          }
          : {}
      }
    };
  }
});

const PageBreakNode = Node.create({
  name: "pageBreak",
  group: "block",
  atom: true,
  parseHTML() {
    return [{ tag: 'div[data-page-break="true"]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-page-break": "true", class: "kai-page-break" })];
  }
});

const DocumentAttributes = Extension.create({
  name: "kaiDocumentAttributes",
  addGlobalAttributes() {
    return [{
      types: ["paragraph", "heading"],
      attributes: {
        leftIndent: {
          default: 0,
          parseHTML: (element) => Number(element.getAttribute("data-left-indent")) || 0,
          renderHTML: (attributes) => attributes.leftIndent
            ? { "data-left-indent": String(attributes.leftIndent) }
            : {}
        },
        firstLineIndent: {
          default: 0,
          parseHTML: (element) => Number(element.getAttribute("data-first-line-indent")) || 0,
          renderHTML: (attributes) => attributes.firstLineIndent
            ? { "data-first-line-indent": String(attributes.firstLineIndent) }
            : {}
        },
        spaceAfter: {
          default: 0,
          parseHTML: (element) => Number(element.getAttribute("data-space-after")) || 0,
          renderHTML: (attributes) => attributes.spaceAfter
            ? { "data-space-after": String(attributes.spaceAfter) }
            : {}
        },
        sourcePage: {
          default: null,
          parseHTML: (element) => Number(element.getAttribute("data-source-page")) || null,
          renderHTML: (attributes) => attributes.sourcePage
            ? { "data-source-page": String(attributes.sourcePage) }
            : {}
        },
        id: {
          default: null,
          parseHTML: (element) => element.getAttribute("data-section-id"),
          renderHTML: (attributes) => attributes.id ? { "data-section-id": attributes.id } : {}
        },
        spaceBefore: {
          default: 0,
          parseHTML: (element) => Number(element.getAttribute("data-space-before")) || 0,
          renderHTML: (attributes) => attributes.spaceBefore
            ? { "data-space-before": String(attributes.spaceBefore) }
            : {}
        }
      }
    }];
  }
});

const editorExtensions = [
  StarterKit.configure({ paragraph: false, trailingNode: false }),
  LayoutParagraph,
  StyledText,
  Color,
  FontFamily,
  Underline,
  TextAlign.configure({ types: ["heading", "paragraph"] }),
  Image.configure({ inline: false, allowBase64: true }),
  Table.configure({ resizable: true }),
  TableRow,
  TableHeader,
  TableCell,
  PageBreakNode,
  DocumentAttributes
];

export type MountedDocumentEditor = {
  editor: Editor;
  destroy(): void;
};

export function mountDocumentEditor(
  host: HTMLElement,
  content: JsonNode,
  onUpdate: (document: JsonNode) => void
): MountedDocumentEditor {
  host.replaceChildren();
  const editor = new Editor({
    element: host,
    extensions: editorExtensions,
    content: content as never,
    editorProps: {
      attributes: {
        class: "kai-structured-document",
        style: "font-synthesis: none",
        role: "textbox",
        "aria-label": "Editable reconstructed document",
        "aria-multiline": "true",
        spellcheck: "true"
      }
    },
    onUpdate: ({ editor: current }) => onUpdate(current.getJSON() as JsonNode)
  });
  return {
    editor,
    destroy() {
      editor.destroy();
      host.replaceChildren();
    }
  };
}

export function setDocumentEditorFontSize(editor: Editor, fontSize: string): void {
  editor.chain().focus().setMark("textStyle", { fontSize }).run();
}

export function changeDocumentIndent(editor: Editor, delta: number): void {
  const current = Number(editor.getAttributes("paragraph").leftIndent) || 0;
  editor.chain().focus().updateAttributes("paragraph", { leftIndent: Math.max(0, current + delta) }).run();
}

export function findAndReplaceDocumentText(editor: Editor, search: string, replacement: string): number {
  const needle = search.trim();
  if (!needle) return 0;
  const matches: Array<{ from: number; to: number }> = [];
  editor.state.doc.descendants((node, position) => {
    if (!node.isText || !node.text) return;
    let start = 0;
    while (true) {
      const index = node.text.indexOf(needle, start);
      if (index < 0) break;
      matches.push({ from: position + index, to: position + index + needle.length });
      start = index + needle.length;
    }
  });
  if (!matches.length) return 0;
  const transaction = editor.state.tr;
  for (const match of matches.reverse()) transaction.insertText(replacement, match.from, match.to);
  editor.view.dispatch(transaction);
  return matches.length;
}

export async function exportStructuredDocx(
  documentModel: JsonNode,
  settings: ExportSettings = {}
): Promise<{ blob: Blob; warnings: string[] }> {
  const warnings = new Set<string>();
  const children = (documentModel.content ?? []).flatMap((node) => docxBlocks(node, warnings));
  const document = new Document({
    numbering: {
      config: [{
        reference: "kai-numbered",
        levels: [{
          level: 0,
          format: LevelFormat.DECIMAL,
          text: "%1.",
          alignment: AlignmentType.START,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      }]
    },
    sections: [{
      properties: docxPageProperties(settings),
      children: children.length ? children : [new DocxParagraph({ children: [] })]
    }]
  });
  const blob = await Packer.toBlob(document);
  if (!blob.size) throw new Error("DOCX generation returned an empty file.");
  await validateDocxPackage(blob);
  return { blob, warnings: [...warnings] };
}

async function validateDocxPackage(blob: Blob): Promise<void> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const minEocdOffset = Math.max(0, bytes.length - 22 - 65535);
  let eocdOffset = -1;
  for (let offset = bytes.length - 22; offset >= minEocdOffset; offset -= 1) {
    if (view.getUint32(offset, true) === 0x06054b50) {
      eocdOffset = offset;
      break;
    }
  }
  if (eocdOffset < 0) throw new Error("Generated DOCX is not a valid ZIP package.");
  const entryCount = view.getUint16(eocdOffset + 10, true);
  const directorySize = view.getUint32(eocdOffset + 12, true);
  const directoryOffset = view.getUint32(eocdOffset + 16, true);
  if (directoryOffset + directorySize > eocdOffset) {
    throw new Error("Generated DOCX has an invalid ZIP directory.");
  }
  const decoder = new TextDecoder();
  const names = new Set<string>();
  let offset = directoryOffset;
  for (let index = 0; index < entryCount; index += 1) {
    if (offset + 46 > directoryOffset + directorySize || view.getUint32(offset, true) !== 0x02014b50) {
      throw new Error("Generated DOCX contains a malformed ZIP directory entry.");
    }
    const compressedSize = view.getUint32(offset + 20, true);
    const uncompressedSize = view.getUint32(offset + 24, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const nameStart = offset + 46;
    const nextOffset = nameStart + nameLength + extraLength + commentLength;
    if (nextOffset > directoryOffset + directorySize || compressedSize === 0 || uncompressedSize === 0) {
      throw new Error("Generated DOCX contains an invalid or empty ZIP entry.");
    }
    names.add(decoder.decode(bytes.subarray(nameStart, nameStart + nameLength)));
    offset = nextOffset;
  }
  if (!names.has("[Content_Types].xml") || !names.has("word/document.xml")) {
    throw new Error("Generated DOCX is missing required Office document parts.");
  }
}

function docxBlocks(node: JsonNode, warnings: Set<string>): Array<DocxParagraph | DocxTable> {
  if (node.type === "paragraph" || node.type === "heading") {
    const attrs = node.attrs ?? {};
    const runs = docxInlineRuns(node.content ?? [], warnings);
    const headingLevel = Number(attrs.level) === 1 ? HeadingLevel.HEADING_1
      : Number(attrs.level) === 2 ? HeadingLevel.HEADING_2
        : Number(attrs.level) === 3 ? HeadingLevel.HEADING_3 : undefined;
    const options: ConstructorParameters<typeof DocxParagraph>[0] = {
      children: runs,
      alignment: docxAlignment(attrs.textAlign),
      indent: {
        left: Math.round(Number(attrs.leftIndent ?? 0) * 20),
        firstLine: Math.round(Number(attrs.firstLineIndent ?? 0) * 20)
      },
      spacing: {
        before: Math.round(Number(attrs.spaceBefore ?? 0) * 20),
        after: Math.round(Number(attrs.spaceAfter ?? 0) * 20),
        line: Number.isFinite(Number(attrs.lineSpacing)) ? Math.round(Number(attrs.lineSpacing) * 240) : undefined
      },
      ...(headingLevel ? { heading: headingLevel } : {}),
      ...(typeof attrs.listMarker === "string"
        ? { numbering: { reference: "kai-numbered", level: Math.min(8, Math.max(0, Number(attrs.listLevel) || 0)) } }
        : {})
    };
    return [new DocxParagraph(options)];
  }
  if (node.type === "bulletList" || node.type === "orderedList") {
    return (node.content ?? []).flatMap((item) => (item.content ?? []).flatMap((child) => {
      if (child.type !== "paragraph" && child.type !== "heading") return docxBlocks(child, warnings);
      const options: ConstructorParameters<typeof DocxParagraph>[0] = {
        children: docxInlineRuns(child.content ?? [], warnings),
        ...(node.type === "bulletList"
          ? { bullet: { indent: 360, level: 0 } }
          : { numbering: { reference: "kai-numbered", level: 0 } })
      };
      return [new DocxParagraph(options)];
    }));
  }
  if (node.type === "table") {
    const rows = (node.content ?? []).map((row) => new DocxTableRow({
      children: (row.content ?? []).map((cell) => {
        const paragraphs = (cell.content ?? []).flatMap((child) => docxBlocks(child, warnings))
          .filter((block): block is DocxParagraph => block instanceof DocxParagraph);
        return new DocxTableCell({
          children: paragraphs.length ? paragraphs : [new DocxParagraph({ children: [] })],
          width: { size: 100, type: WidthType.PERCENTAGE }
        });
      })
    }));
    return rows.length ? [new DocxTable({ rows })] : [];
  }
  if (node.type === "pageBreak") return [new DocxParagraph({ children: [new PageBreak()] })];
  if (node.type === "image") {
    const image = parseEmbeddedImage(node.attrs?.src);
    if (!image) {
      warnings.add("An image could not be embedded in DOCX because only embedded PNG and JPEG data is supported.");
      return [];
    }
    const width = Math.max(1, Number(node.attrs?.width) || 480);
    const height = Math.max(1, Number(node.attrs?.height) || 320);
    const scale = Math.min(1, 600 / width, 600 / height);
    return [new DocxParagraph({
      children: [new ImageRun({
        data: image.bytes,
        type: image.type === "png" ? "png" : "jpg",
        transformation: { width: Math.round(width * scale), height: Math.round(height * scale) },
        altText: { name: String(node.attrs?.alt ?? "Inserted image") }
      })]
    })];
  }
  if (node.type === "horizontalRule") return [new DocxParagraph({ children: [new TextRun({ text: " " })], border: { bottom: { color: "808080", style: "single", size: 4, space: 1 } } })];
  return (node.content ?? []).flatMap((child) => docxBlocks(child, warnings));
}

function docxInlineRuns(nodes: JsonNode[], warnings: Set<string>): Array<TextRun | ExternalHyperlink> {
  const result: Array<TextRun | ExternalHyperlink> = [];
  for (const node of nodes) {
    if (node.type === "hardBreak") {
      result.push(new TextRun({ break: 1 }));
      continue;
    }
    if (node.type !== "text" || node.text === undefined) continue;
    const marks = node.marks ?? [];
    const textStyle = marks.find((mark) => mark.type === "textStyle")?.attrs ?? {};
    const fontFamily = typeof textStyle.fontFamily === "string" ? textStyle.fontFamily : undefined;
    if (fontFamily) warnings.add(`DOCX references font family ${fontFamily}; availability on other devices is not guaranteed.`);
    const run = new TextRun({
      text: node.text,
      bold: marks.some((mark) => mark.type === "bold"),
      italics: marks.some((mark) => mark.type === "italic"),
      underline: marks.some((mark) => mark.type === "underline") ? { type: "single" } : undefined,
      strike: marks.some((mark) => mark.type === "strike"),
      color: typeof textStyle.color === "string" ? textStyle.color.replace("#", "") : undefined,
      font: fontFamily,
      size: typeof textStyle.fontSize === "string" ? Math.round(parseFloat(textStyle.fontSize) * 2) : undefined
    });
    const link = marks.find((mark) => mark.type === "link")?.attrs?.href;
    result.push(typeof link === "string" && /^https?:\/\//iu.test(link)
      ? new ExternalHyperlink({ link, children: [run] })
      : run);
  }
  return result;
}

function docxAlignment(value: unknown): (typeof AlignmentType)[keyof typeof AlignmentType] | undefined {
  if (value === "center") return AlignmentType.CENTER;
  if (value === "right") return AlignmentType.RIGHT;
  if (value === "justify") return AlignmentType.JUSTIFIED;
  return AlignmentType.LEFT;
}

export async function exportStructuredPdf(
  documentModel: JsonNode,
  settings: ExportSettings
): Promise<{
  blob: Blob;
  warnings: string[];
  pageCount: number;
  sizeBytes: number;
  targetBytes: number;
  targetAchieved: boolean;
}> {
  const warnings = new Set<string>();
  const output = await PDFDocument.create();
  output.registerFontkit(fontkit);
  const fontBytes = await loadPdfFonts();
  const fonts = await Promise.all(fontBytes.map((bytes) => output.embedFont(bytes, { subset: true })));
  const sourceFonts = new Map<string, Awaited<ReturnType<typeof output.embedFont>>>();
  const fontForToken = async (token: ReturnType<typeof pdfRuns>[number]) => {
    const source = token.fontResourceId ? settings.pdfFontResources?.[token.fontResourceId] : undefined;
    const registered = token.fontFamily
      ? settings.registeredPdfFonts?.[JSON.stringify([token.fontFamily, token.weight, token.italic])]
      : undefined;
    const sameFamily = source && (!source.editorFamily || token.fontFamily === source.editorFamily);
    const sourceStyleMatches = source
      && token.weight === Number(source.weight ?? 400)
      && token.italic === Boolean(source.italic);
    if (source && sameFamily && sourceStyleMatches) {
      let font = sourceFonts.get(token.fontResourceId!);
      if (!font) {
        if (source.embeddingPermissions?.restricted || source.embeddingPermissions?.bitmapOnly
            || (source.embeddingPermissions?.previewAndPrint && !source.embeddingPermissions.editable)) {
          throw new Error(`The original font "${source.fullName || source.family || source.postScriptName}" restricts embedding.`);
        }
        if (source.bytes?.byteLength) {
          font = await output.embedFont(source.bytes, {
            subset: !source.embeddingPermissions?.noSubsetting
          });
          sourceFonts.set(token.fontResourceId!, font);
        } else {
          const standardFont = getPdfStandardFont(source.postScriptName);
          if (!standardFont) {
            throw new Error(`The original font "${source.fullName || source.family || source.postScriptName}" is unavailable for PDF embedding. Locate or upload the exact licensed font instead of substituting another family.`);
          }
          font = await output.embedFont(standardFont);
          sourceFonts.set(token.fontResourceId!, font);
        }
      }
      const characters = new Set(font.getCharacterSet());
      const missing = [...token.text].find((character) =>
        !/\s/u.test(character) && !characters.has(character.codePointAt(0)!));
      if (missing) {
        throw new Error(`The original font "${source.fullName || source.family || source.postScriptName}" does not contain “${missing}”. Select or upload an exact matching full font before exporting.`);
      }
      return font;
    }
    if (registered) {
      if (registered.fallbackNotice) warnings.add(registered.fallbackNotice);
      let font;
      if (registered.standardFont) {
        const standard = StandardFonts[registered.standardFont as keyof typeof StandardFonts];
        if (!standard) throw new Error(`The selected font "${registered.family}" has no compatible PDF standard face.`);
        font = await output.embedFont(standard);
      } else if (registered.bytes?.byteLength) {
        if (registered.embeddingPermissions?.restricted || registered.embeddingPermissions?.bitmapOnly
            || (registered.embeddingPermissions?.previewAndPrint && !registered.embeddingPermissions.editable)) {
          throw new Error(`The selected font "${registered.fullName || registered.family}" restricts PDF embedding.`);
        }
        font = await output.embedFont(registered.bytes, {
          subset: !registered.embeddingPermissions?.noSubsetting
        });
      } else {
        throw new Error(`The selected font "${registered.fullName || registered.family}" is unavailable for PDF embedding.`);
      }
      const characters = new Set(font.getCharacterSet());
      const missing = [...token.text].find((character) =>
        !/\s/u.test(character) && !characters.has(character.codePointAt(0)!));
      if (missing) {
        throw new Error(`The selected font "${registered.fullName || registered.family}" does not contain “${missing}”. Choose a matching full font before exporting.`);
      }
      return font;
    }
    if (source || token.fontFamily) {
      const originalName = source?.fullName || source?.family || source?.postScriptName || token.fontFamily;
      throw new Error(`The exact font face "${originalName}" is unavailable for this text style. Locate or upload the matching licensed font instead of substituting another family.`);
    }
    return fonts[token.fontIndex];
  };
  const dimensions = resolvePageSize(settings);
  const margins = settings.pageSetup?.margins ?? { top: 54, right: 54, bottom: 54, left: 54 };
  let page = output.addPage([dimensions.width, dimensions.height]);
  let cursorY = dimensions.height - Number(margins.top ?? 54);
  let pageHasContent = false;
  const contentWidth = dimensions.width - Number(margins.left ?? 54) - Number(margins.right ?? 54);
  const pageBottom = Number(margins.bottom ?? 54);

  const addPage = () => {
    page = output.addPage([dimensions.width, dimensions.height]);
    cursorY = dimensions.height - Number(margins.top ?? 54);
    pageHasContent = false;
  };
  const ensureHeight = (height: number) => {
    if (cursorY - height < pageBottom) addPage();
  };
  const drawParagraph = async (node: JsonNode) => {
    const attrs = node.attrs ?? {};
    const paragraphIndent = Number(attrs.leftIndent ?? 0);
    const firstLineIndent = Number(attrs.firstLineIndent ?? 0);
    const align = attrs.textAlign;
    const parts = pdfRuns(node.content ?? [], warnings);
    const rawTokens = parts.flatMap((part) => part.text.match(/\s+|\S+/gu)?.map((text) => ({ ...part, text })) ?? []);
    const tokens = await Promise.all(rawTokens.map(async (token) => ({
      ...token,
      font: await fontForToken(token)
    })));
    let lines: Array<typeof tokens> = [];
    let current: typeof tokens = [];
    let currentWidth = 0;
    const maxWidth = Math.max(40, contentWidth - paragraphIndent);
    const measure = (token: (typeof tokens)[number]) => token.font.widthOfTextAtSize(token.text, token.size);
    const flush = () => {
      if (current.length) lines.push(current);
      current = [];
      currentWidth = 0;
    };
    for (const token of tokens) {
      if (/^\s+$/u.test(token.text) && !current.length) continue;
      const tokenWidth = measure(token);
      if (current.length && currentWidth + tokenWidth > maxWidth) {
        flush();
        if (/^\s+$/u.test(token.text)) continue;
      }
      if (tokenWidth > maxWidth) {
        for (const character of [...token.text]) {
          const characterToken = { ...token, text: character };
          const width = measure(characterToken);
          if (current.length && currentWidth + width > maxWidth) flush();
          current.push(characterToken);
          currentWidth += width;
        }
      } else {
        current.push(token);
        currentWidth += tokenWidth;
      }
    }
    flush();
    const baseSize = Math.max(8, Math.min(24, Number(parts[0]?.size ?? 12)));
    const lineHeight = Math.max(8, ...parts.map((part) => part.size))
      * Math.max(1, Math.min(3, Number(attrs.lineSpacing) || 1.4));
    cursorY -= Number(attrs.spaceBefore ?? 0);
    for (const [lineIndex, line] of lines.entries()) {
      ensureHeight(lineHeight);
      let x = Number(margins.left ?? 54) + paragraphIndent + (lineIndex === 0 ? firstLineIndent : 0);
      const textWidth = line.reduce((sum, token) => sum + measure(token), 0);
      if (align === "center") x += Math.max(0, (maxWidth - textWidth) / 2);
      if (align === "right") x += Math.max(0, maxWidth - textWidth);
      const size = Math.max(baseSize, ...line.map((token) => token.size));
      for (const token of line) {
        const channels = hexColor(token.color);
        page.drawText(token.text, {
          x,
          y: cursorY - size,
          size: token.size,
          font: token.font,
          color: rgb(...channels)
        });
        x += measure(token);
      }
      cursorY -= lineHeight;
      pageHasContent = true;
    }
    cursorY -= Number(attrs.spaceAfter ?? baseSize * 0.4);
  };

  const drawNode = async (node: JsonNode): Promise<void> => {
    if (node.type === "paragraph" || node.type === "heading") {
      await drawParagraph(node);
      return;
    }
    if (node.type === "pageBreak") {
      addPage();
      return;
    }
    if (node.type === "table") {
      for (const row of node.content ?? []) {
        const text = (row.content ?? []).map((cell) => (cell.content ?? []).map((child) =>
          extractNodeText(child)).join(" ")).join("    |    ");
        await drawParagraph({ type: "paragraph", content: [{ type: "text", text }] });
      }
      warnings.add("Tables are exported as readable text rows in PDF; editable table layout is retained in DOCX.");
      return;
    }
    if (node.type === "image") {
      const imageData = parseEmbeddedImage(node.attrs?.src);
      if (!imageData) {
        warnings.add("An image was omitted from PDF export because only embedded PNG and JPEG data is supported.");
        return;
      }
      const embedded = imageData.type === "png"
        ? await output.embedPng(imageData.bytes)
        : await output.embedJpg(imageData.bytes);
      const originalSize = embedded.scale(1);
      const width = Math.min(contentWidth, originalSize.width);
      const height = originalSize.height * (width / originalSize.width);
      ensureHeight(height + 10);
      page.drawImage(embedded, {
        x: Number(margins.left ?? 54),
        y: cursorY - height,
        width,
        height
      });
      cursorY -= height + 10;
      pageHasContent = true;
      return;
    }
    if (node.type === "orderedList" || node.type === "bulletList") {
      for (const [index, item] of (node.content ?? []).entries()) {
        for (const child of item.content ?? []) {
          const text = extractNodeText(child);
          const marker = node.type === "bulletList" ? "• " : `${index + 1}. `;
          await drawParagraph({ type: "paragraph", content: [{ type: "text", text: marker + text }] });
        }
      }
      return;
    }
    if (node.type === "horizontalRule") {
      ensureHeight(14);
      page.drawLine({
        start: { x: Number(margins.left ?? 54), y: cursorY },
        end: { x: dimensions.width - Number(margins.right ?? 54), y: cursorY },
        thickness: 0.7,
        color: rgb(0.5, 0.5, 0.5)
      });
      cursorY -= 14;
      return;
    }
    for (const child of node.content ?? []) await drawNode(child);
  };
  for (const node of documentModel.content ?? []) await drawNode(node);
  if (!pageHasContent && output.getPageCount() > 1) output.removePage(output.getPageCount() - 1);
  if (output.getPageCount() > 1 || dimensions.width !== settings.pageSetup?.width
      || dimensions.height !== settings.pageSetup?.height) {
    warnings.add("The PDF is reconstructed from the editable text model. Original backgrounds, embedded images, stamps, signature graphics, vector artwork, exact font bytes, and source page furniture are not retained.");
  } else {
    warnings.add("The PDF is reconstructed from the editable text model. Original graphical assets and exact font embedding are not retained.");
  }
  const bytes = await output.save({ useObjectStreams: true });
  const blob = new Blob([Uint8Array.from(bytes).buffer], { type: "application/pdf" });
  if (!blob.size) throw new Error("PDF generation returned an empty file.");
  const targetBytes = Number(settings.targetBytes ?? 0);
  if (targetBytes > 0 && blob.size > targetBytes) {
    warnings.add(`The requested ${formatBytes(targetBytes)} target could not be met without reducing document quality. The lossless export was kept at ${formatBytes(blob.size)}.`);
  }
  const validation = await PDFDocument.load(bytes);
  if (!validation.getPageCount()) throw new Error("Generated PDF validation found no pages.");
  return {
    blob,
    warnings: [...warnings],
    pageCount: validation.getPageCount(),
    sizeBytes: blob.size,
    targetBytes,
    targetAchieved: targetBytes <= 0 || blob.size <= targetBytes
  };
}

function pdfRuns(nodes: JsonNode[], warnings: Set<string>) {
  return nodes.flatMap((node) => {
    if (node.type !== "text" || node.text === undefined) return [];
    const marks = node.marks ?? [];
    const style = marks.find((mark) => mark.type === "textStyle")?.attrs ?? {};
    const family = typeof style.fontFamily === "string" ? style.fontFamily : "";
    const bold = marks.some((mark) => mark.type === "bold") || Number(style.fontWeight) >= 700;
    const italic = marks.some((mark) => mark.type === "italic");
    return [{
      text: node.text,
      fontFamily: family,
      fontResourceId: typeof style.fontResourceId === "string" ? style.fontResourceId : undefined,
      weight: Math.max(100, Math.min(900, Number(style.fontWeight)
        || (marks.some((mark) => mark.type === "bold") ? 700 : 400))),
      bold,
      italic: marks.some((mark) => mark.type === "italic"),
      fontIndex: bold ? italic ? 3 : 1 : italic ? 2 : 0,
      size: typeof style.fontSize === "string" ? parseFloat(style.fontSize) : 12,
      color: typeof style.color === "string" ? style.color : "#202033"
    }];
  });
}

function getPdfStandardFont(postScriptName: string | undefined) {
  const name = String(postScriptName ?? "").replace(/^[A-Z]{6}\+/u, "");
  const standardNames: Record<string, string> = {
    "Times-Roman": "TimesRoman",
    "Times-Bold": "TimesRomanBold",
    "Times-Italic": "TimesRomanItalic",
    "Times-BoldItalic": "TimesRomanBoldItalic",
    "Helvetica": "Helvetica",
    "Helvetica-Bold": "HelveticaBold",
    "Helvetica-Oblique": "HelveticaOblique",
    "Helvetica-BoldOblique": "HelveticaBoldOblique",
    "Courier": "Courier",
    "Courier-Bold": "CourierBold",
    "Courier-Oblique": "CourierOblique",
    "Courier-BoldOblique": "CourierBoldOblique"
  };
  const exact = standardNames[name];
  if (!exact) return undefined;
  return StandardFonts[exact as keyof typeof StandardFonts];
}

async function loadPdfFonts(): Promise<Uint8Array[]> {
  const names = [
    "LiberationSans-Regular.ttf",
    "LiberationSans-Bold.ttf",
    "LiberationSans-Italic.ttf",
    "LiberationSans-BoldItalic.ttf"
  ];
  return Promise.all(names.map(async (name) => {
    const response = await fetch(`/pdf-runtime/standard_fonts/${name}`);
    if (!response.ok) throw new Error(`Bundled PDF font could not load (${response.status}): ${name}`);
    return new Uint8Array(await response.arrayBuffer());
  }));
}

function resolvePageSize(settings: ExportSettings): { width: number; height: number } {
  const sizes: Record<string, [number, number]> = {
    a3: [841.89, 1190.55],
    a4: [595.28, 841.89],
    a5: [419.53, 595.28],
    letter: [612, 792],
    legal: [612, 1008]
  };
  let [width, height] = sizes[String(settings.paperSize ?? "original").toLowerCase()]
    ?? [Number(settings.pageSetup?.width ?? 595.28), Number(settings.pageSetup?.height ?? 841.89)];
  const landscape = settings.orientation === "landscape"
    || (settings.orientation === "original" && width > height);
  if ((width > height) !== landscape) [width, height] = [height, width];
  return { width, height };
}

function docxPageProperties(settings: ExportSettings) {
  const size = resolvePageSize(settings);
  const margins = settings.pageSetup?.margins ?? { top: 54, right: 54, bottom: 54, left: 54 };
  const landscape = size.width > size.height;
  return {
    page: {
      size: {
        width: Math.round(size.width * 20),
        height: Math.round(size.height * 20),
        orientation: landscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT
      },
      margin: {
        top: Math.round(Number(margins.top ?? 54) * 20),
        right: Math.round(Number(margins.right ?? 54) * 20),
        bottom: Math.round(Number(margins.bottom ?? 54) * 20),
        left: Math.round(Number(margins.left ?? 54) * 20)
      }
    }
  };
}

function extractNodeText(node: JsonNode): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  return (node.content ?? []).map(extractNodeText).join("");
}

function hexColor(value: string): [number, number, number] {
  const hex = value.replace("#", "");
  if (!/^[\da-f]{6}$/iu.test(hex)) return [0.12, 0.12, 0.16];
  return [
    Number.parseInt(hex.slice(0, 2), 16) / 255,
    Number.parseInt(hex.slice(2, 4), 16) / 255,
    Number.parseInt(hex.slice(4, 6), 16) / 255
  ];
}

function parseEmbeddedImage(source: unknown): { bytes: Uint8Array; type: "png" | "jpeg" } | undefined {
  if (typeof source !== "string") return undefined;
  const match = source.match(/^data:image\/(png|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/iu);
  if (!match) return undefined;
  const binary = atob(match[2]);
  return {
    type: match[1].toLowerCase() as "png" | "jpeg",
    bytes: Uint8Array.from(binary, (character) => character.charCodeAt(0))
  };
}

function formatBytes(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(2)} MB` : `${(bytes / 1024).toFixed(1)} KB`;
}

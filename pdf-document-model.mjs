import { getFontWeight } from "./font-manager-core.mjs";

const NUMBERED_ITEM = /^\s*((?:\d+|[a-z])[.)])\s+/iu;

export async function reconstructPdfDocument(pdf, file, ops = pdf.OPS ?? {}) {
  const pages = [];
  const content = [];
  const fontReferences = new Map();
  const warnings = new Set();
  const sourceMap = [];
  let imageCount = 0;
  let vectorCount = 0;
  let signatureFieldCount = 0;
  const links = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    if (pageNumber > 1) {
      content.push({ type: "pageBreak", attrs: { id: `page-break-${pageNumber}` } });
    }
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 1 });
    const pageContent = await page.getTextContent({ includeMarkedContent: false });
    const operatorList = await page.getOperatorList();
    const pageAnalysis = analyzeOperators(operatorList, ops);
    imageCount += pageAnalysis.images;
    vectorCount += pageAnalysis.vectors;

    const pageFonts = new Set();
    const fontMetadata = new Map(await Promise.all([...new Set(pageContent.items
      .filter((item) => typeof item.str === "string" && item.str.trim())
      .map((item) => item.fontName))].map(async (fontName) => [
      fontName,
      await getPdfFontMetadata(pdf, fontName)
    ])));
    const lines = groupTextItems(pageContent.items, pageContent.styles, pageNumber, pageFonts, fontMetadata);
    for (const fontName of pageFonts) {
      const metadata = fontMetadata.get(fontName) ?? {};
      fontReferences.set(fontName, {
        family: metadata.familyName || pageContent.styles[fontName]?.fontFamily || fontName,
        fullName: metadata.fullName || metadata.familyName || fontName,
        postScriptName: metadata.postScriptName || metadata.name || fontName,
        subfamilyName: metadata.subfamilyName || "",
        weight: metadata.weight,
        italic: metadata.italic,
        bold: metadata.weight >= 700,
        embedded: Boolean(metadata.embedded),
        subset: Boolean(metadata.subset),
        encoding: metadata.encoding,
        isCIDFont: Boolean(metadata.isCIDFont),
        isType3Font: Boolean(metadata.isType3Font)
      });
    }

    const paragraphs = groupLinesIntoParagraphs(lines, pageNumber, viewport.width, viewport.height, warnings);
    const annotations = await page.getAnnotations({ intent: "display" });
    for (const annotation of annotations) {
      if (annotation.subtype === "Link" && annotation.url) links.push({
        pageNumber,
        url: annotation.url
      });
      if (annotation.fieldType === "Sig") signatureFieldCount += 1;
    }

    const pageModel = {
      number: pageNumber,
      width: round(viewport.width),
      height: round(viewport.height),
      rotation: page.rotate,
      viewBox: [...page.view],
      textItemCount: pageContent.items.filter((item) => typeof item.str === "string" && item.str.trim()).length,
      imageCount: pageAnalysis.images,
      vectorCount: pageAnalysis.vectors,
      paragraphs: paragraphs.map(({ node }) => node)
    };
    pages.push(pageModel);
    for (const [paragraphIndex, { node, lineIndexes }] of paragraphs.entries()) {
      node.attrs.id = `page-${pageNumber}-paragraph-${paragraphIndex + 1}`;
      content.push(node);
      sourceMap.push({
        nodeIndex: content.length - 1,
        pageNumbers: [...new Set(lineIndexes.map((index) => lines[index]?.pageNumber ?? pageNumber))]
      });
    }
    page.cleanup();
  }

  if (!content.some((node) => node.content?.some((part) => part.text?.trim()))) {
    warnings.add("No selectable text was found. Run browser-based OCR on scanned pages before editing.");
  }
  if (imageCount) warnings.add(`${imageCount} image painting operation${imageCount === 1 ? "" : "s"} were detected but not embedded into the editable document.`);
  if (vectorCount) warnings.add(`${vectorCount} vector drawing operation${vectorCount === 1 ? "" : "s"} were detected but not reconstructed as editable shapes.`);
  if (fontReferences.size) warnings.add("Embedded source fonts are loaded into the browser preview where PDF.js exposes usable font data. Structured PDF reconstruction still substitutes bundled fonts and cannot retain exact source text colors.");
  if (signatureFieldCount) warnings.add("The source contains digital signatures. Any edit/export creates a new document and invalidates its original cryptographic approval.");
  if (!links.length) warnings.add("Hyperlinks were not detected in PDF link annotations.");

  return {
    id: createDocumentId(),
    revision: 0,
    originalFile: {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified
    },
    pageSetup: {
      width: pages[0]?.width ?? 595.28,
      height: pages[0]?.height ?? 841.89,
      rotation: pages[0]?.rotation ?? 0,
      margins: { top: 54, right: 54, bottom: 54, left: 54 }
    },
    pages,
    sections: [{ id: "section-1", content }],
    assets: [],
    fontReferences: [...fontReferences].map(([fontResourceId, metadata]) => ({ fontResourceId, ...metadata })),
    links,
    sourceMap,
    warnings: [...warnings],
    layoutConstraints: {
      units: "pdf-points",
      sourcePageCount: pdf.numPages
    },
    exportSettings: {
      paperSize: "original",
      orientation: "original",
      targetBytes: 0
    }
  };
}

function groupTextItems(items, styles, pageNumber, fontReferences, metadataByFont = new Map()) {
  const sorted = items.filter((item) => typeof item.str === "string" && item.str.trim())
    .map((item, index) => {
      const transform = item.transform ?? [1, 0, 0, 1, 0, 0];
      const style = styles[item.fontName] ?? {};
      const font = metadataByFont.get(item.fontName) ?? {};
      const fontSize = Math.hypot(transform[0], transform[1]) || Math.hypot(transform[2], transform[3]) || 12;
      const x = transform[4] ?? 0;
      const y = transform[5] ?? 0;
      fontReferences.add(item.fontName || style.fontFamily || "Unknown font");
      const fontName = `${font.subfamilyName ?? ""} ${font.postScriptName ?? ""} ${font.name ?? ""} ${item.fontName ?? ""}`;
      const namedWeight = getFontWeight(fontName);
      const weight = Number.isFinite(font.weight)
        ? font.weight
        : namedWeight !== 400 ? namedWeight : font.bold ? 700 : 400;
      return {
        index,
        pageNumber,
        text: item.str,
        x,
        y,
        width: item.width ?? 0,
        height: item.height ?? fontSize,
        fontSize,
        fontName: item.fontName || "Unknown font",
        fontFamily: font.familyName || style.fontFamily || font.name || item.fontName || "Unknown PDF font",
        fontWeight: Math.max(100, Math.min(900, weight)),
        bold: weight >= 700,
        italic: typeof font.italic === "boolean" ? font.italic : /italic|oblique/iu.test(fontName),
        hasEOL: Boolean(item.hasEOL)
      };
    }).sort((left, right) => Math.abs(right.y - left.y) > 1
      ? right.y - left.y
      : left.x - right.x || left.index - right.index);

  const lines = [];
  for (const item of sorted) {
    let line = lines.find((candidate) =>
      Math.abs(candidate.baseline - item.y) <= Math.max(2, Math.min(candidate.fontSize, item.fontSize) * 0.3));
    if (!line) {
      line = { pageNumber, baseline: item.y, left: item.x, right: item.x, fontSize: item.fontSize, runs: [], items: [] };
      lines.push(line);
    }
    const previous = line.items.at(-1);
    if (previous && item.x - previous.x - previous.width > Math.max(1.5, item.fontSize * 0.18)
        && !/\s$/u.test(previous.text) && !/^\s/u.test(item.text)) {
      line.runs.push({ text: " ", fontName: item.fontName, fontFamily: item.fontFamily, fontSize: item.fontSize });
    }
    line.runs.push(item);
    line.items.push(item);
    line.left = Math.min(line.left, item.x);
    line.right = Math.max(line.right, item.x + item.width);
    line.fontSize = Math.max(line.fontSize, item.fontSize);
  }
  return lines.sort((left, right) => right.baseline - left.baseline || left.left - right.left);
}

function groupLinesIntoParagraphs(lines, pageNumber, pageWidth, pageHeight, warnings) {
  const groups = [];
  let current;
  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex];
    const previousLine = lines[lineIndex - 1];
    const verticalGap = previousLine ? previousLine.baseline - line.baseline : 0;
    const indentDelta = previousLine ? Math.abs(line.left - previousLine.left) : Infinity;
    const likelyNewParagraph = !current
      || verticalGap > Math.max(line.fontSize, previousLine?.fontSize ?? line.fontSize) * 1.7
      || indentDelta > Math.max(14, line.fontSize * 1.8);

    if (likelyNewParagraph) {
      current = {
        lines: [],
        lineIndexes: [],
        left: line.left,
        firstLineLeft: line.left,
        fontSize: line.fontSize,
        spaceBefore: groups.length
          ? round(Math.max(0, verticalGap - line.fontSize * 1.35))
          : 0
      };
      groups.push(current);
    }
    current.lines.push(line);
    current.lineIndexes.push(lineIndex);
    current.fontSize = Math.max(current.fontSize, line.fontSize);
  }

  return groups.map((group, index) => {
    const firstLineText = group.lines[0].runs.map((run) => run.text).join("").trim();
    const continuationLeft = Math.max(...group.lines.map((line) => line.left));
    const isHeading = group.lines.length <= 2 && group.fontSize >= 15
      && group.fontSize > median(lines.map((line) => line.fontSize)) * 1.2;
    const listMatch = firstLineText.match(NUMBERED_ITEM);
    const lineGaps = group.lines.slice(1).map((line, index) =>
      group.lines[index].baseline - line.baseline);
    const lineSpacing = lineGaps.length
      ? round(Math.max(1, Math.min(3, median(lineGaps) / Math.max(group.fontSize, 1))))
      : 1.4;
    const paragraphAttrs = {
      leftIndent: round(Math.max(0, continuationLeft - 54)),
      firstLineIndent: round(group.firstLineLeft - continuationLeft),
      spaceBefore: group.spaceBefore,
      lineSpacing,
      sourcePage: pageNumber,
      sourceBounds: {
        x: Math.min(...group.lines.map((line) => line.left)),
        y: pageHeight - Math.max(...group.lines.map((line) => line.baseline)),
        width: Math.min(pageWidth, Math.max(...group.lines.map((line) => line.right)))
          - Math.min(...group.lines.map((line) => line.left)),
        height: Math.max(...group.lines.map((line) => line.baseline))
          - Math.min(...group.lines.map((line) => line.baseline))
          + group.fontSize
      }
    };
    const runs = group.lines.flatMap((line, lineIndex) => {
      const items = line.runs.map((run) => ({
        type: "text",
        text: run.text,
        marks: [
          {
            type: "textStyle",
            attrs: {
              fontFamily: run.fontFamily,
              fontSize: `${run.fontSize}pt`,
              fontResourceId: run.fontName,
              fontWeight: run.fontWeight
            }
          },
          ...(run.bold ? [{ type: "bold" }] : []),
          ...(run.italic ? [{ type: "italic" }] : [])
        ]
      }));
      if (lineIndex < group.lines.length - 1) items.push({ type: "text", text: " " });
      return items;
    });
    const paragraph = {
      type: isHeading ? "heading" : "paragraph",
      attrs: isHeading ? { ...paragraphAttrs, level: 2 } : paragraphAttrs,
      content: runs
    };
    if (listMatch) {
      paragraph.attrs.listMarker = listMatch[1];
      paragraph.attrs.leftIndent = round(Math.max(0, group.lines[0].left - group.left));
    }
    if (group.lines.length > 1 && group.lines.some((line) => line.left > group.firstLineLeft + group.fontSize * 1.1)) {
      warnings.add("Indented continuation lines were detected; some hanging-indent geometry may need manual correction.");
      paragraph.attrs.hangingIndent = true;
    }
    return { node: paragraph, lineIndexes: group.lineIndexes };
  });
}

async function getPdfFontMetadata(pdf, fontId) {
  const commonObjects = pdf?._transport?.commonObjs;
  if (!fontId || !commonObjects?.has?.(fontId)) return undefined;
  return new Promise((resolve) => {
    try {
      commonObjects.get(fontId, (font) => {
        if (!font) {
          resolve(undefined);
          return;
        }
        resolve({
          name: font.name,
          familyName: font.familyName,
          fullName: font.fullName,
          postScriptName: font.postscriptName ?? font.name,
          subfamilyName: font.subfamilyName,
          weight: Number.isFinite(font.weight) ? font.weight : undefined,
          bold: font.bold === true,
          italic: font.italic === true,
          embedded: Boolean(font.data && !font.systemFontInfo),
          subset: /^[A-Z]{6}\+/u.test(String(font.name ?? "")),
          encoding: font.cMap?.name ?? font.encodingName,
          isCIDFont: font.isCIDFont === true,
          isType3Font: font.isType3Font === true
        });
      });
    } catch {
      resolve(undefined);
    }
  });
}

function analyzeOperators(operatorList, ops = {}) {
  const images = new Set([
    ops.paintImageXObject,
    ops.paintInlineImageXObject,
    ops.paintImageMaskXObject,
    ops.paintSolidColorImageMask
  ].filter(Number.isInteger));
  const vectors = new Set([
    ops.constructPath,
    ops.stroke,
    ops.fill,
    ops.eoFill,
    ops.fillStroke,
    ops.eoFillStroke,
    ops.strokePath
  ].filter(Number.isInteger));
  let imageCount = 0;
  let vectorCount = 0;
  for (const operation of operatorList.fnArray ?? []) {
    if (images.has(operation)) imageCount += 1;
    if (vectors.has(operation)) vectorCount += 1;
  }
  return { images: imageCount, vectors: vectorCount };
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function round(value) {
  return Math.round(value * 100) / 100;
}

function createDocumentId() {
  return globalThis.crypto?.randomUUID?.() ?? `doc-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

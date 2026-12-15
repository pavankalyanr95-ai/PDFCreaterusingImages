export function layoutRecognizedImageLines(lines, {
  imageWidth,
  imageHeight,
  pageWidthTwips,
  pageHeightTwips,
  pageMarginTwips = 850
}) {
  if (![imageWidth, imageHeight, pageWidthTwips, pageHeightTwips, pageMarginTwips]
    .every((value) => Number.isFinite(value) && value > 0)) {
    throw new Error("Image and page dimensions must be positive finite numbers.");
  }
  if (pageMarginTwips * 2 >= pageWidthTwips) {
    throw new Error("Page margins must leave a positive content width.");
  }

  const parsedLines = lines
    .map((line, index) => ({
      index,
      text: typeof line.text === "string" ? line.text.replace(/\s+/g, " ").trim() : "",
      x0: line.bbox?.x0,
      y0: line.bbox?.y0,
      x1: line.bbox?.x1,
      y1: line.bbox?.y1,
      confidence: Number.isFinite(line.confidence) ? line.confidence : null
    }))
    .filter((line) => line.text);
  const everyLinePositioned = parsedLines.every((line) =>
    [line.x0, line.y0, line.x1, line.y1].every(Number.isFinite)
      && line.x1 > line.x0 && line.y1 > line.y0);
  const orderedLines = everyLinePositioned
    ? parsedLines.sort((left, right) => left.y0 - right.y0 || left.x0 - right.x0)
    : parsedLines;

  let previousLine;
  return orderedLines.map((line) => {
    const positioned = [line.x0, line.y0, line.x1, line.y1].every(Number.isFinite)
      && line.x1 > line.x0 && line.y1 > line.y0;
    const pageLeft = positioned ? Math.round((line.x0 / imageWidth) * pageWidthTwips) : 0;
    const leftIndent = positioned
      ? pageLeft - pageMarginTwips
      : 0;
    const gap = positioned
      ? previousLine?.positioned ? Math.max(0, line.y0 - previousLine.y1) : line.y0
      : 0;
    const fontSize = positioned
      ? Math.round(((line.y1 - line.y0) / imageHeight * pageHeightTwips) / 10)
      : 24;
    previousLine = { positioned, y1: line.y1 };
    return {
      text: line.text,
      leftIndent: Math.max(0, Math.min(leftIndent, pageWidthTwips - pageMarginTwips * 2 - 600)),
      spacingBefore: Math.round((gap / imageHeight) * pageHeightTwips),
      fontSize: Math.min(72, Math.max(12, fontSize)),
      confidence: line.confidence,
      bbox: positioned
        ? { x0: line.x0, y0: line.y0, x1: line.x1, y1: line.y1 }
        : null,
      readingOrder: line.index
    };
  });
}

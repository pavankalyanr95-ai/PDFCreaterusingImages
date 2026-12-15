export function imageOcrParagraphs(data, dimensions) {
  const lines = (data.blocks ?? []).flatMap(block =>
    (block.paragraphs ?? []).flatMap(paragraph => paragraph.lines ?? [])
  ).filter(line => line.text?.trim());
  const positioned = layoutRecognizedImageLines(lines, dimensions);
  if (positioned.length && positioned.length === lines.length) return positioned;

  // Recognized text is still editable when the engine supplies no line coordinates.
  const text = data.text?.trim() || lines.map(line => line.text).join("\n");
  return text.split(/\r\n?|\n/).map(line => line.trim()).filter(Boolean)
    .map(text => ({ text, fontSize: 22, leftIndent: 0, spacingBefore: 0 }));
}

export function layoutRecognizedImageLines(lines, {
  imageWidth,
  imageHeight,
  pageWidthTwips,
  pageHeightTwips
}) {
  if (![imageWidth, imageHeight, pageWidthTwips, pageHeightTwips]
    .every((value) => Number.isFinite(value) && value > 0)) {
    throw new Error("Image and page dimensions must be positive finite numbers.");
  }

  const positionedLines = lines
    .map((line) => ({
      text: typeof line.text === "string" ? line.text.replace(/\s+/g, " ").trim() : "",
      x0: line.bbox?.x0,
      y0: line.bbox?.y0,
      x1: line.bbox?.x1,
      y1: line.bbox?.y1
    }))
    .filter((line) => line.text && [line.x0, line.y0, line.x1, line.y1]
      .every(Number.isFinite) && line.x1 > line.x0 && line.y1 > line.y0)
    .sort((left, right) => left.y0 - right.y0 || left.x0 - right.x0);

  let previousLine;
  return positionedLines.map((line) => {
    const leftIndent = Math.round((line.x0 / imageWidth) * pageWidthTwips);
    const gap = previousLine ? Math.max(0, line.y0 - previousLine.y1) : line.y0;
    const fontSize = Math.round(((line.y1 - line.y0) / imageHeight * pageHeightTwips) / 10);
    previousLine = line;
    return {
      text: line.text,
      leftIndent: Math.min(leftIndent, pageWidthTwips - 600),
      spacingBefore: Math.round((gap / imageHeight) * pageHeightTwips),
      fontSize: Math.min(72, Math.max(12, fontSize))
    };
  });
}

export function extractPdfLines(items, styles = {}) {
  const textItems = items
    .filter((item) => typeof item.str === "string" && item.str.trim())
    .map((item) => {
      const fontSize = Math.hypot(item.transform[2], item.transform[3]) || item.height || 11;
      return {
        text: item.str,
        x: item.transform[4],
        y: item.transform[5],
        width: Number.isFinite(item.width) ? item.width : item.str.length * fontSize * 0.5,
        fontSize,
        fontFamily: styles[item.fontName]?.fontFamily
      };
    })
    .sort((left, right) => right.y - left.y || left.x - right.x);

  const lines = [];
  for (const item of textItems) {
    const previous = lines[lines.length - 1];
    const baselineTolerance = Math.max(2, Math.min(5, item.fontSize * 0.35));
    if (!previous || Math.abs(previous.y - item.y) > baselineTolerance) {
      lines.push({
        text: item.text,
        x: item.x,
        y: item.y,
        endX: item.x + item.width,
        fontSize: item.fontSize,
        fontFamily: item.fontFamily
      });
      continue;
    }

    if (item.x - previous.endX > item.fontSize * 0.18
      && !previous.text.endsWith(" ") && !item.text.startsWith(" ")) {
      previous.text += " ";
    }
    previous.text += item.text;
    previous.endX = Math.max(previous.endX, item.x + item.width);
    previous.fontSize = Math.max(previous.fontSize, item.fontSize);
    previous.fontFamily ||= item.fontFamily;
  }
  return lines.filter((line) => line.text.trim());
}

export function fitPdfPageToWord(pageWidth, pageHeight) {
  if (!Number.isFinite(pageWidth) || !Number.isFinite(pageHeight) || pageWidth <= 0 || pageHeight <= 0) {
    throw new RangeError("PDF page dimensions must be positive finite numbers.");
  }

  const landscape = pageWidth > pageHeight;
  const targetWidth = landscape ? 16838 : 11906;
  const targetHeight = landscape ? 11906 : 16838;
  const contentWidth = (targetWidth - 1700) / 20;
  const contentHeight = (targetHeight - 1700) / 20;
  const scale = Math.min(1, contentWidth / pageWidth, contentHeight / pageHeight);
  return { landscape, scale, contentWidth, contentHeight };
}

export function fitImageToPage(width, height, maxWidth, maxHeight) {
  if (![width, height, maxWidth, maxHeight].every(Number.isFinite)
    || width <= 0 || height <= 0 || maxWidth <= 0 || maxHeight <= 0) {
    throw new RangeError("Image and page dimensions must be positive finite numbers.");
  }
  const scale = Math.min(1, maxWidth / width, maxHeight / height);
  return {
    width: Math.max(1, width * scale),
    height: Math.max(1, height * scale)
  };
}

export function scalePdfFontSize(fontSize, scale) {
  if (!Number.isFinite(fontSize) || fontSize <= 0 || !Number.isFinite(scale) || scale <= 0) {
    throw new RangeError("PDF font size and page scale must be positive finite numbers.");
  }
  const points = Math.max(1, Math.min(72, fontSize * scale));
  return {
    cssPixels: points * 4 / 3,
    docxHalfPoints: Math.round(points * 2)
  };
}

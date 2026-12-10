"use strict";

const textDocumentTitle = document.querySelector("#text-document-title");
const textPageSize = document.querySelector("#text-page-size");
const textFontFamily = document.querySelector("#text-font-family");
const textFontSize = document.querySelector("#text-font-size");
const textAlignment = document.querySelector("#text-alignment");
const textLineSpacing = document.querySelector("#text-line-spacing");
const textSource = document.querySelector("#text-source");
const textToPdfButton = document.querySelector("#text-to-pdf-button");
const textToWordButton = document.querySelector("#text-to-word-button");
const textConverterStatus = document.querySelector("#text-converter-status");
const textPreviewMessage = document.querySelector("#text-preview-message");
const textPreviewSheet = document.querySelector("#text-preview-sheet");
const textPreviewPage = document.querySelector("#text-preview-page");
const textPreviewEditButton = document.querySelector("#text-preview-edit");
const textPreviewEditor = document.querySelector("#text-preview-editor");
const textPreviewNavigation = document.querySelector("#text-preview-navigation");
const textPreviewPrevious = document.querySelector("#text-preview-previous");
const textPreviewNext = document.querySelector("#text-preview-next");
const textPreviewPageNumber = document.querySelector("#text-preview-page-number");

const textPaperSizes = {
  A4: [595.28, 841.89],
  Letter: [612, 792],
  A5: [419.53, 595.28],
  Legal: [612, 1008]
};
const textPreviewFonts = {
  Helvetica: "Arial, Helvetica, sans-serif",
  TimesRoman: '"Times New Roman", Times, serif',
  Courier: '"Courier New", Courier, monospace'
};

let textConversionBusy = false;
let textPreviewTimer;
let textPreviewRevision = 0;
let textPreviewLayout;
let textPreviewPageIndex = 0;

function getTextDocument() {
  const [pageWidth, pageHeight] = textPaperSizes[textPageSize.value];
  return {
    title: textDocumentTitle.value,
    text: textSource.value.replace(/\r\n?/g, "\n").replace(/\t/g, "    "),
    pageWidth,
    pageHeight,
    margin: 54,
    fontFamily: textFontFamily.value,
    fontSize: Number(textFontSize.value),
    alignment: textAlignment.value,
    lineSpacing: Number(textLineSpacing.value)
  };
}

function getTextDocumentParagraphs(text) {
  const paragraphs = [];
  let paragraph = [];
  for (const line of text.split("\n")) {
    if (line.trim()) {
      paragraph.push(line);
    } else {
      if (paragraph.length) paragraphs.push(paragraph);
      paragraphs.push([line]);
      paragraph = [];
    }
  }
  if (paragraph.length) paragraphs.push(paragraph);
  return paragraphs;
}

function updateTextDownloadButtons() {
  const disabled = textConversionBusy || !textSource.value.trim();
  textToPdfButton.disabled = disabled;
  textToWordButton.disabled = disabled;
}

function setTextConversionBusy(busy) {
  textConversionBusy = busy;
  updateTextDownloadButtons();
}

function setTextConversionStatus(message, style = "") {
  textConverterStatus.textContent = message;
  textConverterStatus.classList.toggle("is-success", style === "success");
  textConverterStatus.classList.toggle("is-warning", style === "warning");
}

function queueTextPdfPreview() {
  updateTextDownloadButtons();
  setTextConversionStatus("");
  clearTimeout(textPreviewTimer);
  const revision = ++textPreviewRevision;
  const settings = getTextDocument();
  if (!textPreviewEditor.hidden) {
    textPreviewEditor.style.width = `${settings.pageWidth}px`;
    textPreviewEditor.style.fontFamily = textPreviewFonts[settings.fontFamily];
    textPreviewEditor.style.fontSize = `max(1rem, ${settings.fontSize}px)`;
    textPreviewEditor.style.lineHeight = String(settings.lineSpacing);
    textPreviewEditor.style.textAlign = settings.alignment;
    renderTextPdfPreview();
    return;
  }
  if (!settings.text.trim()) {
    textPreviewPageIndex = 0;
    textPreviewLayout = undefined;
    renderTextPdfPreview("Enter text to preview your PDF.");
    return;
  }

  if (!textPreviewLayout) renderTextPdfPreview("Preparing PDF preview…");
  textPreviewTimer = setTimeout(() => refreshTextPdfPreview(settings, revision), 140);
}

async function refreshTextPdfPreview(settings, revision) {
  try {
    const { font } = await createTextPdfDocument(settings);
    if (revision !== textPreviewRevision) return;
    textPreviewLayout = layoutTextPdf(settings, font);
    textPreviewPageIndex = Math.min(textPreviewPageIndex, textPreviewLayout.pages.length - 1);
    renderTextPdfPreview();
  } catch (error) {
    if (revision !== textPreviewRevision) return;
    textPreviewLayout = undefined;
    textPreviewPageIndex = 0;
    renderTextPdfPreview(`PDF preview unavailable. ${error.message}`);
  }
}

async function createTextPdfDocument(settings) {
  const { PDFDocument, StandardFonts } = await loadPdfLib();
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts[settings.fontFamily]);
  return { pdf, font };
}

function layoutTextPdf(settings, font) {
  const { text, pageWidth, pageHeight, margin, fontSize, lineSpacing, alignment } = settings;
  const contentWidth = pageWidth - 2 * margin;
  const lineHeight = fontSize * lineSpacing;
  const firstBaseline = margin + font.heightAtSize(fontSize, { descender: false });
  const linesPerPage = Math.floor((pageHeight - 2 * margin - font.heightAtSize(fontSize)) / lineHeight) + 1;

  // The PDF draws each text run with the font's individual glyph advances.
  const glyphWidths = new Map();
  function measure(textRun) {
    let width = 0;
    for (const character of textRun) {
      if (!glyphWidths.has(character)) {
        try {
          glyphWidths.set(character, font.widthOfTextAtSize(character, fontSize));
        } catch {
          throw new Error(`The selected PDF font cannot display ${JSON.stringify(character)}. Use Word export to keep this character.`);
        }
      }
      width += glyphWidths.get(character);
    }
    return width;
  }

  const lines = getTextDocumentParagraphs(text).flatMap((paragraph) => {
    const wrapped = paragraph.flatMap((line) => wrapTextPdfLine(line, contentWidth, measure));
    return wrapped.map((line, index) => {
      const lineAlignment = alignment === "justify" && index === wrapped.length - 1 ? "left" : alignment;
      return positionTextPdfLine(line, margin, contentWidth, lineAlignment, measure);
    });
  });

  const pages = [];
  for (let offset = 0; offset < lines.length; offset += linesPerPage) {
    pages.push(lines.slice(offset, offset + linesPerPage));
  }
  return { settings, pages, lineHeight, firstBaseline };
}

function wrapTextPdfLine(line, contentWidth, measure) {
  const lines = [];
  let current = "";
  let currentWidth = 0;
  let spaces = "";

  for (const token of line.replace(/ +$/, "").match(/ +|[^ ]+/g) ?? []) {
    if (token.startsWith(" ")) {
      spaces = token;
      continue;
    }

    const tokenWidth = measure(token);
    let spacesWidth = measure(spaces);
    if (current && currentWidth + spacesWidth + tokenWidth > contentWidth) {
      lines.push(current);
      current = "";
      currentWidth = 0;
      spaces = "";
      spacesWidth = 0;
    }

    if (spacesWidth + tokenWidth <= contentWidth) {
      current += spaces + token;
      currentWidth += spacesWidth + tokenWidth;
    } else {
      for (const character of spaces + token) {
        const characterWidth = measure(character);
        if (currentWidth + characterWidth > contentWidth) {
          lines.push(current);
          current = "";
          currentWidth = 0;
        }
        current += character;
        currentWidth += characterWidth;
      }
    }
    spaces = "";
  }

  lines.push(current);
  return lines;
}

function positionTextPdfLine(line, margin, contentWidth, alignment, measure) {
  if (!line) return [];
  const width = measure(line);
  const spareWidth = Math.max(0, contentWidth - width);
  if (alignment === "center") return [{ text: line, width, x: margin + spareWidth / 2 }];
  if (alignment === "right") return [{ text: line, width, x: margin + spareWidth }];
  const gaps = alignment === "justify" ? Array.from(line.matchAll(/[^ ] +(?=[^ ])/g)) : [];
  if (!gaps.length) return [{ text: line, width, x: margin }];

  const runs = [];
  const extraSpace = spareWidth / gaps.length;
  let x = margin;
  let start = 0;
  for (const gap of gaps) {
    const end = gap.index + gap[0].length;
    const text = line.slice(start, end);
    const runWidth = measure(text);
    runs.push({ text, width: runWidth, x });
    x += runWidth + extraSpace;
    start = end;
  }
  const text = line.slice(start);
  runs.push({ text, width: measure(text), x });
  return runs;
}

function renderTextPdfPreview(message = "") {
  const editing = !textPreviewEditor.hidden;
  textPreviewSheet.hidden = editing || !textPreviewLayout;
  textPreviewMessage.hidden = editing || Boolean(textPreviewLayout);
  textPreviewNavigation.hidden = editing || !textPreviewLayout || textPreviewLayout.pages.length < 2;
  if (editing) return;
  if (!textPreviewLayout) {
    textPreviewMessage.textContent = message;
    return;
  }

  const { settings, pages, lineHeight, firstBaseline } = textPreviewLayout;
  const { pageWidth, pageHeight, fontFamily, fontSize } = settings;
  const pageLabel = `Page ${textPreviewPageIndex + 1} of ${pages.length}`;
  textPreviewSheet.setAttribute("aria-label", `Edit text in preview. ${pageLabel}`);
  textPreviewPageNumber.textContent = pageLabel;
  textPreviewPrevious.disabled = textPreviewPageIndex === 0;
  textPreviewNext.disabled = textPreviewPageIndex === pages.length - 1;
  textPreviewSheet.style.width = `${pageWidth}px`;
  textPreviewPage.width = Math.round(pageWidth * 2);
  textPreviewPage.height = Math.round(pageHeight * 2);

  const context = textPreviewPage.getContext("2d");
  if (!context) throw new Error("This browser could not draw the page preview.");
  context.scale(textPreviewPage.width / pageWidth, textPreviewPage.height / pageHeight);
  context.font = `${fontSize}px ${textPreviewFonts[fontFamily]}`;
  context.fontKerning = "none";
  for (const [lineIndex, runs] of pages[textPreviewPageIndex].entries()) {
    const baseline = firstBaseline + lineIndex * lineHeight;
    for (const run of runs) {
      const measuredWidth = context.measureText(run.text).width;
      if (!measuredWidth) continue;
      context.save();
      context.translate(run.x, baseline);
      context.scale(run.width / measuredWidth, 1);
      context.fillText(run.text, 0, 0);
      context.restore();
    }
  }
}

async function downloadTextPdf() {
  if (textToPdfButton.disabled) return;
  const settings = getTextDocument();
  setTextConversionBusy(true);
  setTextConversionStatus("Creating PDF…");
  try {
    const { pdf, font } = await createTextPdfDocument(settings);
    const { pages, lineHeight, firstBaseline } = layoutTextPdf(settings, font);
    const { pageWidth, pageHeight, fontSize, title } = settings;
    const filename = `${safePdfOutputName(title, "my-document")}.pdf`;
    pdf.setTitle(title.trim() || "my-document");
    for (const lines of pages) {
      const page = pdf.addPage([pageWidth, pageHeight]);
      page.setFont(font);
      page.setFontSize(fontSize);
      for (const [lineIndex, runs] of lines.entries()) {
        const y = pageHeight - firstBaseline - lineIndex * lineHeight;
        for (const { text, x } of runs) {
          page.drawText(text, { x, y });
        }
      }
    }

    const bytes = await pdf.save();
    downloadBlob(new Blob([bytes], { type: "application/pdf" }), filename);
    setTextConversionStatus(`Downloaded ${filename}.`, "success");
  } catch (error) {
    setTextConversionStatus(`Could not create the PDF. ${error.message}`);
  } finally {
    setTextConversionBusy(false);
  }
}

function setTextPreviewEditing(editing) {
  textPreviewEditor.hidden = !editing;
  textPreviewEditButton.textContent = editing ? "Done editing" : "Edit preview";
  textPreviewEditButton.setAttribute("aria-expanded", String(editing));
  if (editing) {
    textPreviewEditor.value = textSource.value;
  } else {
    textPreviewLayout = undefined;
  }
  queueTextPdfPreview();
  (editing ? textPreviewEditor : textPreviewEditButton).focus();
}

textPreviewEditor.maxLength = textSource.maxLength;
textPreviewEditButton.addEventListener("click", () => setTextPreviewEditing(textPreviewEditor.hidden));
textPreviewSheet.addEventListener("click", () => setTextPreviewEditing(true));
textPreviewEditor.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !event.isComposing) setTextPreviewEditing(false);
});
textPreviewEditor.addEventListener("input", () => {
  textSource.value = textPreviewEditor.value;
  textSource.dispatchEvent(new Event("input", { bubbles: true }));
});
textSource.addEventListener("input", () => {
  if (!textPreviewEditor.hidden && textPreviewEditor.value !== textSource.value) {
    textPreviewEditor.value = textSource.value;
  }
  queueTextPdfPreview();
});
textDocumentTitle.addEventListener("input", () => setTextConversionStatus(""));
[textPageSize, textFontFamily, textFontSize, textAlignment, textLineSpacing].forEach((control) => {
  control.addEventListener("change", queueTextPdfPreview);
});
textToPdfButton.addEventListener("click", downloadTextPdf);
textPreviewPrevious.addEventListener("click", () => {
  textPreviewPageIndex -= 1;
  renderTextPdfPreview();
});
textPreviewNext.addEventListener("click", () => {
  textPreviewPageIndex += 1;
  renderTextPdfPreview();
});
queueTextPdfPreview();

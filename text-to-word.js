"use strict";

textToWordButton.addEventListener("click", async () => {
  const settings = getTextDocument();
  if (textToWordButton.disabled || !settings.text.trim()) return;

  setTextConversionBusy(true);
  setTextConversionStatus("");
  textToWordButton.textContent = "Creating Word document…";

  try {
    const docx = window.docx;
    if (!docx) throw new Error("The Word export library could not load. Check your internet connection and reload.");

    const title = safePdfOutputName(settings.title.replace(/\.docx$/i, ""), "my-document");
    const wordDocument = createTextWordDocument(docx, settings, title);
    const filename = `${title}.docx`;
    downloadBlob(await docx.Packer.toBlob(wordDocument), filename);
    setTextConversionStatus(`Downloaded ${filename}.`, "success");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Please try again.";
    setTextConversionStatus(`Could not create the Word document. ${message}`);
  } finally {
    textToWordButton.textContent = "Download Word document";
    setTextConversionBusy(false);
  }
});

function createTextWordDocument(docx, settings, title) {
  const twipsPerPoint = 20;
  const singleLineSpacing = 240;
  const font = {
    Helvetica: "Arial",
    TimesRoman: "Times New Roman",
    Courier: "Courier New"
  }[settings.fontFamily];
  const alignment = {
    left: docx.AlignmentType.LEFT,
    center: docx.AlignmentType.CENTER,
    right: docx.AlignmentType.RIGHT,
    justify: docx.AlignmentType.JUSTIFIED
  }[settings.alignment];
  const spacing = {
    before: 0,
    after: 0,
    line: Math.round(settings.lineSpacing * singleLineSpacing),
    lineRule: docx.LineRuleType.AUTO
  };
  const margin = Math.round(settings.margin * twipsPerPoint);
  const paragraphs = getTextDocumentParagraphs(settings.text).map((lines) => (
    new docx.Paragraph({
      alignment,
      spacing,
      children: lines.map((line, index) => new docx.TextRun({
        text: replaceInvalidWordCharacters(line),
        break: index === 0 ? 0 : 1
      }))
    })
  ));

  return new docx.Document({
    title: replaceInvalidWordCharacters(title),
    styles: {
      default: { document: { run: { font, size: settings.fontSize * 2 } } }
    },
    sections: [{
      properties: {
        page: {
          size: {
            width: Math.round(settings.pageWidth * twipsPerPoint),
            height: Math.round(settings.pageHeight * twipsPerPoint)
          },
          margin: { top: margin, right: margin, bottom: margin, left: margin }
        }
      },
      children: paragraphs
    }]
  });
}

function replaceInvalidWordCharacters(text) {
  return text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uD800-\uDFFF\uFFFE\uFFFF]/gu, "\uFFFD");
}

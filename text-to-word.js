"use strict";

textToWordButton.addEventListener("click", async () => {
  const settings = getTextDocument();
  if (textToWordButton.disabled || !settings.text.trim()) return;

  setTextConversionBusy(true);
  setTextConversionStatus("");
  textToWordButton.textContent = "Creating Word document…";

  try {
    await KaiFontManager.loadFontForText(settings.font, settings.text);
    const docx = await loadDocumentLibrary("docx");

    const title = safePdfOutputName(settings.title.replace(/\.docx$/i, ""), "my-document");
    const wordDocument = createTextWordDocument(docx, settings, title);
    const filename = `${title}.docx`;
    downloadBlob(await docx.Packer.toBlob(wordDocument), filename, document.querySelector("#text-converter-status"));
    const fontNote = settings.font.source === "system"
      ? ""
      : ` Font "${settings.font.family}" is referenced by name and may need to be installed on the device opening the file.`;
    setTextConversionStatus(`Downloaded ${filename}.${fontNote}`, "success");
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
  const font = settings.font.family;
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
        break: index === 0 ? 0 : 1,
        bold: settings.font.bold || settings.font.weight >= 600,
        italics: settings.font.italic,
        underline: settings.font.underline ? { type: docx.UnderlineType.SINGLE } : undefined,
        strike: settings.font.strike,
        superScript: settings.font.superscript,
        subScript: settings.font.subscript,
        color: settings.font.color.slice(1).toUpperCase(),
        ...(settings.font.modified.includes("highlight")
          ? { shading: { fill: settings.font.highlight.slice(1).toUpperCase() } }
          : {}),
        characterSpacing: Math.round(settings.font.letterSpacing * 15)
      }))
    })
  ));

  return new docx.Document({
    title: replaceInvalidWordCharacters(title),
    styles: {
      default: {
        document: {
          run: {
            font,
            size: settings.fontSize * 2,
            bold: settings.font.bold || settings.font.weight >= 600,
            italics: settings.font.italic,
            color: settings.font.color.slice(1).toUpperCase(),
            ...(settings.font.modified.includes("highlight")
              ? { shading: { fill: settings.font.highlight.slice(1).toUpperCase() } }
              : {})
          }
        }
      }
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

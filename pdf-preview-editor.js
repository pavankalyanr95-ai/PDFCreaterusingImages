"use strict";

const pdfPreviewEditInfo = document.querySelector("#pdf-preview-edit-info");
const pdfPreviewEditText = document.querySelector("#pdf-preview-edit-text");
const pdfPreviewEditPage = document.querySelector("#pdf-preview-edit-page");
const pdfPageInsertBlank = document.querySelector("#pdf-page-insert-blank");
const pdfPageMoveUp = document.querySelector("#pdf-page-move-up");
const pdfPageMoveDown = document.querySelector("#pdf-page-move-down");
const pdfPageDelete = document.querySelector("#pdf-page-delete");
const pdfPageManagerStatus = document.querySelector("#pdf-page-manager-status");
const pdfPreviewEditSize = document.querySelector("#pdf-preview-edit-size");
const pdfPreviewEditAlign = document.querySelector("#pdf-preview-edit-align");
const pdfPreviewEditColor = document.querySelector("#pdf-preview-edit-color");
const pdfPreviewFontManager = document.querySelector('[data-font-target="pdf-preview-edit-pages"]');
const pdfPreviewEditAdd = document.querySelector("#pdf-preview-edit-add");
const pdfPreviewEditOriginal = document.querySelector("#pdf-preview-edit-original");
const pdfPreviewEditReplacement = document.querySelector("#pdf-preview-edit-replacement");
const pdfPreviewEditReplace = document.querySelector("#pdf-preview-edit-replace");
const pdfPreviewEditClear = document.querySelector("#pdf-preview-edit-clear");
const pdfPreviewPreserveFormatting = document.querySelector("#pdf-preview-preserve-formatting");
const pdfPreviewOriginalFontFamily = document.querySelector("#pdf-preview-original-font-family");
const pdfPreviewOriginalFontResource = document.querySelector("#pdf-preview-original-font-resource");
const pdfPreviewOriginalFontSize = document.querySelector("#pdf-preview-original-font-size");
const pdfPreviewOriginalFontStyle = document.querySelector("#pdf-preview-original-font-style");
const pdfPreviewOriginalFontColor = document.querySelector("#pdf-preview-original-font-color");
const pdfPreviewEditUndo = document.querySelector("#pdf-preview-edit-undo");
const pdfPreviewEditRedo = document.querySelector("#pdf-preview-edit-redo");
const pdfPreviewEditPages = document.querySelector("#pdf-preview-edit-pages");
const pdfPreviewEditName = document.querySelector("#pdf-preview-edit-name");
const pdfPreviewEditExport = document.querySelector("#pdf-preview-edit-export");
const pdfPreviewEditDownloadLink = document.querySelector("#pdf-preview-edit-download-link");
const pdfPreviewEditStatus = document.querySelector("#pdf-preview-edit-status");
const pdfEditorDirectModeButton = document.querySelector("#pdf-editor-direct-mode");
const pdfEditorReflowModeButton = document.querySelector("#pdf-editor-reflow-mode");
const pdfEditorWordModeButton = document.querySelector("#pdf-editor-word-mode");
const pdfPreviewDirectMode = document.querySelector("#pdf-preview-direct-mode");
const pdfPreviewReflowMode = document.querySelector("#pdf-preview-reflow-mode");
const pdfPreviewWordMode = document.querySelector("#pdf-preview-word-mode");
const pdfReflowDocumentText = document.querySelector("#pdf-reflow-document-text");
const pdfReflowStatus = document.querySelector("#pdf-reflow-status");
const pdfReflowPreview = document.querySelector("#pdf-reflow-preview");
const pdfReflowExport = document.querySelector("#pdf-reflow-export");
const pdfReflowDownload = document.querySelector("#pdf-reflow-download");
const pdfReflowPaperSize = document.querySelector("#pdf-reflow-paper-size");
const pdfReflowOrientation = document.querySelector("#pdf-reflow-orientation");
const structuredEditorHost = document.querySelector("#structured-pdf-editor");
const structuredPdfWorkspace = document.querySelector("#structured-pdf-workspace");
const structuredPdfStatus = document.querySelector("#structured-pdf-status");
const structuredPdfWarnings = document.querySelector("#structured-pdf-warnings");
const structuredPdfOriginal = document.querySelector("#structured-pdf-original");
const structuredPdfFinalPreview = document.querySelector("#structured-pdf-final-preview");
const structuredPdfSourcePage = document.querySelector("#structured-pdf-source-page");
const structuredPdfInlineEdit = document.querySelector("#structured-pdf-inline-edit");
const structuredPdfModeButtons = Array.from(document.querySelectorAll(".pdf-editor-mode-switch button[data-document-mode]"));
const structuredPdfPanels = Array.from(document.querySelectorAll("[data-document-panel]"));
const structuredPdfName = document.querySelector("#structured-pdf-name");
const structuredPdfPaperSize = document.querySelector("#structured-pdf-paper-size");
const structuredPdfOrientation = document.querySelector("#structured-pdf-orientation");
const structuredPdfTargetSize = document.querySelector("#structured-pdf-target-size");
const structuredPdfTargetPreset = document.querySelector("#structured-pdf-target-preset");
const structuredPdfTargetCustomControl = document.querySelector("#structured-pdf-target-custom-control");
const structuredPdfTargetUnitControl = document.querySelector("#structured-pdf-target-unit-control");
const structuredPdfTargetUnit = document.querySelector("#structured-pdf-target-unit");
const structuredPdfFileInfo = document.querySelector("#structured-pdf-file-info");
const structuredPdfDownloadPdf = document.querySelector("#structured-pdf-download-pdf");
const structuredPdfDownloadDocx = document.querySelector("#structured-pdf-download-docx");
let structuredEditor;
let structuredEditorModule;
let structuredDocument;
let structuredPdfPreviewBlob;
let structuredPdfPreviewUrl;
let structuredDocxUrl;
let structuredPdfArtifact;
let structuredDocxArtifact;

const pdfPreviewLineHeight = 1.25;
let pdfPreviewFontSequence = 0;
let pdfPreviewSession;

pdfPreviewEditAdd.addEventListener("click", addPdfPreviewAnnotation);
pdfPreviewEditText.addEventListener("input", updatePdfPreviewEditControls);
pdfPreviewEditReplacement.addEventListener("input", updatePdfPreviewEditControls);
pdfPreviewEditReplace.addEventListener("click", applyPdfPreviewReplacement);
pdfPreviewEditClear.addEventListener("click", clearPdfPreviewSelection);
pdfPreviewEditUndo.addEventListener("click", () => restorePdfPreviewHistory(-1));
pdfPreviewEditRedo.addEventListener("click", () => restorePdfPreviewHistory(1));
pdfPreviewEditName.addEventListener("input", () => {
  clearPdfPreviewDownload(pdfPreviewSession);
  clearPdfReflowArtifact(pdfPreviewSession);
});
pdfPreviewEditPage.addEventListener("change", () => {
  if (pdfPreviewSession?.source) {
    clearPdfPreviewSelection();
    renderPdfEditPage(pdfPreviewSession, Number(pdfPreviewEditPage.value));
  }
});
pdfPageInsertBlank.addEventListener("click", insertBlankPdfPage);
pdfPageMoveUp.addEventListener("click", () => movePdfPage(-1));
pdfPageMoveDown.addEventListener("click", () => movePdfPage(1));
pdfPageDelete.addEventListener("click", deletePdfPage);
pdfPreviewEditExport.addEventListener("click", exportEditedPdfPreview);
pdfEditorDirectModeButton.addEventListener("click", () => selectPdfEditorMode("direct"));
pdfEditorReflowModeButton.addEventListener("click", () => void selectPdfEditorMode("reflow"));
pdfEditorWordModeButton.addEventListener("click", () => void selectPdfEditorMode("word"));
pdfReflowDocumentText.addEventListener("input", () => {
  clearPdfReflowArtifact(pdfPreviewSession);
  if (pdfPreviewSession) {
    pdfPreviewSession.reflowRevision = (pdfPreviewSession.reflowRevision ?? 0) + 1;
    setPdfReflowStatus("Text changed. Create a new preview to download the latest revision.");
  }
  updatePdfPreviewEditControls();
});
for (const control of [pdfReflowPaperSize, pdfReflowOrientation]) {
  control.addEventListener("change", () => {
    clearPdfReflowArtifact(pdfPreviewSession);
    setPdfReflowStatus("Page layout changed. Create a new preview to export with these settings.");
    updatePdfPreviewEditControls();
  });
}
pdfReflowExport.addEventListener("click", exportPdfReflowCopy);
structuredPdfModeButtons.forEach((button) => button.addEventListener("click", () => {
  void selectStructuredPdfMode(button.dataset.documentMode);
}));
document.querySelector("#structured-pdf-undo")?.addEventListener("click", () => structuredEditor?.editor.commands.undo());
document.querySelector("#structured-pdf-redo")?.addEventListener("click", () => structuredEditor?.editor.commands.redo());
document.querySelector("#structured-pdf-font-size")?.addEventListener("change", (event) => {
  const size = Number(event.currentTarget.value);
  if (Number.isFinite(size) && size >= 6 && size <= 72 && structuredEditor) {
    structuredEditorModule.setDocumentEditorFontSize(structuredEditor.editor, `${size}pt`);
  }
});
document.querySelector("#structured-pdf-font-family")?.addEventListener("change", (event) => {
  structuredEditor?.editor.chain().focus().setFontFamily(event.currentTarget.value).run();
});
document.querySelector("#structured-pdf-color")?.addEventListener("input", (event) => {
  structuredEditor?.editor.chain().focus().setColor(event.currentTarget.value).run();
});
document.querySelector("#structured-pdf-align")?.addEventListener("change", (event) => {
  structuredEditor?.editor.chain().focus().setTextAlign(event.currentTarget.value).run();
});
document.querySelector("#structured-pdf-replace-button")?.addEventListener("click", () => {
  if (!structuredEditor) return;
  const search = document.querySelector("#structured-pdf-find").value;
  const replacement = document.querySelector("#structured-pdf-replace").value;
  const count = structuredEditorModule.findAndReplaceDocumentText(structuredEditor.editor, search, replacement);
  setStructuredPdfStatus(count
    ? `Replaced ${count} occurrence${count === 1 ? "" : "s"}.`
    : "No matching text was found.", count ? undefined : "warning");
});
document.querySelectorAll("[data-document-command]").forEach((button) => button.addEventListener("click", () => {
  const command = button.dataset.documentCommand;
  if (!structuredEditor) return;
  const chain = structuredEditor.editor.chain().focus();
  if (command === "bold") chain.toggleBold().run();
  else if (command === "italic") chain.toggleItalic().run();
  else if (command === "underline") chain.toggleUnderline().run();
  else if (command === "strike") chain.toggleStrike().run();
  else if (command === "bulletList") chain.toggleBulletList().run();
  else if (command === "orderedList") chain.toggleOrderedList().run();
  else if (command === "pageBreak") chain.insertContent({ type: "pageBreak" }).run();
  else if (command === "indent") structuredEditorModule.changeDocumentIndent(structuredEditor.editor, 18);
  else if (command === "table") chain.insertTable({ rows: 2, cols: 2, withHeaderRow: true }).run();
}));
document.querySelector("#structured-pdf-add-image")?.addEventListener("click", () => {
  document.querySelector("#structured-pdf-image-input").click();
});
document.querySelector("#structured-pdf-image-input")?.addEventListener("change", async (event) => {
  const [file] = event.currentTarget.files ?? [];
  event.currentTarget.value = "";
  if (!file || !structuredEditor) return;
  if (!["image/png", "image/jpeg"].includes(file.type)) {
    setStructuredPdfStatus("Choose a PNG or JPEG image to insert.", "warning");
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    setStructuredPdfStatus("Images must be 10 MB or smaller.", "warning");
    return;
  }
  try {
    const src = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Could not read the selected image."));
      reader.readAsDataURL(file);
    });
    const image = new Image();
    image.src = src;
    await image.decode();
    structuredEditor.editor.chain().focus().setImage({
      src,
      alt: file.name,
      width: image.naturalWidth,
      height: image.naturalHeight
    }).run();
    setStructuredPdfStatus("Image added to the editable document.");
  } catch (error) {
    setStructuredPdfStatus(`Could not add the image. ${pdfToolErrorMessage(error)}`, "warning");
  }
});
document.querySelector("#structured-pdf-export-pdf")?.addEventListener("click", () => void saveStructuredPdf());
document.querySelector("#structured-pdf-export-docx")?.addEventListener("click", () => void exportStructuredDocx());
for (const button of ["#structured-pdf-save", "#structured-pdf-save-bottom"]) {
  document.querySelector(button)?.addEventListener("click", () => void saveStructuredPdf());
}
for (const button of [
  "#structured-pdf-download-pdf-top",
  "#structured-pdf-download-pdf",
  "#structured-pdf-download-pdf-bottom"
]) {
  document.querySelector(button)?.addEventListener("click", () => downloadStructuredArtifact("pdf"));
}
for (const button of [
  "#structured-pdf-download-docx-top",
  "#structured-pdf-download-docx",
  "#structured-pdf-download-docx-bottom"
]) {
  document.querySelector(button)?.addEventListener("click", () => downloadStructuredArtifact("docx"));
}
for (const control of document.querySelectorAll("[data-format-command]")) {
  control.addEventListener("change", (event) => {
    if (!structuredEditor) return;
    const command = event.currentTarget.dataset.formatCommand;
    const chain = structuredEditor.editor.chain().focus();
    if (command === "bold") chain.toggleBold().run();
    else if (command === "italic") chain.toggleItalic().run();
    else if (command === "underline") chain.toggleUnderline().run();
    else if (command === "strike") chain.toggleStrike().run();
  });
}
document.querySelector("#structured-pdf-insert-paragraph")?.addEventListener("click", () => {
  structuredEditor?.editor.chain().focus().insertContent({
    type: "paragraph",
    content: [{ type: "text", text: "New paragraph" }]
  }).run();
});
for (const [selector, attribute, min, max] of [
  ["#structured-pdf-line-spacing", "lineSpacing", 1, 3],
  ["#structured-pdf-space-after", "spaceAfter", 0, 72]
]) {
  document.querySelector(selector)?.addEventListener("change", (event) => {
    const value = Number(event.currentTarget.value);
    if (Number.isFinite(value) && value >= min && value <= max && structuredEditor) {
      structuredEditor.editor.chain().focus().updateAttributes("paragraph", { [attribute]: value }).run();
    }
  });
}
document.querySelector("#structured-pdf-zoom")?.addEventListener("input", (event) => {
  const scale = Number(event.currentTarget.value) / 100;
  structuredEditorHost.style.transform = `scale(${scale})`;
  structuredEditorHost.style.transformOrigin = "top center";
  structuredEditorHost.style.width = `${100 / scale}%`;
  document.querySelector("#structured-pdf-zoom-value").value = `${Math.round(scale * 100)}%`;
});
document.querySelector("#structured-pdf-sidebar-toggle")?.addEventListener("click", (event) => {
  const sidebar = document.querySelector(".structured-pdf-sidebar");
  sidebar.classList.toggle("is-collapsed");
  event.currentTarget.textContent = sidebar.classList.contains("is-collapsed") ? "Show pages" : "Collapse pages";
});
document.querySelector("#structured-pdf-font-family")?.addEventListener("change", (event) => {
  structuredEditor?.editor.chain().focus().setFontFamily(event.currentTarget.value).run();
});
document.querySelector("#structured-pdf-ocr")?.addEventListener("click", () => void runStructuredPdfOcr());
structuredPdfName?.addEventListener("input", clearStructuredPdfDownloads);
structuredPdfTargetPreset?.addEventListener("change", () => {
  const custom = structuredPdfTargetPreset.value === "custom";
  structuredPdfTargetCustomControl.hidden = !custom;
  structuredPdfTargetUnitControl.hidden = !custom;
  markStructuredPdfSettingsChanged();
});
for (const control of [structuredPdfTargetSize, structuredPdfTargetUnit, structuredPdfPaperSize, structuredPdfOrientation].filter(Boolean)) {
  control.addEventListener("change", markStructuredPdfSettingsChanged);
  control.addEventListener("input", markStructuredPdfSettingsChanged);
}

function detectPdfFontFormat(bytes) {
  const signature = String.fromCharCode(...bytes.subarray(0, 4));
  if (signature === "OTTO") return "otf";
  if (signature === "wOF2") return "woff2";
  if (signature === "wOFF") return "woff";
  if (signature === "true" || (bytes[0] === 0 && bytes[1] === 1 && bytes[2] === 0 && bytes[3] === 0)) {
    return "ttf";
  }
  return "unknown";
}

function setPdfPreviewStatus(message, state) {
  pdfPreviewEditStatus.textContent = message;
  pdfPreviewEditStatus.classList.toggle("is-success", state === "success");
  pdfPreviewEditStatus.classList.toggle("is-warning", state === "warning");
}

function setPdfReflowStatus(message, state) {
  pdfReflowStatus.textContent = message;
  pdfReflowStatus.classList.toggle("is-success", state === "success");
  pdfReflowStatus.classList.toggle("is-warning", state === "warning");
}

async function selectPdfEditorMode(mode) {
  const reflow = mode === "reflow";
  const word = mode === "word";
  pdfEditorDirectModeButton.setAttribute("aria-pressed", String(!reflow && !word));
  pdfEditorReflowModeButton.setAttribute("aria-pressed", String(reflow));
  pdfEditorWordModeButton.setAttribute("aria-pressed", String(word));
  pdfPreviewDirectMode.hidden = reflow || word;
  pdfPreviewReflowMode.hidden = !reflow;
  pdfPreviewWordMode.hidden = !word;
  if (word) {
    window.dispatchEvent(new CustomEvent("kai:pdf-word-mode-requested"));
    return Boolean(pdfPreviewSession);
  }
  if (!reflow || !pdfPreviewSession) return false;
  const session = pdfPreviewSession;
  if (session.reflowText !== undefined) return true;
  setPdfReflowStatus("Extracting selectable text from the PDF…");
  try {
    const pageTexts = [];
    for (let pageNumber = 1; pageNumber <= session.source.numPages; pageNumber += 1) {
      const page = await session.source.getPage(pageNumber);
      try {
        const content = await page.getTextContent();
        pageTexts.push(extractPdfPageReflowText(content));
      } finally {
        page.cleanup();
      }
      if (pdfPreviewSession !== session) return false;
    }
    const text = pageTexts.join("\n\n");
    if (text.length > 200000) {
      throw new Error("This document contains more than 200,000 extracted characters. Use direct editing or split the PDF into smaller files.");
    }
    session.reflowText = text;
    session.reflowRevision = 0;
    pdfReflowDocumentText.value = text;
    updatePdfPreviewEditControls();
    setPdfReflowStatus(text.trim()
      ? "Text extracted. Edit paragraphs freely; text-only export will wrap and paginate the content."
      : "No selectable text was found. Scanned pages require OCR before they can be edited in reflow mode.", text.trim() ? undefined : "warning");
    return Boolean(text.trim());
  } catch (error) {
    if (pdfPreviewSession === session) {
      setPdfReflowStatus(`Could not extract document text. ${pdfToolErrorMessage(error)}`, "warning");
    }
    return false;
  }
}

function extractPdfPageReflowText(content) {
  const lines = [];
  let line = "";
  let lineBaseline;
  let previousBaseline;
  let lastFontSize = 12;
  let lastRight = 0;
  const finishLine = (baseline, fontSize) => {
    if (line.trim()) {
      lines.push({
        text: line.trimEnd(),
        gap: previousBaseline === undefined ? 0 : Math.abs(baseline - previousBaseline),
        fontSize: lastFontSize
      });
      previousBaseline = baseline;
    }
    line = "";
    lineBaseline = undefined;
    lastRight = 0;
    lastFontSize = fontSize;
  };
  for (const item of content.items) {
    if (typeof item.str !== "string" || !item.str.trim()) continue;
    const baseline = item.transform?.[5] ?? lineBaseline ?? previousBaseline ?? 0;
    const left = item.transform?.[4] ?? lastRight;
    const fontSize = Math.hypot(item.transform?.[2] ?? 0, item.transform?.[3] ?? 0) || lastFontSize;
    if (line && Math.abs(baseline - lineBaseline) > Math.max(2, fontSize * 0.35)) {
      finishLine(lineBaseline, lastFontSize);
    }
    if (!line) lineBaseline = baseline;
    if (line && left - lastRight > Math.max(1.5, fontSize * 0.18)) line += " ";
    line += item.str;
    lastFontSize = fontSize;
    lastRight = left + (item.width ?? 0);
    if (item.hasEOL) finishLine(lineBaseline, fontSize);
  }
  if (line.trim()) finishLine(lineBaseline, lastFontSize);
  return lines.map((entry, index) => {
    const previous = lines[index - 1];
    return `${previous && entry.gap > Math.max(previous.fontSize, entry.fontSize) * 1.65 ? "\n" : ""}${entry.text}`;
  }).join("\n").trim();
}

async function loadPdfForPreviewEditing(file) {
  if (file && file === pdfPreviewSession?.file) return;
  const previous = pdfPreviewSession;
  structuredEditor?.destroy();
  structuredEditor = undefined;
  structuredDocument = undefined;
  structuredPdfWorkspace.hidden = true;
  structuredPdfOriginal.replaceChildren();
  structuredPdfFinalPreview.replaceChildren();
  document.querySelector("#structured-pdf-thumbnails").replaceChildren();
  document.querySelector("#structured-pdf-page-count").textContent = "";
  previous?.finalLoadingTask?.destroy().catch(() => {});
  clearStructuredPdfDownloads();
  clearPdfPreviewDownload(previous);
  clearPdfReflowArtifact(previous);
  if (previous?.selectedText) clearPdfPreviewSelection();
  pdfPreviewSession = file
    ? {
      file,
      annotations: [],
      replacements: [],
      formEdits: new Map(),
      sourceFonts: new Map(),
      sourceFontFaces: new Set(),
      fontWarnings: new Set(),
      fontMetadataWarnings: new Set(),
      history: [],
      historyIndex: -1
    }
    : undefined;
  const session = pdfPreviewSession;
  window.dispatchEvent(new CustomEvent("kai:pdf-source-loaded", { detail: { file } }));
  previous?.preview?.renderTask?.cancel();
  releasePdfSourceFontFaces(previous);
  previous?.loadingTask?.destroy().catch(() => {});
  pdfPreviewEditPages.replaceChildren();
  pdfReflowDocumentText.value = "";
  pdfReflowPaperSize.value = "original";
  pdfReflowOrientation.value = "original";
  pdfReflowPreview.replaceChildren();
  pdfReflowDownload.hidden = true;
  pdfPreviewDirectMode.hidden = false;
  pdfPreviewReflowMode.hidden = true;
  pdfEditorDirectModeButton.setAttribute("aria-pressed", "true");
  pdfEditorReflowModeButton.setAttribute("aria-pressed", "false");
  pdfPreviewEditPage.replaceChildren(new Option(file ? "Loading pages…" : "Choose PDF first", ""));
  pdfPreviewEditPage.disabled = true;
  pdfPageManagerStatus.textContent = file ? "Loading pages…" : "Open a PDF to manage its pages.";
  pdfPreviewEditText.value = "";
  pdfPreviewEditOriginal.value = "";
  pdfPreviewEditReplacement.value = "";
  pdfPreviewEditReplacement.disabled = true;
  resetPdfPreviewFontProperties();
  pdfPreviewEditName.value = file ? safePdfOutputName(file.name, "edited-document") : "edited-document";
  pdfPreviewEditInfo.textContent = file ? formatPdfToolBytes(file.size) : "";
  setPdfPreviewStatus(file ? "Opening your PDF…" : "");
  updatePdfPreviewEditControls();
  if (!session) return;

  try {
    const [pdfjs, bytes] = await Promise.all([loadPdfJsForTools(), file.arrayBuffer()]);
    if (pdfPreviewSession !== session) return;
    session.loadingTask = pdfjs.getDocument({
      ...window.KaiPdfRuntime.documentOptions,
      data: new Uint8Array(bytes),
      fontExtraProperties: true
    });
    session.source = await session.loadingTask.promise;
    if (pdfPreviewSession !== session) return;
    const pageCount = session.source.numPages;
    session.pageOrder = Array.from({ length: pageCount }, (_, index) => ({
      id: `source-page-${index + 1}`,
      sourcePageNumber: index + 1,
      width: undefined,
      height: undefined
    }));
    session.originalPageOrder = session.pageOrder.map(({ id }) => id);
    pdfPreviewEditPage.replaceChildren();
    refreshPdfPageControls(session, 1);
    pdfPreviewEditPage.disabled = false;
    updatePdfPageManagerControls(session);
    pdfPreviewEditInfo.textContent =
      `${pageCount} page${pageCount === 1 ? "" : "s"} · ${formatPdfToolBytes(file.size)}`;
    recordPdfPreviewHistory(session, true);
    await renderPdfEditPage(session, 1);
    await initializeStructuredPdfDocument(session, pdfjs);
  } catch (error) {
    if (pdfPreviewSession !== session) return;
    pdfPreviewSession = undefined;
    session.loadingTask?.destroy().catch(() => {});
    pdfPageManagerStatus.textContent = "Open a PDF to manage its pages.";
    pdfPreviewEditPage.replaceChildren(new Option("Choose PDF first", ""));
    pdfPreviewEditPage.disabled = true;
    updatePdfPreviewEditControls();
    setPdfPreviewStatus(`Could not open this PDF. ${pdfToolErrorMessage(error)}`, "warning");
  }
}

function setStructuredPdfStatus(message, state) {
  structuredPdfStatus.textContent = message;
  structuredPdfStatus.classList.toggle("is-success", state === "success");
  structuredPdfStatus.classList.toggle("is-warning", state === "warning");
}

function clearStructuredPdfDownloads() {
  for (const url of [structuredPdfPreviewUrl, structuredDocxUrl]) {
    if (url) URL.revokeObjectURL(url);
  }
  structuredPdfPreviewUrl = undefined;
  structuredDocxUrl = undefined;
  structuredPdfPreviewBlob = undefined;
  structuredPdfArtifact = undefined;
  structuredDocxArtifact = undefined;
  for (const selector of [
    "#structured-pdf-download-pdf-top", "#structured-pdf-download-pdf", "#structured-pdf-download-pdf-bottom",
    "#structured-pdf-download-docx-top", "#structured-pdf-download-docx", "#structured-pdf-download-docx-bottom"
  ]) {
    const button = document.querySelector(selector);
    if (button) button.disabled = true;
  }
  for (const selector of ["#structured-pdf-pdf-link", "#structured-pdf-docx-link"]) {
    const link = document.querySelector(selector);
    if (link) {
      link.hidden = true;
      link.removeAttribute("href");
      link.removeAttribute("download");
    }
  }
  if (structuredPdfFileInfo) structuredPdfFileInfo.textContent = "";
}

function markStructuredPdfSettingsChanged() {
  if (!structuredDocument) return;
  clearStructuredPdfDownloads();
  setStructuredPdfStatus("Export settings changed. Generate a new preview before downloading.");
}

async function initializeStructuredPdfDocument(session, pdfjs) {
  const [modelModule, editorModule] = await Promise.all([
    import("/pdf-document-model.mjs"),
    import("/document-editor.js")
  ]);
  if (pdfPreviewSession !== session) return;
  structuredEditorModule = editorModule;
  structuredDocument = await modelModule.reconstructPdfDocument(session.source, session.file, pdfjs.OPS);
  if (pdfPreviewSession !== session) return;
  await loadStructuredPdfFonts(structuredDocument, session);
  if (pdfPreviewSession !== session) return;
  const content = structuredDocument.sections[0]?.content ?? [];
  structuredEditor = editorModule.mountDocumentEditor(
    structuredEditorHost,
    { type: "doc", content },
    () => {
      structuredDocument.sections[0].content = structuredEditor?.editor.getJSON().content ?? [];
      structuredDocument.revision += 1;
      clearStructuredPdfDownloads();
      setStructuredPdfStatus("Edits are ready. Generate a new preview before downloading.");
    }
  );
  session.originalStructuredContent = JSON.stringify(structuredEditor.editor.getJSON().content);
  structuredPdfWarnings.replaceChildren(...structuredDocument.warnings.map((warning) => {
    const item = document.createElement("li");
    item.textContent = warning;
    return item;
  }));
  structuredPdfName.value = safePdfOutputName(session.file.name, "edited-document");
  structuredPdfPaperSize.value = "original";
  structuredPdfOrientation.value = "original";
  structuredPdfInlineEdit.append(
    document.querySelector(".pdf-edit-toolbar"),
    document.querySelector(".pdf-edit-replace-toolbar"),
    pdfPreviewEditStatus
  );
  structuredPdfSourcePage.append(pdfPreviewEditPages);
  const firstParagraph = structuredEditorHost.querySelector("p, h1, h2, h3");
  if (firstParagraph) {
    const firstFontSize = parseFloat(firstParagraph.querySelector('[style*="font-size"]')?.style.fontSize ?? "");
    if (Number.isFinite(firstFontSize)) document.querySelector("#structured-pdf-font-size").value = String(firstFontSize);
  }
  await renderStructuredPdfThumbnails(session.source, structuredDocument.pages, () => pdfPreviewSession === session);
  await renderStructuredPdfPages(session.source, structuredPdfOriginal, () => pdfPreviewSession === session);
  await selectStructuredPdfMode("edit");
  structuredPdfWorkspace.hidden = false;
  setStructuredPdfStatus(content.some((node) => node.content?.length)
    ? `Direct PDF editing is ready. ${session.source.numPages} page${session.source.numPages === 1 ? "" : "s"} loaded; click text on the page to select it. Use “Original” to view without editing controls or “Reconstructed text (experimental)” for paragraph editing.`
    : "No selectable text was found. Run scanned-page OCR to add editable text.", content.some((node) => node.content?.length) ? undefined : "warning");
}

async function loadStructuredPdfFonts(model, session) {
  const resources = await Promise.all(model.fontReferences.map(async ({ fontResourceId }) => [
    fontResourceId,
    await loadPdfPreviewSourceFont(session, fontResourceId)
  ]));
  const appearances = new Map(resources);
  const visit = (node) => {
    for (const mark of node.marks ?? []) {
      if (mark.type !== "textStyle" || !mark.attrs?.fontResourceId) continue;
      const appearance = appearances.get(mark.attrs.fontResourceId);
      if (appearance?.family || appearance?.metadata?.familyName) {
        mark.attrs.fontFamily = appearance.family || appearance.metadata.familyName;
      }
      if (Number.isFinite(appearance?.weight)) mark.attrs.fontWeight = appearance.weight;
      if (appearance?.bold && !node.marks.some(({ type }) => type === "bold")) {
        node.marks.push({ type: "bold" });
      }
      if (appearance?.italic && !node.marks.some(({ type }) => type === "italic")) {
        node.marks.push({ type: "italic" });
      }
    }
    for (const child of node.content ?? []) visit(child);
  };
  for (const node of model.sections[0]?.content ?? []) visit(node);
  await document.fonts.ready;
}

async function renderStructuredPdfThumbnails(pdf, pages, isCurrent) {
  const nav = document.querySelector("#structured-pdf-thumbnails");
  const count = document.querySelector("#structured-pdf-page-count");
  nav.replaceChildren();
  count.textContent = `${pages.length} page${pages.length === 1 ? "" : "s"}`;
  for (const pageInfo of pages) {
    const page = await pdf.getPage(pageInfo.number);
    try {
      if (!isCurrent()) return;
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: Math.min(0.24, 120 / base.width) });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const context = canvas.getContext("2d", { alpha: false });
      if (!context) throw new Error("Canvas is unavailable for the PDF page thumbnail.");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "structured-pdf-thumbnail";
      button.setAttribute("aria-label", `Go to page ${pageInfo.number}`);
      button.append(canvas, document.createTextNode(`Page ${pageInfo.number}`));
      button.addEventListener("click", () => {
        const selectedMode = document.querySelector(
          '.pdf-editor-mode-switch button[data-document-mode][aria-pressed="true"]'
        )?.dataset.documentMode;
        if (selectedMode === "edit") {
          pdfPreviewEditPage.value = String(pageInfo.number);
          clearPdfPreviewSelection();
          void renderPdfEditPage(pdfPreviewSession, pageInfo.number);
          return;
        }
        if (selectedMode === "original" || selectedMode === "preview") {
          const host = selectedMode === "original" ? structuredPdfOriginal : structuredPdfFinalPreview;
          host.querySelectorAll(".pdf-edit-page")[pageInfo.number - 1]
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
        const pageBreak = structuredEditorHost.querySelectorAll('[data-page-break="true"]')[pageInfo.number - 2];
        (pageBreak ?? structuredEditorHost).scrollIntoView({ behavior: "smooth", block: "start" });
        structuredEditor?.editor.commands.focus();
      });
      nav.append(button);
      await page.render({ canvasContext: context, viewport }).promise;
    } finally {
      page.cleanup();
    }
  }
}

async function selectStructuredPdfMode(mode) {
  if (!["original", "edit", "structure", "preview"].includes(mode)) return;
  if (mode === "preview" && !structuredPdfPreviewBlob) {
    setStructuredPdfStatus("Create an updated PDF preview before opening Final Preview.", "warning");
    return;
  }
  for (const button of structuredPdfModeButtons) {
    const selected = button.dataset.documentMode === mode;
    button.setAttribute("aria-pressed", String(selected));
  }
  document.querySelector(".structured-pdf-workbench").dataset.activeDocumentMode = mode;
  for (const panel of structuredPdfPanels) panel.hidden = panel.dataset.documentPanel !== mode;
  if (mode === "preview" && structuredPdfPreviewBlob) {
    const pdfjs = await loadPdfJsForTools();
    const session = pdfPreviewSession;
    if (!session) return;
    session.finalLoadingTask?.destroy().catch(() => {});
    session.finalLoadingTask = pdfjs.getDocument({
      ...window.KaiPdfRuntime.documentOptions,
      data: new Uint8Array(await structuredPdfPreviewBlob.arrayBuffer())
    });
    const finalPdf = await session.finalLoadingTask.promise;
    if (pdfPreviewSession === session) {
      await renderStructuredPdfPages(finalPdf, structuredPdfFinalPreview, () => pdfPreviewSession === session);
      await renderStructuredPdfThumbnails(finalPdf, Array.from(
        { length: finalPdf.numPages },
        (_, index) => ({ number: index + 1 })
      ), () => pdfPreviewSession === session);
      setStructuredPdfStatus(`Final preview ready · ${finalPdf.numPages} page${finalPdf.numPages === 1 ? "" : "s"}.`);
    }
  }
}

async function renderStructuredPdfPages(pdf, host, isCurrent) {
  host.replaceChildren();
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    try {
      if (!isCurrent()) return;
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: Math.min(1.35, 850 / base.width) });
      const wrapper = document.createElement("section");
      wrapper.className = "pdf-edit-page";
      wrapper.setAttribute("aria-label", `Page ${pageNumber} preview`);
      wrapper.style.width = `${Math.ceil(viewport.width)}px`;
      wrapper.style.aspectRatio = `${base.width} / ${base.height}`;
      wrapper.dataset.pageNumber = String(pageNumber);
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const context = canvas.getContext("2d", { alpha: false });
      if (!context) throw new Error("Canvas is unavailable in this browser.");
      wrapper.append(canvas);
      host.append(wrapper);
      await page.render({ canvasContext: context, viewport }).promise;
    } finally {
      page.cleanup();
    }
  }
}

function currentStructuredExportSettings({ includeTarget = true } = {}) {
  let targetBytes = Number(structuredPdfTargetPreset.value) || 0;
  if (includeTarget && structuredPdfTargetPreset.value === "custom") {
    const targetValue = Number(structuredPdfTargetSize.value);
    if (!Number.isFinite(targetValue) || targetValue <= 0) {
      throw new Error("Enter a custom target size greater than zero.");
    }
    const multiplier = structuredPdfTargetUnit.value === "KB" ? 1024 : 1024 * 1024;
    targetBytes = Math.round(targetValue * multiplier);
    if (targetBytes > 100 * 1024 * 1024) throw new Error("Custom target size cannot exceed 100 MB.");
  }
  return {
    pageSetup: structuredDocument?.pageSetup,
    paperSize: structuredPdfPaperSize.value,
    orientation: structuredPdfOrientation.value,
    targetBytes
  };
}

async function getStructuredPdfFontResources(session, model) {
  const resources = await Promise.all(model.fontReferences.map(async (reference) => {
    const id = reference.fontResourceId;
    const appearance = await loadPdfPreviewSourceFont(session, id);
    const metadata = appearance?.metadata ?? {};
    return [id, {
      family: metadata.familyName ?? reference.family,
      editorFamily: appearance?.family ?? metadata.familyName ?? reference.family,
      fullName: metadata.fullName ?? reference.fullName,
      postScriptName: metadata.postScriptName ?? reference.postScriptName,
      weight: appearance?.weight ?? reference.weight ?? 400,
      italic: appearance?.italic ?? reference.italic ?? false,
      bytes: appearance?.reusable ? appearance.bytes : undefined,
      embeddingPermissions: metadata.embeddingPermissions
    }];
  }));
  const pdfFontResources = Object.fromEntries(resources);
  const registeredPdfFonts = {};
  const requiredFonts = new Map();
  const visit = (node) => {
    if (node.type === "text") {
      const style = node.marks?.find((mark) => mark.type === "textStyle")?.attrs ?? {};
      const family = typeof style.fontFamily === "string" ? style.fontFamily : "";
      if (family) {
        const italic = node.marks?.some((mark) => mark.type === "italic") ?? false;
        const weight = Number(style.fontWeight)
          || (node.marks?.some((mark) => mark.type === "bold") ? 700 : 400);
        const original = style.fontResourceId ? pdfFontResources[style.fontResourceId] : undefined;
        const isOriginalFace = original
          && family === original.editorFamily
          && weight === original.weight
          && italic === original.italic;
        if (!isOriginalFace) {
          const key = JSON.stringify([family, weight, italic]);
          const requirement = requiredFonts.get(key) ?? { family, weight, italic, text: "" };
          requirement.text += node.text ?? "";
          requiredFonts.set(key, requirement);
        }
      }
    }
    for (const child of node.content ?? []) visit(child);
  };
  for (const node of model.sections[0]?.content ?? []) visit(node);
  for (const [key, font] of requiredFonts) {
    registeredPdfFonts[key] = await KaiFontManager.resolvePdfFont(font.family, font.weight, font.italic, font.text);
  }
  return { pdfFontResources, registeredPdfFonts };
}

async function exportStructuredPdf() {
  if (!structuredEditor || !structuredDocument) {
    setStructuredPdfStatus("Reconstruct a PDF before exporting.", "warning");
    return;
  }
  const button = document.querySelector("#structured-pdf-export-pdf");
  button.disabled = true;
  let replacingArtifact = false;
  setStructuredPdfStatus("Generating and validating the PDF locally…");
  try {
    structuredEditor.editor.view.dom.blur();
    const revision = structuredDocument.revision;
    const unchanged = JSON.stringify(structuredEditor.editor.getJSON().content)
      === pdfPreviewSession?.originalStructuredContent;
    const settings = {
      ...currentStructuredExportSettings(),
      ...(unchanged ? {} : await getStructuredPdfFontResources(pdfPreviewSession, structuredDocument))
    };
    const keepOriginal = unchanged && settings.paperSize === "original"
      && settings.orientation === "original" && settings.targetBytes === 0;
    const result = keepOriginal
      ? {
        blob: new Blob([await pdfPreviewSession.file.arrayBuffer()], { type: "application/pdf" }),
        warnings: ["No edits or export settings changed; the original PDF bytes are preserved exactly."],
        pageCount: pdfPreviewSession.source.numPages,
        sizeBytes: pdfPreviewSession.file.size,
        targetBytes: 0,
        targetAchieved: true
      }
      : await structuredEditorModule.exportStructuredPdf({
        type: "doc",
        content: structuredDocument.sections[0].content
      }, settings);
    if (revision !== structuredDocument.revision) {
      throw new Error("The document changed during export. Retry to generate the latest revision.");
    }
    clearStructuredPdfDownloads();
    replacingArtifact = true;
    structuredPdfPreviewBlob = result.blob;
    structuredPdfArtifact = await window.KaiDocumentDownloadService.prepare(result.blob, "pdf", revision);
    structuredPdfPreviewUrl = URL.createObjectURL(result.blob);
    const pdfLink = document.querySelector("#structured-pdf-pdf-link");
    pdfLink.href = structuredPdfPreviewUrl;
    pdfLink.download = `${safePdfOutputName(structuredPdfName.value, "edited-document")}.pdf`;
    const requested = result.targetBytes
      ? `Requested maximum ${formatPdfToolBytes(result.targetBytes)}; ${result.targetAchieved ? "achieved" : "not achievable without content/quality loss"}.`
      : "No file-size limit requested.";
    structuredPdfFileInfo.textContent =
      `Generated PDF · ${result.pageCount} pages · ${formatPdfToolBytes(result.sizeBytes)} · revision ${revision}. ${requested} No lossy optimization was applied.`;
    structuredPdfWarnings.replaceChildren(...[
      ...structuredDocument.warnings,
      ...result.warnings
    ].filter((warning, index, all) => all.indexOf(warning) === index).map((warning) => {
      const item = document.createElement("li");
      item.textContent = warning;
      return item;
    }));
    await selectStructuredPdfMode("preview");
    pdfLink.hidden = false;
    for (const selector of [
      "#structured-pdf-download-pdf-top", "#structured-pdf-download-pdf", "#structured-pdf-download-pdf-bottom"
    ]) document.querySelector(selector).disabled = false;
    const pageCount = document.querySelector("#structured-pdf-page-count");
    pageCount.textContent = `${result.pageCount} page${result.pageCount === 1 ? "" : "s"} in exported document`;
    setStructuredPdfStatus(`PDF generated and reopened for preview · ${result.pageCount} page${result.pageCount === 1 ? "" : "s"}.`, "success");
  } catch (error) {
    if (replacingArtifact) clearStructuredPdfDownloads();
    setStructuredPdfStatus(`PDF export failed. ${pdfToolErrorMessage(error)}`, "warning");
  } finally {
    button.disabled = false;
  }
}

function hasDirectPdfEdits(session = pdfPreviewSession) {
  return Boolean(session && (session.formEdits.size
    || session.annotations.some(({ text }) => text.trim())
    || session.replacements.some(({ text, originalText }) => text !== originalText)));
}

function hasStructuredPdfEdits() {
  return Boolean(structuredEditor && JSON.stringify(structuredEditor.editor.getJSON().content)
    !== pdfPreviewSession?.originalStructuredContent);
}

async function saveStructuredPdf() {
  if (hasDirectPdfEdits() && !hasStructuredPdfEdits()) {
    let settings;
    try {
      settings = currentStructuredExportSettings();
    } catch (error) {
      setStructuredPdfStatus(`Could not validate PDF export settings. ${pdfToolErrorMessage(error)}`, "warning");
      return;
    }
    if (settings.paperSize !== "original" || settings.orientation !== "original" || settings.targetBytes) {
      setStructuredPdfStatus(
        "Page-size or target-size changes cannot be combined safely with source-preserving PDF edits. Keep the original settings or use Reconstructed text (experimental).",
        "warning"
      );
      return;
    }
    await exportEditedPdfPreview();
    return;
  }
  if (hasDirectPdfEdits() && hasStructuredPdfEdits()) {
    setStructuredPdfStatus(
      "Source-page edits and reconstructed-text edits cannot yet be safely merged. Undo one editing mode before exporting.",
      "warning"
    );
    return;
  }
  await exportStructuredPdf();
}

async function exportStructuredDocx() {
  if (!structuredEditor) {
    setStructuredPdfStatus("Reconstruct a PDF before exporting.", "warning");
    return;
  }
  const button = document.querySelector("#structured-pdf-export-docx");
  button.disabled = true;
  setStructuredPdfStatus("Generating DOCX locally…");
  try {
    structuredEditor.editor.view.dom.blur();
    const revision = structuredDocument.revision;
    const content = structuredEditor.editor.getJSON().content;
    const docxContent = applyDirectPdfReplacementsToDocument(content, pdfPreviewSession);
    const result = await structuredEditorModule.exportStructuredDocx(
      { type: "doc", content: docxContent },
      currentStructuredExportSettings({ includeTarget: false })
    );
    if (revision !== structuredDocument.revision) {
      throw new Error("The document changed during export. Retry to generate the latest revision.");
    }
    if (structuredDocxUrl) URL.revokeObjectURL(structuredDocxUrl);
    structuredDocxArtifact = await window.KaiDocumentDownloadService.prepare(result.blob, "docx", revision);
    structuredDocxUrl = URL.createObjectURL(result.blob);
    const docxLink = document.querySelector("#structured-pdf-docx-link");
    docxLink.href = structuredDocxUrl;
    docxLink.download = `${safePdfOutputName(structuredPdfName.value, "edited-document")}.docx`;
    docxLink.hidden = false;
    for (const selector of [
      "#structured-pdf-download-docx-top", "#structured-pdf-download-docx", "#structured-pdf-download-docx-bottom"
    ]) document.querySelector(selector).disabled = false;
    setStructuredPdfStatus(result.warnings.length
      ? `DOCX generated. ${result.warnings.join(" ")}`
      : "DOCX generated and ready to download.", result.warnings.length ? "warning" : "success");
  } catch (error) {
    setStructuredPdfStatus(`DOCX export failed. ${pdfToolErrorMessage(error)}`, "warning");
  } finally {
    button.disabled = false;
  }
}

function applyDirectPdfReplacementsToDocument(content, session) {
  const documentContent = JSON.parse(JSON.stringify(content));
  for (const replacement of session?.replacements ?? []) {
    if (replacement.text === replacement.originalText) continue;
    const candidates = [];
    const visit = (node) => {
      if (node.type === "text" && typeof node.text === "string") {
        let start = 0;
        while (true) {
          const index = node.text.indexOf(replacement.originalText, start);
          if (index < 0) break;
          candidates.push({ node, index });
          start = index + replacement.originalText.length;
        }
      }
      for (const child of node.content ?? []) visit(child);
    };
    for (const node of documentContent) visit(node);
    if (candidates.length !== 1) {
      throw new Error(
        `DOCX cannot safely map the selected PDF text “${replacement.originalText}” to exactly one reconstructed text match. The PDF edit is preserved; review the reconstructed text before exporting DOCX.`
      );
    }
    const { node, index } = candidates[0];
    node.text = `${node.text.slice(0, index)}${replacement.text}${node.text.slice(index + replacement.originalText.length)}`;
  }
  return documentContent;
}

function downloadStructuredArtifact(format) {
  const artifact = format === "pdf" ? structuredPdfArtifact : structuredDocxArtifact;
  const button = document.querySelector(`#structured-pdf-download-${format}`);
  if (!artifact || artifact.revision !== structuredDocument?.revision) {
    setStructuredPdfStatus(`Create a current ${format.toUpperCase()} export before downloading.`, "warning");
    if (button) button.disabled = true;
    return;
  }
  const extension = format === "pdf" ? "pdf" : "docx";
  const filename = `${safePdfOutputName(structuredPdfName.value, "edited-document")}.${extension}`;
  try {
    window.KaiDocumentDownloadService.download(artifact, filename);
    setStructuredPdfStatus(`${extension.toUpperCase()} download initiated for revision ${artifact.revision}. Check your browser's download list.`, "success");
  } catch (error) {
    setStructuredPdfStatus(`Download failed. ${pdfToolErrorMessage(error)} Retry the download or export again.`, "warning");
  }
}

async function runStructuredPdfOcr() {
  const session = pdfPreviewSession;
  if (!session || !structuredEditor) {
    setStructuredPdfStatus("Open a PDF before running OCR.", "warning");
    return;
  }
  if (!window.KaiOcr) {
    setStructuredPdfStatus("Browser OCR is unavailable because its OCR module did not load. Reload the page and try again.", "warning");
    return;
  }
  const button = document.querySelector("#structured-pdf-ocr");
  button.disabled = true;
  try {
    const additions = [];
    for (let pageNumber = 1; pageNumber <= session.source.numPages; pageNumber += 1) {
      const page = await session.source.getPage(pageNumber);
      try {
        const text = await page.getTextContent();
        if (text.items.some((item) => typeof item.str === "string" && item.str.trim())) continue;
        const viewport = page.getViewport({ scale: 1.7 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const context = canvas.getContext("2d", { alpha: false });
        if (!context) throw new Error("Canvas is unavailable in this browser.");
        await page.render({ canvasContext: context, viewport }).promise;
        setStructuredPdfStatus(`Recognizing scanned page ${pageNumber} of ${session.source.numPages}…`);
        const recognized = await window.KaiOcr.recognize(canvas, (progress) => {
          const ratio = typeof progress === "number" ? progress : Number(progress?.progress) || 0;
          setStructuredPdfStatus(`Recognizing scanned page ${pageNumber} of ${session.source.numPages}: ${Math.round(ratio * 100)}%`);
        }, { language: "eng" });
        const lines = recognized.data.text.split(/\n+/u).map((line) => line.trim()).filter(Boolean);
        additions.push(...lines.map((textLine) => ({ type: "paragraph", content: [{ type: "text", text: textLine }] })));
      } finally {
        page.cleanup();
      }
      if (pdfPreviewSession !== session) return;
    }
    if (!additions.length) {
      setStructuredPdfStatus("No scanned pages with OCR-readable text were found.", "warning");
      return;
    }
    structuredEditor.editor.commands.insertContent(additions);
    setStructuredPdfStatus(`OCR added ${additions.length} editable text line${additions.length === 1 ? "" : "s"}. Check the recognized text before export.`, "success");
  } catch (error) {
    setStructuredPdfStatus(`OCR failed. ${pdfToolErrorMessage(error)}`, "warning");
  } finally {
    button.disabled = false;
  }
}

async function renderPdfEditPage(session, pageNumber) {
  session.preview?.renderTask?.cancel();
  const pageSpec = session.pageOrder?.[pageNumber - 1];
  if (!pageSpec) return;
  const preview = { pageNumber, pageId: pageSpec.id };
  session.preview = preview;
  const isCurrent = () => pdfPreviewSession === session && session.preview === preview;
  pdfPreviewEditPages.replaceChildren();
  setPdfPreviewStatus(`Rendering page ${pageNumber} of ${session.pageOrder.length}…`);
  updatePdfPreviewEditControls();

  let page;
  try {
    if (!pageSpec.sourcePageNumber) {
      renderBlankPdfEditPage(session, preview, pageSpec);
      return;
    }
    page = await session.source.getPage(pageSpec.sourcePageNumber);
    if (!isCurrent()) return;
    const viewport = page.getViewport({ scale: 1 });
    const scale = Math.min(2, 1400 / Math.max(viewport.width, viewport.height));
    const renderViewport = page.getViewport({ scale });
    const wrapper = document.createElement("section");
    wrapper.className = "pdf-edit-page";
    wrapper.setAttribute("aria-label", `Page ${pageNumber} preview`);
    wrapper.style.width = `${Math.min(820, viewport.width)}px`;
    wrapper.style.aspectRatio = `${viewport.width} / ${viewport.height}`;
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(renderViewport.width);
    canvas.height = Math.ceil(renderViewport.height);
    canvas.setAttribute("aria-hidden", "true");
    const overlay = document.createElement("div");
    overlay.className = "pdf-edit-overlay";
    overlay.addEventListener("click", (event) => selectPdfPreviewTextAtPoint(session, preview, event));
    wrapper.append(canvas, overlay);
    const canvasContext = canvas.getContext("2d", { alpha: false });
    if (!canvasContext) throw new Error("Canvas is unavailable in this browser.");
    preview.renderTask = page.render({ canvasContext, viewport: renderViewport });
    const [, fields, textContent] = await Promise.all([
      preview.renderTask.promise,
      page.getAnnotations({ intent: "display" }),
      page.getTextContent()
    ]);
    if (!isCurrent()) return;
    preview.viewport = viewport;
    preview.userUnit = page.userUnit;
    preview.overlay = overlay;
    await renderPdfPreviewTextTargets(session, preview, textContent);
    if (!isCurrent()) return;
    renderPdfPreviewFormFields(session, preview, fields);
    pdfPreviewEditPages.replaceChildren(wrapper);
    for (const replacement of session.replacements) {
      if (replacement.pageId === pageSpec.id) {
        renderPdfPreviewReplacement(preview, replacement);
      }
    }
    for (const annotation of session.annotations) {
      if (annotation.pageId === pageSpec.id) {
        renderPdfPreviewAnnotation(session, preview, { ...annotation, pageNumber });
      }
    }
    const warnings = [...(session.fontWarnings ?? [])];
    const metadataWarnings = [...(session.fontMetadataWarnings ?? [])];
    const selectableCount = preview.textItems?.length ?? 0;
    const noTextNotice = selectableCount === 0
      ? "No editable text was detected on this page. It may use unsupported text positioning, or be image-only."
      : "";
    setPdfPreviewStatus([
      noTextNotice,
      selectableCount ? "Click text on the page to select it for replacement, or add a text box." : "You can add a text box.",
      warnings.length ? "Some original PDF fonts could not be loaded for accurate replacement preview. Select an authorized font explicitly before applying edits to those lines." : "",
      metadataWarnings.length ? "Some font metadata could not be inspected; reported font identity or style may be incomplete." : ""
    ].filter(Boolean).join(" "), warnings.length || metadataWarnings.length || !selectableCount ? "warning" : undefined);
  } catch (error) {
    if (isCurrent()) {
      preview.overlay = undefined;
      pdfPreviewEditPages.replaceChildren();
      setPdfPreviewStatus(`Could not render page ${pageNumber}. ${pdfToolErrorMessage(error)}`, "warning");
    }
  } finally {
    page?.cleanup();
    if (isCurrent()) updatePdfPreviewEditControls();
  }
}

function renderBlankPdfEditPage(session, preview, pageSpec) {
  const width = pageSpec.width;
  const height = pageSpec.height;
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new Error("The inserted page has invalid dimensions.");
  }
  const wrapper = document.createElement("section");
  wrapper.className = "pdf-edit-page";
  wrapper.setAttribute("aria-label", `Page ${preview.pageNumber} blank page`);
  wrapper.style.width = `${Math.min(820, width)}px`;
  wrapper.style.aspectRatio = `${width} / ${height}`;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  canvas.setAttribute("aria-hidden", "true");
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Canvas is unavailable in this browser.");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  const overlay = document.createElement("div");
  overlay.className = "pdf-edit-overlay";
  overlay.addEventListener("click", (event) => selectPdfPreviewTextAtPoint(session, preview, event));
  wrapper.append(canvas, overlay);
  preview.viewport = { width, height };
  preview.userUnit = 1;
  preview.overlay = overlay;
  preview.textItems = [];
  for (const annotation of session.annotations) {
    if (annotation.pageId === pageSpec.id) {
      renderPdfPreviewAnnotation(session, preview, { ...annotation, pageNumber: preview.pageNumber });
    }
  }
  pdfPreviewEditPages.replaceChildren(wrapper);
  setPdfPreviewStatus(`Blank page ${preview.pageNumber}. Add a text box or choose another page.`);
}

async function renderPdfPreviewTextTargets(session, preview, textContent) {
  const { viewport, overlay, pageNumber } = preview;
  preview.textItems = [];
  const fontIds = [...new Set(textContent.items
    .filter((item) => typeof item.str === "string" && item.str.trim())
    .map((item) => item.fontName))];
  const sourceFonts = new Map(await Promise.all(fontIds.map(async (fontId) => [
    fontId,
    await loadPdfPreviewSourceFont(session, fontId)
  ])));
  if (pdfPreviewSession !== session || session.preview !== preview) return;
  for (const [index, item] of textContent.items.entries()) {
    if (typeof item.str !== "string" || !item.str.trim() || !item.width || !item.height) continue;
    const [a, b, c, d, x, y] = item.transform;
    const baselineLength = Math.hypot(a, b);
    const verticalLength = Math.hypot(c, d);
    if (!baselineLength || !verticalLength || textContent.styles[item.fontName]?.vertical) continue;
    const fontSize = Math.hypot(c, d);
    const style = textContent.styles[item.fontName] ?? {};
    const sourceAppearance = sourceFonts.get(item.fontName);
    const sourceFont = sourceAppearance?.font;
    const metadata = sourceAppearance?.metadata;
    const sourceFontName = metadata?.postScriptName ?? sourceFont?.name ?? item.fontName;
    const sourceFontFamily = metadata?.familyName ?? style.fontFamily ?? sourceFontName;
    const sourceFontStyle = `${metadata?.subfamilyName ?? ""} ${sourceFontName} ${item.fontName} ${style.fontFamily ?? ""}`;
    const ascent = Number.isFinite(style.ascent) ? style.ascent : 0.8;
    const descent = Number.isFinite(style.descent) ? Math.abs(style.descent) : 0.2;
    const baselineX = a / baselineLength * item.width;
    const baselineY = b / baselineLength * item.width;
    const ascentX = c / verticalLength * fontSize * ascent;
    const ascentY = d / verticalLength * fontSize * ascent;
    const descentX = c / verticalLength * fontSize * descent;
    const descentY = d / verticalLength * fontSize * descent;
    const corners = [
      viewport.convertToViewportPoint(x + ascentX, y + ascentY),
      viewport.convertToViewportPoint(x + baselineX + ascentX, y + baselineY + ascentY),
      viewport.convertToViewportPoint(x + baselineX - descentX, y + baselineY - descentY),
      viewport.convertToViewportPoint(x - descentX, y - descentY)
    ];
    const left = Math.max(0, Math.min(...corners.map(([pointX]) => pointX)));
    const targetTop = Math.max(0, Math.min(...corners.map(([, pointY]) => pointY)));
    const right = Math.min(viewport.width, Math.max(...corners.map(([pointX]) => pointX)));
    const targetBottom = Math.min(viewport.height, Math.max(...corners.map(([, pointY]) => pointY)));
    const width = right - left;
    const height = targetBottom - targetTop;
    if (width <= 0 || height <= 0 || fontSize <= 0) continue;
    const textId = `${preview.pageId}:${index}`;
    const textItem = {
      id: textId,
      pageNumber,
      pageId: preview.pageId,
      originalText: item.str,
      x: left,
      y: targetTop,
      width: right - left,
      height: targetBottom - targetTop,
      pdfX: x,
      pdfY: y,
      pdfWidth: item.width,
      textTransform: [...item.transform],
      fontResourceId: item.fontName,
      postScriptFontName: sourceFontName,
      fullFontName: metadata?.fullName ?? sourceFontFamily,
      originalFontFamily: sourceFontFamily,
      fontSubset: metadata?.subset ?? false,
      fontEmbedded: metadata?.embedded ?? false,
      fontFormat: metadata?.format,
      fontEncoding: metadata?.encoding,
      fontType: metadata?.isType3Font ? "Type 3" : metadata?.isCIDFont ? "CID" : "simple",
      fontEmbeddingPermissions: metadata?.embeddingPermissions,
      pdfFontSize: fontSize,
      ascent,
      descent,
      fontName: sourceFontName,
      sourceFontName,
      catalogFontFamily: KaiFontManager.resolveFontFamily(sourceFontFamily),
      fontFamily: sourceAppearance?.family
        ? JSON.stringify(sourceAppearance.family)
        : JSON.stringify(sourceFontFamily),
      sourceFontBytes: sourceAppearance?.reusable ? sourceAppearance.bytes : undefined,
      fontWeight: sourceAppearance?.weight
        ?? (sourceFont?.bold || /bold|black|heavy/i.test(sourceFontStyle) ? 700 : KaiFontManager.getFontWeight?.(sourceFontStyle) ?? 400),
      fontStyle: sourceAppearance?.italic || sourceFont?.italic
        || /italic|oblique/i.test(sourceFontStyle) ? "italic" : "normal",
      viewport,
      userUnit: preview.userUnit
    };
    preview.textItems.push(textItem);
    const target = document.createElement("button");
    target.type = "button";
    target.className = "pdf-edit-text-target";
    target.dataset.textId = textId;
    const hitLeft = Math.max(0, left - 2);
    const hitTop = Math.max(0, targetTop - 2);
    const hitRight = Math.min(viewport.width, right + 2);
    const hitBottom = Math.min(viewport.height, targetBottom + 2);
    target.style.left = `${hitLeft / viewport.width * 100}%`;
    target.style.top = `${hitTop / viewport.height * 100}%`;
    target.style.width = `${(hitRight - hitLeft) / viewport.width * 100}%`;
    target.style.height = `${(hitBottom - hitTop) / viewport.height * 100}%`;
    target.style.clipPath = `polygon(${corners.map(([pointX, pointY]) =>
      `${(pointX - hitLeft) / (hitRight - hitLeft) * 100}% ${(pointY - hitTop) / (hitBottom - hitTop) * 100}%`
    ).join(", ")})`;
    target.setAttribute("aria-label", `Select PDF text: ${item.str.slice(0, 100)}`);
    target.title = "Select this text to replace it";
    const replacement = session.replacements.find((entry) => entry.id === textId);
    if (replacement) target.classList.add("is-replaced");
    if (session.selectedText?.id === textId) target.classList.add("is-selected");
    const selectTarget = (focusReplacement = true) => selectPdfPreviewText({ ...textItem }, { focusReplacement });
    target.addEventListener("pointerdown", (event) => {
      if (event.button === 0) selectTarget(false);
    });
    target.addEventListener("click", selectTarget);
    overlay.append(target);
  }
}

function selectPdfPreviewTextAtPoint(session, preview, event) {
  if (event.target.closest(".pdf-edit-text-target, .pdf-edit-form-field, .pdf-edit-text-box")) return;
  const bounds = preview.overlay.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const x = (event.clientX - bounds.left) / bounds.width * preview.viewport.width;
  const y = (event.clientY - bounds.top) / bounds.height * preview.viewport.height;
  const candidates = (preview.textItems ?? [])
    .map((item) => ({
      item,
      dx: Math.max(item.x - x, 0, x - item.x - item.width),
      dy: Math.max(item.y - y, 0, y - item.y - item.height)
    }))
    .filter(({ dx, dy }) => dx <= 5 && dy <= 6)
    .sort((left, right) => left.dx ** 2 + left.dy ** 2 - right.dx ** 2 - right.dy ** 2);
  if (candidates.length) selectPdfPreviewText(candidates[0].item);
}

function getPdfPreviewSourceFont(session, fontId) {
  const commonObjects = session.source?._transport?.commonObjs;
  if (!commonObjects?.has(fontId)) return Promise.resolve(undefined);
  return new Promise((resolve) => commonObjects.get(fontId, resolve));
}

async function loadPdfPreviewSourceFont(session, fontId) {
  if (session.sourceFonts.has(fontId)) return session.sourceFonts.get(fontId);
  let font;
  let bytes;
  let metadata;
  let bold;
  let italic;
  let weight;
  const loading = (async () => {
    font = await getPdfPreviewSourceFont(session, fontId);
    bytes = getPdfPreviewFontBytes(font?.data);
    if (!font) return undefined;
    let inspected;
    if (bytes) {
      try {
        inspected = await KaiFontManager.inspectFontBytes(bytes);
      } catch {
        session.fontMetadataWarnings.add(fontId);
      }
    }
    const fontStyle = `${inspected?.subfamilyName ?? ""} ${font.name ?? ""} ${font.loadedName ?? ""}`;
    const namedWeight = KaiFontManager.getFontWeight?.(fontStyle) ?? 400;
    weight = inspected?.weight
      ?? (Number.isFinite(font.weight) ? font.weight : namedWeight !== 400 ? namedWeight : font.bold ? 700 : 400);
    bold = weight >= 700;
    italic = inspected?.italic ?? (font.italic === true || /italic|oblique/i.test(fontStyle));
    const familyName = inspected?.familyName || font.familyName || font.systemFontInfo?.fontFamily
      || font.name || fontId;
    const postScriptName = inspected?.postScriptName || font.postscriptName || font.name || fontId;
    metadata = {
      familyName,
      fullName: inspected?.fullName || font.fullName || familyName,
      postScriptName,
      subfamilyName: inspected?.subfamilyName || font.subfamilyName || "",
      aliases: inspected?.aliases ?? [],
      weight,
      italic,
      subset: /^[A-Z]{6}\+/u.test(String(font.name ?? "")),
      embedded: Boolean(bytes && !font.systemFontInfo),
      reusable: Boolean(bytes && !font.systemFontInfo && !font.isType3Font),
      format: bytes ? detectPdfFontFormat(bytes) : undefined,
      encoding: font.cMap?.name ?? font.encodingName ?? undefined,
      isCIDFont: Boolean(font.isCIDFont),
      isType3Font: Boolean(font.isType3Font),
      isOpenType: Boolean(font.isOpenType),
      vertical: Boolean(font.vertical),
      metrics: inspected ? {
        unitsPerEm: inspected.unitsPerEm,
        ascent: inspected.ascent,
        descent: inspected.descent,
        lineGap: inspected.lineGap
      } : undefined,
      embeddingPermissions: inspected?.embeddingPermissions
    };
    if (!bytes) return createPdfFontAppearance({
      font, metadata, bold, italic, weight, family: undefined
    });
    if (bytes.byteLength > 16 * 1024 * 1024 || typeof FontFace !== "function") {
      session.fontWarnings.add(fontId);
      return createPdfFontAppearance({
        font, metadata, bytes, bold, italic, weight, family: undefined
      });
    }
    const family = `KaiPdfSourceFont${++pdfPreviewFontSequence}`;
    const face = new FontFace(family, bytes, {
      weight: String(weight),
      style: italic ? "italic" : "normal"
    });
    await face.load();
    if (pdfPreviewSession !== session) return createPdfFontAppearance({
      font, metadata, bytes, bold, italic, weight, family: undefined
    });
    document.fonts.add(face);
    session.sourceFontFaces.add(face);
    return createPdfFontAppearance({
      font, metadata, bytes, family, bold, italic, weight, fontFaceLoaded: true
    });
  })();
  session.sourceFonts.set(fontId, loading);
  try {
    return await loading;
  } catch (error) {
    session.sourceFonts.delete(fontId);
    session.fontWarnings.add(fontId);
    font ??= await getPdfPreviewSourceFont(session, fontId);
    return font ? createPdfFontAppearance({
      font, metadata, bytes, bold, italic, weight, family: undefined
    }) : undefined;
  }
}

function createPdfFontAppearance({
  font,
  metadata,
  bytes,
  family,
  bold,
  italic,
  weight,
  fontFaceLoaded = false
}) {
  return {
    font,
    metadata,
    bytes,
    family,
    bold,
    italic,
    weight,
    reusable: Boolean(metadata?.reusable && bytes?.byteLength),
    fontFaceLoaded
  };
}

function getPdfPreviewFontBytes(data) {
  if (data instanceof Uint8Array) return data;
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  if (ArrayBuffer.isView(data)) {
    return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  }
  return undefined;
}

function releasePdfSourceFontFaces(session) {
  if (!session) return;
  for (const face of session.sourceFontFaces ?? []) document.fonts.delete(face);
  session.sourceFontFaces?.clear();
}

function getPdfPreviewFontFamily(fontName, fallback) {
  if (/times|cambria|georgia|palatino|serif/i.test(fontName)) return '"Times New Roman", Times, serif';
  if (/courier|consolas|monospace/i.test(fontName)) return '"Courier New", Courier, monospace';
  if (/helvetica|arial|calibri|verdana|sans/i.test(fontName)) return 'Arial, Helvetica, sans-serif';
  return fallback || 'Arial, Helvetica, sans-serif';
}

function selectPdfPreviewText(item, { focusReplacement = true } = {}) {
  const session = pdfPreviewSession;
  if (!session) return;
  pdfPreviewEditPages.querySelectorAll(".pdf-edit-text-target.is-selected")
    .forEach((target) => target.classList.remove("is-selected"));
  session.selectedText = item;
  KaiFontManager.setSourceFont(
    pdfPreviewFontManager, item.sourceFontName, item.catalogFontFamily, item.fontWeight, item.fontStyle, {
      resourceId: item.fontResourceId,
      familyName: item.originalFontFamily,
      fullName: item.fullFontName,
      postScriptName: item.postScriptFontName,
      aliases: [item.sourceFontName, item.originalFontFamily, item.fullFontName, item.postScriptFontName]
        .filter(Boolean),
      cssFamily: item.fontFamily
    }
  );
  Array.from(pdfPreviewEditPages.querySelectorAll(".pdf-edit-text-target"))
    .find((target) => target.dataset.textId === item.id)?.classList.add("is-selected");
  const replacement = session.replacements.find((entry) => entry.id === item.id);
  pdfPreviewEditOriginal.value = item.originalText;
  pdfPreviewEditReplacement.value = replacement?.text ?? item.originalText;
  pdfPreviewEditReplacement.disabled = false;
  pdfPreviewOriginalFontFamily.textContent = item.originalFontFamily || item.fullFontName
    || item.postScriptFontName || item.sourceFontName || "Unavailable";
  pdfPreviewOriginalFontResource.textContent = item.fontResourceId || "Unavailable";
  pdfPreviewOriginalFontSize.textContent = `${(item.pdfFontSize / item.userUnit).toFixed(2)} pt`;
  pdfPreviewOriginalFontStyle.textContent = [
    item.fontWeight >= 700 ? "Bold" : item.fontWeight >= 600 ? "Semi Bold"
      : item.fontWeight >= 500 ? "Medium" : item.fontWeight >= 300 ? "Regular" : "Light",
    `${item.fontWeight} weight`,
    item.fontStyle === "italic" ? "Italic" : "Upright"
  ].join(", ");
  pdfPreviewOriginalFontColor.textContent = "Unavailable from PDF.js text extraction";
  pdfPreviewEditSize.value = String(replacement?.size
    ?? Math.max(4, Math.min(72, Math.round(item.pdfFontSize / item.userUnit))));
  if (replacement) {
    pdfPreviewEditColor.value = replacement.color;
    pdfPreviewEditAlign.value = replacement.align;
  }
  pdfPreviewEditPage.value = String(item.pageNumber);
  updatePdfPreviewEditControls();
  setPdfPreviewStatus("Edit the selected text below, then apply the visual replacement.");
  if (focusReplacement) {
    pdfPreviewEditReplacement.focus();
    pdfPreviewEditReplacement.select();
  }
}

async function applyPdfPreviewReplacement() {
  const session = pdfPreviewSession;
  const selected = session?.selectedText;
  if (!selected) return;
  const existing = session.replacements.findIndex((entry) => entry.id === selected.id);
  const previous = session.replacements[existing];
  const rawText = pdfPreviewEditReplacement.value;
  const text = rawText.trim();
  const trimmedWhitespace = text !== rawText;
  if (trimmedWhitespace) pdfPreviewEditReplacement.value = text;
  if (text === selected.originalText) {
    if (existing < 0) return;
    session.replacements.splice(existing, 1);
    const overlay = session.preview.overlay;
    overlay.querySelector(`[data-replacement-id="${selected.id}"]`)?.remove();
    overlay.querySelector(`[data-text-id="${selected.id}"]`)?.classList.remove("is-replaced");
    updatePdfPreviewEditControls();
    recordPdfPreviewHistory(session);
    setPdfPreviewStatus("Original text restored.");
    return;
  }
  const [transformA, transformB] = selected.textTransform ?? [];
  if (Number.isFinite(transformA) && Number.isFinite(transformB)
      && Math.abs(Math.atan2(transformB, transformA)) > 0.02) {
    setPdfPreviewStatus("This rotated text can be selected, but the current visual-overlay exporter cannot preserve its orientation. No edit was applied.", "warning");
    return;
  }
  const fontSettings = KaiFontManager.getSettings(pdfPreviewFontManager);
  const preserveFormatting = pdfPreviewPreserveFormatting.checked;
  const familyChanged = fontSettings.modified.includes("family");
  if (preserveFormatting && session.fontWarnings.has(selected.fontResourceId) && !familyChanged) {
    setPdfPreviewStatus(
      `The original PDF font "${selected.fullFontName || selected.postScriptFontName || selected.sourceFontName}" could not be loaded for an accurate replacement preview. Your text is preserved; select or upload an authorized font explicitly before applying it.`,
      "warning"
    );
    return;
  }
  const styleChanged = !preserveFormatting
    && fontSettings.modified.some((name) => ["weight", "bold", "italic"].includes(name));
  const sourceSize = pdfFontSize(selected);
  const requestedSize = Number(pdfPreviewEditSize.value);
  const sizeChanged = Number.isFinite(requestedSize) && Math.abs(requestedSize - sourceSize) > 0.01;
  if (!preserveFormatting && !familyChanged && !styleChanged) {
    setPdfPreviewStatus("Choose a font family in Font Manager, or enable Preserve Original Formatting.", "warning");
    return;
  }
  try {
    if (familyChanged || styleChanged) {
      await KaiFontManager.loadFontForText(fontSettings, text);
    }
  } catch (error) {
    setPdfPreviewStatus(`Selected font could not load for the replacement. ${error.message}`, "warning");
    return;
  }
  if (pdfPreviewSession !== session || session.selectedText !== selected || pdfPreviewEditReplacement.value !== text
      || session.replacements.find((entry) => entry.id === selected.id) !== previous) return;
  const formattingChanged = !preserveFormatting && fontSettings.modified.some((name) =>
    ["underline", "strike", "superscript", "subscript"].includes(name));
  let replacement = {
    ...selected,
    ...previous,
    text,
    size: preserveFormatting && !sizeChanged ? sourceSize
      : fontSettings.modified.includes("size") ? fontSettings.size : Number(pdfPreviewEditSize.value),
    color: preserveFormatting ? pdfPreviewEditColor.value
      : fontSettings.modified.includes("color") ? fontSettings.color : pdfPreviewEditColor.value,
    letterSpacing: preserveFormatting ? 0
      : fontSettings.modified.includes("letterSpacing") ? fontSettings.letterSpacing : previous?.letterSpacing ?? 0,
    align: pdfPreviewEditAlign.value,
    ...(familyChanged || styleChanged ? {
      fontSettings,
      fontName: fontSettings.family,
      fontFamily: JSON.stringify(fontSettings.family)
    } : {}),
    ...(styleChanged ? {
      fontWeight: fontSettings.weight,
      fontStyle: fontSettings.italic ? "italic" : "normal"
    } : {}),
    ...(formattingChanged ? {
      underline: fontSettings.underline,
      strike: fontSettings.strike,
      superscript: fontSettings.superscript,
      subscript: fontSettings.subscript
    } : {})
  };
  if (preserveFormatting) {
    if (!familyChanged) delete replacement.fontSettings;
    Object.assign(replacement, {
      fontName: familyChanged ? fontSettings.family : selected.fontName,
      fontFamily: familyChanged ? JSON.stringify(fontSettings.family) : selected.fontFamily,
      fontWeight: selected.fontWeight,
      fontStyle: selected.fontStyle,
      underline: false,
      strike: false,
      superscript: false,
      subscript: false,
      align: "left"
    });
  }
  const requestedReplacementSize = Math.min(replacement.size, pdfFontSize(replacement));
  const fittedReplacement = fitPdfPreviewReplacement(replacement);
  if (!fittedReplacement) {
    setPdfPreviewStatus(
      "This replacement cannot fit on the selected line at the minimum 4 pt font size. Shorten the text to apply it without changing the original page layout.",
      "warning"
    );
    return;
  }
  replacement = fittedReplacement;
  const automaticallyResized = replacement.size < requestedReplacementSize - 0.05;
  if (automaticallyResized) pdfPreviewEditSize.value = String(Number(replacement.size.toFixed(1)));
  if (existing < 0) session.replacements.push(replacement);
  else session.replacements[existing] = replacement;
  recordPdfPreviewHistory(session);
  if (session.preview?.pageNumber === selected.pageNumber) {
    const old = Array.from(session.preview.overlay.querySelectorAll(".pdf-edit-replacement"))
      .find((element) => element.dataset.replacementId === selected.id);
    old?.remove();
    renderPdfPreviewReplacement(session.preview, replacement);
    const target = Array.from(session.preview.overlay.querySelectorAll(".pdf-edit-text-target"))
      .find((element) => element.dataset.textId === selected.id);
    target?.classList.add("is-replaced", "is-selected");
  }
  updatePdfPreviewEditControls();
  setPdfPreviewStatus([
    "Preview updated.",
    automaticallyResized ? `Font size reduced to ${replacement.size.toFixed(1)} pt to fit the selected line.` : "",
    trimmedWhitespace ? "Leading and trailing whitespace was removed." : "",
    "Surrounding PDF text is not reflowed, so shorter replacements can leave a gap.",
    "This is a visual overlay: original text remains underneath, and the original text colour is unavailable here; set Replacement text color if needed."
  ].filter(Boolean).join(" "), "warning");
}

function clearPdfPreviewSelection() {
  if (!pdfPreviewSession) return;
  pdfPreviewSession.selectedText = undefined;
  KaiFontManager.setSourceFont(pdfPreviewFontManager, "");
  pdfPreviewEditOriginal.value = "";
  pdfPreviewEditReplacement.value = "";
  pdfPreviewEditReplacement.disabled = true;
  resetPdfPreviewFontProperties();
  pdfPreviewEditPages.querySelectorAll(".pdf-edit-text-target").forEach((target) => target.classList.remove("is-selected"));
  updatePdfPreviewEditControls();
  setPdfPreviewStatus("Text selection cleared.");
}

function resetPdfPreviewFontProperties() {
  pdfPreviewOriginalFontFamily.textContent = "Select text to inspect";
  pdfPreviewOriginalFontResource.textContent = "—";
  pdfPreviewOriginalFontSize.textContent = "—";
  pdfPreviewOriginalFontStyle.textContent = "—";
  pdfPreviewOriginalFontColor.textContent = "Unavailable";
}

function renderPdfPreviewReplacement(preview, replacement) {
  const patch = document.createElement("div");
  patch.className = "pdf-edit-replacement";
  patch.dataset.replacementId = replacement.id;
  patch.style.left = `${replacement.x / replacement.viewport.width * 100}%`;
  patch.style.top = `${replacement.y / replacement.viewport.height * 100}%`;
  patch.style.width = `${replacement.width / replacement.viewport.width * 100}%`;
  patch.style.height = `${replacement.height / replacement.viewport.height * 100}%`;
  patch.style.fontSize = `${replacement.size * replacement.userUnit / replacement.viewport.width * 100}cqw`;
  if (replacement.superscript || replacement.subscript) {
    patch.style.fontSize = `${replacement.size * 0.65 * replacement.userUnit / replacement.viewport.width * 100}cqw`;
  }
  patch.style.color = replacement.color;
  patch.style.textAlign = replacement.align;
  patch.style.fontFamily = replacement.fontFamily || "Arial, Helvetica, sans-serif";
  patch.style.fontWeight = replacement.fontWeight;
  patch.style.fontStyle = replacement.fontStyle;
  patch.style.letterSpacing = `${replacement.letterSpacing ?? 0}px`;
  patch.style.textDecoration = [
    replacement.underline && "underline",
    replacement.strike && "line-through"
  ].filter(Boolean).join(" ") || "none";
  patch.setAttribute("role", "button");
  patch.tabIndex = 0;
  patch.setAttribute("aria-label", `Select replacement text to edit: ${replacement.text}`);
  patch.title = "Select this replacement to edit it again";
  const selectSource = () => selectPdfPreviewText(preview.textItems.find((item) => item.id === replacement.id));
  patch.addEventListener("click", selectSource);
  patch.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    selectSource();
  });
  patch.textContent = replacement.text;
  preview.overlay.append(patch);
}

function fitPdfPreviewReplacement(replacement) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return undefined;
  const size = Math.min(replacement.size, pdfFontSize(replacement));
  if (!Number.isFinite(size) || size <= 0 || !Number.isFinite(replacement.userUnit) || replacement.userUnit <= 0) {
    return undefined;
  }
  const scriptScale = replacement.superscript || replacement.subscript ? 0.65 : 1;
  context.font = `${replacement.fontStyle} ${replacement.fontWeight} ${size * replacement.userUnit * scriptScale}px ${replacement.fontFamily}`;
  const glyphWidth = context.measureText(replacement.text).width;
  const spacingWidth = Math.max(0, [...replacement.text].length - 1) * (replacement.letterSpacing ?? 0);
  const padding = Math.min(1, replacement.height * 0.04);
  const availableWidth = Math.max(1, replacement.width - padding * 2) - spacingWidth;
  if (availableWidth <= 0 || !Number.isFinite(glyphWidth)) return undefined;
  if (glyphWidth <= availableWidth) return { ...replacement, size };

  const minimumSize = Math.min(4, size);
  const minimumGlyphWidth = glyphWidth * minimumSize / size;
  if (minimumGlyphWidth > availableWidth) return undefined;
  return { ...replacement, size: size * availableWidth / glyphWidth };
}

function renderPdfPreviewFormFields(session, preview, fields) {
  const { viewport, overlay } = preview;
  const passwordFlag = 1 << 13;
  const fileSelectFlag = 1 << 20;
  const textFields = fields.filter((field) => field.fieldType === "Tx" && field.fieldName
    && !field.readOnly && !field.hidden && !(field.fieldFlags & (passwordFlag | fileSelectFlag)));
  const inputsByName = new Map();
  for (const field of textFields) {
    const [x1, y1, x2, y2] = viewport.convertToViewportRectangle(field.rect);
    const width = Math.abs(x2 - x1);
    const height = Math.abs(y2 - y1);
    const input = document.createElement(field.multiLine ? "textarea" : "input");
    input.className = "pdf-edit-form-field";
    input.style.left = `${Math.min(x1, x2) / viewport.width * 100}%`;
    input.style.top = `${Math.min(y1, y2) / viewport.height * 100}%`;
    input.style.width = `${width / viewport.width * 100}%`;
    input.style.height = `${height / viewport.height * 100}%`;
    const size = field.defaultAppearanceData?.fontSize || Math.min(12, height * 0.75 / preview.userUnit);
    input.style.fontSize = `${size * preview.userUnit / viewport.width * 100}cqw`;
    input.style.textAlign = ["left", "center", "right"][field.textAlignment] || "left";
    input.setAttribute("aria-label", field.alternativeText || field.fieldName);
    if (field.maxLen > 0) input.maxLength = field.maxLen;
    input.value = session.formEdits.get(field.fieldName) ?? field.fieldValue;
    if (!inputsByName.has(field.fieldName)) inputsByName.set(field.fieldName, []);
    const matchingInputs = inputsByName.get(field.fieldName);
    matchingInputs.push(input);
    input.addEventListener("input", () => {
      if (input.value === field.fieldValue) session.formEdits.delete(field.fieldName);
      else session.formEdits.set(field.fieldName, input.value);
      for (const other of matchingInputs) {
        if (other !== input) other.value = input.value;
      }
      recordPdfPreviewHistory(session);
      updatePdfPreviewEditControls();
    });
    overlay.append(input);
  }
  return textFields.length;
}

async function addPdfPreviewAnnotation() {
  const session = pdfPreviewSession;
  const preview = session?.preview;
  if (!preview?.overlay || pdfPreviewEditAdd.disabled) return;
  const samePageCount = session.annotations.filter((item) => item.pageId === preview.pageId).length;
  const fontSettings = KaiFontManager.getSettings(pdfPreviewFontManager);
  try {
    await KaiFontManager.loadFontForText(fontSettings, pdfPreviewEditText.value.trim());
  } catch (error) {
    setPdfPreviewStatus(`Selected font could not load for the text box. ${error.message}`, "warning");
    return;
  }
  if (pdfPreviewSession !== session || session.preview !== preview) return;
  const changedFont = fontSettings.modified.some((name) =>
    ["family", "weight", "bold", "italic", "underline", "strike", "superscript", "subscript"].includes(name));
  const annotation = {
    pageNumber: preview.pageNumber,
    pageId: preview.pageId,
    viewport: preview.viewport,
    userUnit: preview.userUnit,
    text: pdfPreviewEditText.value.trim(),
    size: fontSettings.modified.includes("size") ? fontSettings.size : Number(pdfPreviewEditSize.value),
    align: pdfPreviewEditAlign.value,
    color: fontSettings.modified.includes("color") ? fontSettings.color : pdfPreviewEditColor.value,
    ...(changedFont ? {
      fontSettings,
      fontFamily: JSON.stringify(fontSettings.family),
      fontWeight: fontSettings.weight,
      fontStyle: fontSettings.italic ? "italic" : "normal"
    } : {}),
    underline: fontSettings.underline,
    strike: fontSettings.strike,
    superscript: fontSettings.superscript,
    subscript: fontSettings.subscript,
    letterSpacing: fontSettings.modified.includes("letterSpacing") ? fontSettings.letterSpacing : 0,
    lineSpacing: fontSettings.modified.includes("lineSpacing") ? fontSettings.lineSpacing : pdfPreviewLineHeight,
    x: 0.1,
    y: 0.1 + (samePageCount % 9) * 0.07
  };
  session.annotations.push(annotation);
  recordPdfPreviewHistory(session);
  const editor = renderPdfPreviewAnnotation(session, preview, annotation);
  pdfPreviewEditText.value = "";
  setPdfPreviewStatus("Text added. Edit it on the page or drag its Move button.");
  updatePdfPreviewEditControls();
  editor.focus();
}

function renderPdfPreviewAnnotation(session, preview, annotation) {
  const box = document.createElement("div");
  box.className = "pdf-edit-text-box";
  box.style.fontSize = `${annotation.size * annotation.userUnit / annotation.viewport.width * 100}cqw`;
  box.style.color = annotation.color;
  box.style.textAlign = annotation.align;
  box.style.fontFamily = annotation.fontFamily || "Arial, Helvetica, sans-serif";
  box.style.fontWeight = String(annotation.fontWeight ?? 400);
  box.style.fontStyle = annotation.fontStyle || "normal";
  box.style.letterSpacing = `${annotation.letterSpacing ?? 0}px`;
  box.style.lineHeight = String(annotation.lineSpacing ?? pdfPreviewLineHeight);
  box.style.textDecoration = [
    annotation.underline && "underline",
    annotation.strike && "line-through"
  ].filter(Boolean).join(" ") || "none";
  if (annotation.superscript || annotation.subscript) {
    box.style.fontSize = `${annotation.size * 0.65 * annotation.userUnit / annotation.viewport.width * 100}cqw`;
    box.style.transform = `translateY(${annotation.superscript ? "-0.2em" : "0.12em"})`;
  }
  const controls = document.createElement("div");
  controls.className = "pdf-edit-text-controls";
  const handle = document.createElement("button");
  handle.type = "button";
  handle.textContent = "Move";
  handle.className = "pdf-edit-text-handle";
  handle.setAttribute("aria-label", "Move text with the arrow keys or drag to move");
  const remove = document.createElement("button");
  remove.type = "button";
  remove.textContent = "Remove";
  const editor = document.createElement("div");
  editor.className = "pdf-edit-text-content";
  editor.contentEditable = "plaintext-only";
  editor.setAttribute("role", "textbox");
  editor.setAttribute("aria-multiline", "true");
  editor.setAttribute("aria-label", `Added text on page ${preview.pageNumber}`);
  editor.textContent = annotation.text;
  editor.addEventListener("input", () => {
    const text = editor.innerText;
    if (text.length > pdfPreviewEditText.maxLength) {
      editor.textContent = text.slice(0, pdfPreviewEditText.maxLength);
      document.getSelection()?.collapse(editor, editor.childNodes.length);
    }
    annotation.text = editor.innerText;
    movePdfPreviewAnnotation(box, annotation, annotation.x, annotation.y);
    recordPdfPreviewHistory(session);
    updatePdfPreviewEditControls();
  });
  remove.addEventListener("click", () => {
    session.annotations = session.annotations.filter((item) => item !== annotation);
    box.remove();
    recordPdfPreviewHistory(session);
    pdfPreviewEditText.focus();
    updatePdfPreviewEditControls();
    setPdfPreviewStatus("Text removed from the preview.");
  });
  handle.addEventListener("pointerdown", (event) => startPdfAnnotationDrag(event, annotation, box, preview.overlay));
  handle.addEventListener("keydown", (event) => {
    const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    const step = event.shiftKey ? 0.03 : 0.005;
    movePdfPreviewAnnotation(box, annotation, annotation.x + direction[0] * step, annotation.y + direction[1] * step);
    recordPdfPreviewHistory(session);
  });
  controls.append(handle, remove);
  box.append(editor, controls);
  preview.overlay.append(box);
  movePdfPreviewAnnotation(box, annotation, annotation.x, annotation.y);
  return editor;
}

function movePdfPreviewAnnotation(box, annotation, x, y) {
  annotation.x = Math.min(0.9, Math.max(0, x));
  box.style.left = `${annotation.x * 100}%`;
  box.style.width = `${Math.min(0.8, 1 - annotation.x) * 100}%`;
  const pageHeight = box.parentElement.getBoundingClientRect().height;
  if (pageHeight > 0) {
    const contentHeight = box.getBoundingClientRect().height;
    annotation.y = Math.max(0, Math.min(y, 1 - contentHeight / pageHeight));
  }
  box.style.top = `${annotation.y * 100}%`;
}

function startPdfAnnotationDrag(event, annotation, box, overlay) {
  if (event.button !== 0 || !event.isPrimary) return;
  const handle = event.currentTarget;
  const { pointerId, clientX, clientY } = event;
  const { width, height } = overlay.getBoundingClientRect();
  const { x, y } = annotation;
  handle.setPointerCapture(pointerId);
  const move = (moveEvent) => {
    if (moveEvent.pointerId === pointerId) {
      movePdfPreviewAnnotation(box, annotation, x + (moveEvent.clientX - clientX) / width,
        y + (moveEvent.clientY - clientY) / height);
    }
  };
  let moved = false;
  let finished = false;
  const trackMove = (moveEvent) => {
    if (moveEvent.pointerId === pointerId) moved = true;
    move(moveEvent);
  };
  const finish = () => {
    if (finished) return;
    finished = true;
    handle.removeEventListener("pointermove", trackMove);
    if (moved) recordPdfPreviewHistory(pdfPreviewSession);
  };
  handle.addEventListener("pointermove", trackMove);
  handle.addEventListener("pointerup", finish, { once: true });
  handle.addEventListener("lostpointercapture", finish, { once: true });
}

function updatePdfPreviewEditControls() {
  const session = pdfPreviewSession;
  updatePdfPageManagerControls(session);
  pdfPreviewEditAdd.disabled = !session?.preview?.overlay || !pdfPreviewEditText.value.trim();
  pdfPreviewEditReplace.disabled = !session?.selectedText
    || (pdfPreviewEditReplacement.value === session.selectedText.originalText
      && !session.replacements.some((entry) => entry.id === session.selectedText.id));
  pdfPreviewEditClear.disabled = !session?.selectedText;
  pdfPreviewEditExport.disabled = !session?.source || session.exporting
    || !(session.formEdits.size || session.annotations.some(({ text }) => text.trim())
      || session.replacements.some(({ text, originalText }) => text !== originalText)
      || isPdfPageOrderChanged(session));
  pdfPreviewEditUndo.disabled = !session || session.historyIndex <= 0;
  pdfPreviewEditRedo.disabled = !session || session.historyIndex >= session.history.length - 1;
  pdfEditorDirectModeButton.disabled = !session?.source;
  pdfEditorReflowModeButton.disabled = !session?.source;
  pdfReflowExport.disabled = !session?.source || session.reflowExporting || !pdfReflowDocumentText.value.trim();
}

function refreshPdfPageControls(session, selectedPageNumber) {
  pdfPreviewEditPage.replaceChildren();
  for (const [index, page] of session.pageOrder.entries()) {
    const pageNumber = index + 1;
    pdfPreviewEditPage.add(new Option(
      page.sourcePageNumber ? `Page ${pageNumber}` : `Page ${pageNumber} (blank)`,
      String(pageNumber)
    ));
  }
  pdfPreviewEditPage.value = String(selectedPageNumber);
  pdfPreviewEditPage.disabled = false;
  pdfPageManagerStatus.textContent =
    `${session.pageOrder.length} page${session.pageOrder.length === 1 ? "" : "s"} · insert blank pages, move pages or delete them.`;
}

function updatePdfPageManagerControls(session) {
  const selectedPageNumber = Number(pdfPreviewEditPage.value);
  const pageIndex = selectedPageNumber - 1;
  const pageCount = session?.pageOrder?.length ?? 0;
  const busy = !session?.source || Boolean(session.exporting);
  pdfPageInsertBlank.disabled = busy || !session.preview?.viewport;
  pdfPageMoveUp.disabled = busy || pageIndex <= 0 || pageIndex >= pageCount;
  pdfPageMoveDown.disabled = busy || pageIndex < 0 || pageIndex >= pageCount - 1;
  pdfPageDelete.disabled = busy || pageCount <= 1 || pageIndex < 0 || pageIndex >= pageCount;
  if (!session) pdfPageManagerStatus.textContent = "Open a PDF to manage its pages.";
}

function isPdfPageOrderChanged(session) {
  return Boolean(session?.pageOrder && (
    session.pageOrder.length !== session.originalPageOrder?.length
    || session.pageOrder.some((page, index) => page.id !== session.originalPageOrder[index])
  ));
}

async function insertBlankPdfPage() {
  const session = pdfPreviewSession;
  const preview = session?.preview;
  const currentIndex = Number(pdfPreviewEditPage.value) - 1;
  if (!preview?.viewport || currentIndex < 0) return;
  const width = preview.viewport.width / preview.userUnit;
  const height = preview.viewport.height / preview.userUnit;
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    setPdfPreviewStatus("Could not determine the selected page dimensions. No page was inserted.", "warning");
    return;
  }
  session.nextBlankPageId = (session.nextBlankPageId ?? 0) + 1;
  const page = {
    id: `blank-page-${session.nextBlankPageId}`,
    width,
    height
  };
  const nextIndex = currentIndex + 1;
  session.pageOrder.splice(nextIndex, 0, page);
  clearPdfPreviewSelection();
  refreshPdfPageControls(session, nextIndex + 1);
  recordPdfPreviewHistory(session);
  await renderPdfEditPage(session, nextIndex + 1);
  void renderPdfPageOrderThumbnails(session);
  setPdfPreviewStatus(`Inserted a blank page after page ${currentIndex + 1}.`);
}

async function movePdfPage(direction) {
  const session = pdfPreviewSession;
  const currentIndex = Number(pdfPreviewEditPage.value) - 1;
  const nextIndex = currentIndex + direction;
  if (!session?.pageOrder || currentIndex < 0 || nextIndex < 0 || nextIndex >= session.pageOrder.length) return;
  [session.pageOrder[currentIndex], session.pageOrder[nextIndex]] =
    [session.pageOrder[nextIndex], session.pageOrder[currentIndex]];
  clearPdfPreviewSelection();
  refreshPdfPageControls(session, nextIndex + 1);
  recordPdfPreviewHistory(session);
  await renderPdfEditPage(session, nextIndex + 1);
  void renderPdfPageOrderThumbnails(session);
  setPdfPreviewStatus(`Moved page ${currentIndex + 1} ${direction < 0 ? "earlier" : "later"}.`);
}

async function deletePdfPage() {
  const session = pdfPreviewSession;
  const currentIndex = Number(pdfPreviewEditPage.value) - 1;
  if (!session?.pageOrder || session.pageOrder.length <= 1 || currentIndex < 0) {
    setPdfPreviewStatus("A PDF must retain at least one page.", "warning");
    return;
  }
  session.pageOrder.splice(currentIndex, 1);
  const nextIndex = Math.min(currentIndex, session.pageOrder.length - 1);
  clearPdfPreviewSelection();
  refreshPdfPageControls(session, nextIndex + 1);
  recordPdfPreviewHistory(session);
  await renderPdfEditPage(session, nextIndex + 1);
  void renderPdfPageOrderThumbnails(session);
  setPdfPreviewStatus(`Deleted page ${currentIndex + 1}.`);
}

async function renderPdfPageOrderThumbnails(session) {
  const revision = (session.thumbnailRevision ?? 0) + 1;
  session.thumbnailRevision = revision;
  const isCurrent = () => pdfPreviewSession === session && session.thumbnailRevision === revision;
  const nav = document.querySelector("#structured-pdf-thumbnails");
  const count = document.querySelector("#structured-pdf-page-count");
  nav.replaceChildren();
  count.textContent = `${session.pageOrder.length} page${session.pageOrder.length === 1 ? "" : "s"}`;
  for (const [index, pageSpec] of session.pageOrder.entries()) {
    if (!isCurrent()) return;
    const pageNumber = index + 1;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "structured-pdf-thumbnail";
    button.setAttribute("aria-label", `Go to page ${pageNumber}`);
    const canvas = document.createElement("canvas");
    button.append(canvas, document.createTextNode(
      pageSpec.sourcePageNumber ? `Page ${pageNumber}` : `Page ${pageNumber} · Blank`
    ));
    button.addEventListener("click", () => {
      pdfPreviewEditPage.value = String(pageNumber);
      clearPdfPreviewSelection();
      void renderPdfEditPage(session, pageNumber);
    });
    nav.append(button);
    try {
      if (pageSpec.sourcePageNumber) {
        const page = await session.source.getPage(pageSpec.sourcePageNumber);
        try {
          if (!isCurrent()) return;
          const base = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({ scale: Math.min(0.24, 120 / base.width) });
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const context = canvas.getContext("2d", { alpha: false });
          if (!context) throw new Error("Canvas is unavailable for the PDF page thumbnail.");
          await page.render({ canvasContext: context, viewport }).promise;
          if (!isCurrent()) return;
        } finally {
          page.cleanup();
        }
      } else {
        canvas.width = 90;
        canvas.height = Math.max(1, Math.round(90 * pageSpec.height / pageSpec.width));
        const context = canvas.getContext("2d", { alpha: false });
        if (!context) throw new Error("Canvas is unavailable for the blank page thumbnail.");
        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
    } catch (error) {
      if (pdfPreviewSession === session) {
        setPdfPreviewStatus(`Could not render the page thumbnail. ${pdfToolErrorMessage(error)}`, "warning");
      }
      return;
    }
  }
}

function recordPdfPreviewHistory(session, baseline = false) {
  if (!session) return;
  if (!baseline && session.historyIndex >= 0 && structuredDocument) {
    structuredDocument.revision += 1;
    clearStructuredPdfDownloads();
  }
  clearPdfPreviewDownload(session);
  const snapshot = {
    annotations: session.annotations.map((annotation) => ({ ...annotation })),
    replacements: session.replacements.map((replacement) => ({ ...replacement })),
    formEdits: new Map(session.formEdits),
    pageOrder: session.pageOrder.map((page) => ({ ...page })),
    currentPageId: session.pageOrder[Number(pdfPreviewEditPage.value) - 1]?.id
  };
  if (baseline || session.historyIndex < 0) {
    session.history = [snapshot];
    session.historyIndex = 0;
  } else {
    session.history.splice(session.historyIndex + 1);
    session.history.push(snapshot);
    if (session.history.length > 100) session.history.shift();
    session.historyIndex = session.history.length - 1;
  }
  updatePdfPreviewEditControls();
}

function clearPdfPreviewDownload(session) {
  if (session?.exportUrl) {
    URL.revokeObjectURL(session.exportUrl);
    delete session.exportUrl;
  }
  pdfPreviewEditDownloadLink.hidden = true;
  pdfPreviewEditDownloadLink.removeAttribute("href");
  pdfPreviewEditDownloadLink.removeAttribute("download");
}

function clearPdfReflowArtifact(session) {
  if (session?.reflowExportUrl) {
    URL.revokeObjectURL(session.reflowExportUrl);
    delete session.reflowExportUrl;
  }
  if (session?.reflowPreviewRenderTask) {
    session.reflowPreviewRenderTask.cancel();
    delete session.reflowPreviewRenderTask;
  }
  if (session?.reflowPreviewDocument) {
    session.reflowPreviewDocument.destroy().catch(() => {});
    delete session.reflowPreviewDocument;
  }
  pdfReflowDownload.hidden = true;
  pdfReflowDownload.removeAttribute("href");
  pdfReflowDownload.removeAttribute("download");
  pdfReflowPreview.replaceChildren();
}

async function exportPdfReflowCopy() {
  const session = pdfPreviewSession;
  const text = pdfReflowDocumentText.value;
  if (!session?.source || !text.trim() || session.reflowExporting) return;
  const revision = session.reflowRevision ?? 0;
  clearPdfReflowArtifact(session);
  session.reflowExporting = true;
  updatePdfPreviewEditControls();
  setPdfReflowStatus("Building a reflowed PDF from the current text…");
  try {
    const { PDFDocument, rgb } = await loadPdfLib();
    const sourcePage = await session.source.getPage(1);
    const [xMin, yMin, xMax, yMax] = sourcePage.view;
    sourcePage.cleanup();
    const sourceWidth = Math.max(300, xMax - xMin);
    const sourceHeight = Math.max(300, yMax - yMin);
    const paperDimensions = {
      a3: [841.89, 1190.55],
      a4: [595.28, 841.89],
      a5: [419.53, 595.28],
      letter: [612, 792],
      legal: [612, 1008]
    };
    const selectedDimensions = paperDimensions[pdfReflowPaperSize.value]
      ?? [sourceWidth, sourceHeight];
    const landscape = pdfReflowOrientation.value === "landscape"
      || (pdfReflowOrientation.value === "original" && selectedDimensions[0] > selectedDimensions[1]);
    const pageWidth = landscape ? Math.max(...selectedDimensions) : Math.min(...selectedDimensions);
    const pageHeight = landscape ? Math.min(...selectedDimensions) : Math.max(...selectedDimensions);
    const margin = Math.min(54, pageWidth * 0.1, pageHeight * 0.1);
    const fontSize = Math.max(9, Math.min(12, pageWidth * 0.022));
    const lineHeight = fontSize * 1.45;
    const maxWidth = pageWidth - margin * 2;
    const output = await PDFDocument.create();
    const fontResponse = await fetch("/pdf-runtime/standard_fonts/LiberationSans-Regular.ttf");
    if (!fontResponse.ok) throw new Error("The local PDF font could not be loaded.");
    const fontBytes = new Uint8Array(await fontResponse.arrayBuffer());
    const font = await KaiFontManager.preparePdfFontFromBytes(output, fontBytes, text);
    const availableGlyphs = new Set(font.getCharacterSet());
    const missingGlyph = [...text].find((character) =>
      !/[\s\f]/u.test(character) && !availableGlyphs.has(character.codePointAt(0)));
    if (missingGlyph) {
      throw new Error(`The bundled font does not support “${missingGlyph}”. Choose a compatible font or remove that character before exporting.`);
    }

    let page;
    let cursorY = 0;
    let pageHasText = false;
    const addPage = () => {
      page = output.addPage([pageWidth, pageHeight]);
      cursorY = pageHeight - margin;
      pageHasText = false;
    };
    const ensureSpace = () => {
      if (!page || cursorY < margin) addPage();
    };
    const drawLine = (line) => {
      const wrapped = wrapPdfReflowLine(line, font, fontSize, maxWidth);
      if (!wrapped.length) {
        ensureSpace();
        cursorY -= lineHeight;
        return;
      }
      for (const wrappedLine of wrapped) {
        ensureSpace();
        page.drawText(wrappedLine, {
          x: margin,
          y: cursorY - fontSize,
          size: fontSize,
          font,
          color: rgb(0.12, 0.12, 0.16)
        });
        cursorY -= lineHeight;
        pageHasText = true;
      }
    };

    for (const [pageIndex, pageText] of text.replace(/\r\n?/g, "\n").split("\f").entries()) {
      if (pageIndex > 0 && pageHasText) addPage();
      for (const line of pageText.split("\n")) drawLine(line);
    }
    if (!page) addPage();
    const bytes = await output.save();
    if (!bytes.byteLength) throw new Error("PDF generation returned an empty file.");
    const validated = await PDFDocument.load(bytes);
    if (validated.getPageCount() < 1) throw new Error("The generated PDF contains no pages.");
    if (pdfPreviewSession !== session || session.reflowRevision !== revision) {
      throw new Error("The document changed during export. Create the preview again to use the latest text.");
    }

    const blob = new Blob([bytes], { type: "application/pdf" });
    const filename = `${safePdfOutputName(pdfPreviewEditName.value, "reflowed-document")}-reflowed.pdf`;
    session.reflowExportUrl = URL.createObjectURL(blob);
    session.reflowPreviewDocument = await renderPdfReflowPreview(bytes, session);
    if (pdfPreviewSession !== session || session.reflowRevision !== revision) {
      clearPdfReflowArtifact(session);
      throw new Error("The document changed during preview. Create the preview again to use the latest text.");
    }
    pdfReflowDownload.href = session.reflowExportUrl;
    pdfReflowDownload.download = filename;
    pdfReflowDownload.hidden = false;
    setPdfReflowStatus(
      `Preview ready: ${validated.getPageCount()} page${validated.getPageCount() === 1 ? "" : "s"}, ${formatPdfToolBytes(blob.size)}. This is a text-focused reconstruction; original graphics and layout are not included.`,
      "success"
    );
    downloadPdfToolBlob(blob, filename, pdfPreviewEditStatus);
  } catch (error) {
    if (pdfPreviewSession === session) {
      clearPdfReflowArtifact(session);
      setPdfReflowStatus(`Could not create the reflowed PDF. ${pdfToolErrorMessage(error)}`, "warning");
    }
  } finally {
    session.reflowExporting = false;
    if (pdfPreviewSession === session) updatePdfPreviewEditControls();
  }
}

function wrapPdfReflowLine(line, font, fontSize, maxWidth) {
  const words = line.trim().split(/\s+/u).filter(Boolean);
  if (!words.length) return [];
  const wrapped = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) wrapped.push(current);
    current = "";
    for (const character of [...word]) {
      const next = current + character;
      if (current && font.widthOfTextAtSize(next, fontSize) > maxWidth) {
        wrapped.push(current);
        current = character;
      } else {
        current = next;
      }
    }
  }
  if (current) wrapped.push(current);
  return wrapped;
}

async function renderPdfReflowPreview(bytes, session) {
  const pdfjs = await loadPdfJsForTools();
  const loadingTask = pdfjs.getDocument({
    ...window.KaiPdfRuntime.documentOptions,
    data: new Uint8Array(bytes)
  });
  const pdfDocument = await loadingTask.promise;
  if (pdfPreviewSession !== session) {
    await loadingTask.destroy();
    return undefined;
  }
  session.reflowPreviewDocument = pdfDocument;
  const controls = document.createElement("label");
  controls.className = "pdf-reflow-page-control";
  controls.append("Preview page ");
  const pageSelect = document.createElement("select");
  pageSelect.setAttribute("aria-label", "Reflow PDF preview page");
  for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
    pageSelect.add(new Option(`${pageNumber} of ${pdfDocument.numPages}`, String(pageNumber)));
  }
  controls.append(pageSelect);
  const canvas = document.createElement("canvas");
  canvas.className = "pdf-reflow-page-canvas";
  canvas.setAttribute("aria-label", "Generated PDF page");
  pdfReflowPreview.replaceChildren(controls, canvas);
  const renderPage = async (pageNumber) => {
    session.reflowPreviewRenderTask?.cancel();
    const page = await pdfDocument.getPage(pageNumber);
    const baseViewport = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: Math.min(1.4, 900 / baseViewport.width) });
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("Canvas is unavailable for the PDF preview.");
    session.reflowPreviewRenderTask = page.render({ canvasContext: context, viewport });
    await session.reflowPreviewRenderTask.promise;
    session.reflowPreviewRenderTask = undefined;
    page.cleanup();
  };
  pageSelect.addEventListener("change", () => {
    renderPage(Number(pageSelect.value)).catch((error) => {
      if (error?.name !== "RenderingCancelledException") {
        setPdfReflowStatus(`Could not render preview page ${pageSelect.value}. ${pdfToolErrorMessage(error)}`, "warning");
      }
    });
  });
  await renderPage(1);
  return pdfDocument;
}

async function restorePdfPreviewHistory(direction) {
  const session = pdfPreviewSession;
  const nextIndex = (session?.historyIndex ?? -1) + direction;
  if (!session || nextIndex < 0 || nextIndex >= session.history.length) return;
  const selectedId = session.selectedText?.id;
  const visiblePageId = session.preview?.pageId;
  const previousOrder = session.pageOrder.map((page) => page.id);
  const snapshot = session.history[nextIndex];
  session.historyIndex = nextIndex;
  if (structuredDocument) {
    structuredDocument.revision += 1;
    clearStructuredPdfDownloads();
  }
  session.annotations = snapshot.annotations.map((annotation) => ({ ...annotation }));
  session.replacements = snapshot.replacements.map((replacement) => ({ ...replacement }));
  session.formEdits = new Map(snapshot.formEdits);
  session.pageOrder = snapshot.pageOrder.map((page) => ({ ...page }));
  const pageOrderChanged = previousOrder.length !== session.pageOrder.length
    || previousOrder.some((id, index) => id !== session.pageOrder[index]?.id);
  const targetPageId = pageOrderChanged ? snapshot.currentPageId : visiblePageId;
  let restoredPageIndex = session.pageOrder.findIndex((page) => page.id === targetPageId);
  if (restoredPageIndex < 0) restoredPageIndex = session.pageOrder.findIndex((page) => page.id === snapshot.currentPageId);
  const restoredPageNumber = restoredPageIndex < 0 ? 1 : restoredPageIndex + 1;
  refreshPdfPageControls(session, restoredPageNumber);
  if (session.pageOrder.length) {
    await renderPdfEditPage(session, restoredPageNumber);
    const selected = session.preview?.textItems?.find((item) => item.id === selectedId);
    if (selected) selectPdfPreviewText({ ...selected });
    void renderPdfPageOrderThumbnails(session);
  }
  updatePdfPreviewEditControls();
  setPdfPreviewStatus(direction < 0 ? "Undid the last PDF edit." : "Redid the PDF edit.");
}

function applyPdfPageOrder(output, session) {
  if (!isPdfPageOrderChanged(session)) return;
  const originalPages = output.getPages();
  const pagesById = new Map(session.originalPageOrder.map((id, index) => [id, originalPages[index]]));
  for (let index = output.getPageCount() - 1; index >= 0; index -= 1) output.removePage(index);
  for (const pageSpec of session.pageOrder) {
    if (pageSpec.sourcePageNumber) {
      const sourcePage = pagesById.get(pageSpec.id);
      if (!sourcePage) throw new Error("The requested source page is unavailable. No PDF was exported.");
      output.insertPage(output.getPageCount(), sourcePage);
    } else {
      if (!Number.isFinite(pageSpec.width) || !Number.isFinite(pageSpec.height)
          || pageSpec.width <= 0 || pageSpec.height <= 0) {
        throw new Error("The inserted page has invalid dimensions. No PDF was exported.");
      }
      output.insertPage(output.getPageCount(), [pageSpec.width, pageSpec.height]);
    }
  }
}

async function exportEditedPdfPreview() {
  const session = pdfPreviewSession;
  if (pdfPreviewEditExport.disabled || !session) return;
  const revision = structuredDocument?.revision ?? 0;
  let replacingArtifact = false;
  const annotations = session.annotations.filter(({ text }) => text.trim()).map((annotation) => ({ ...annotation }));
  const replacements = session.replacements.filter(({ text, originalText }) => text !== originalText)
    .map((replacement) => ({ ...replacement }));
  const formEdits = new Map(session.formEdits);
  const filename = `${safePdfOutputName(pdfPreviewEditName.value, "edited-document")}.pdf`;
  session.exporting = true;
  updatePdfPreviewEditControls();
  setPdfPreviewStatus("Saving preview edits…");
  try {
    const { PDFDocument, StandardFonts, degrees, rgb } = await loadPdfLib();
    const output = await PDFDocument.load(await session.file.arrayBuffer());
    applyPdfPageOrder(output, session);
    if (formEdits.size) {
      const form = output.getForm();
      for (const [name, value] of formEdits) form.getTextField(name).setText(value);
      form.updateFieldAppearances();
    }
    if (annotations.length || replacements.length) {
      const pages = output.getPages();
      for (const replacement of replacements) {
        const pageIndex = session.pageOrder.findIndex((page) => page.id === replacement.pageId);
        if (pageIndex < 0) continue;
        const pageNumber = pageIndex + 1;
        let font;
        if (replacement.fontSettings) {
          font = await KaiFontManager.preparePdfFont(output, replacement.fontSettings, replacement.text);
        } else if (replacement.sourceFontBytes) {
          font = await KaiFontManager.preparePdfFontFromBytes(output, replacement.sourceFontBytes, replacement.text);
        } else {
          const exactStandardFont = getPdfOriginalStandardFont(StandardFonts, replacement);
          if (!exactStandardFont) {
            throw new Error(`The original font "${replacement.postScriptFontName || replacement.sourceFontName}" is not available for embedding. Choose an authorized matching font in Font Manager and apply the edit again.`);
          }
          font = await output.embedFont(exactStandardFont);
        }
        if (!pdfFontCoversText(font, replacement.text)) {
          throw new Error(`The original embedded font does not contain every replacement character on page ${pageNumber}. Choose a matching full font or an alternative in Font Manager, then apply the edit again.`);
        }
        drawPdfPreviewReplacement(replacement, pages[pageIndex], font, rgb);
      }
      for (const annotation of annotations) {
        const pageIndex = session.pageOrder.findIndex((page) => page.id === annotation.pageId);
        if (pageIndex < 0) continue;
        const font = annotation.fontSettings
          ? await KaiFontManager.preparePdfFont(output, annotation.fontSettings, annotation.text)
          : await output.embedFont(StandardFonts.Helvetica);
        const page = pages[pageIndex];
        drawPdfPreviewAnnotation({ ...annotation, pageNumber: pageIndex + 1 }, page, font, degrees, rgb);
      }
    }
    const blob = new Blob([await output.save({ updateFieldAppearances: false })], { type: "application/pdf" });
    if (pdfPreviewSession !== session) return;
    if (revision !== (structuredDocument?.revision ?? 0)) {
      throw new Error("The document changed during export. Export again to include the latest edits.");
    }
    if (!window.KaiDocumentDownloadService || !structuredDocument) {
      throw new Error("The validated document download service is unavailable.");
    }
    clearStructuredPdfDownloads();
    replacingArtifact = true;
    structuredPdfArtifact = await window.KaiDocumentDownloadService.prepare(blob, "pdf", revision);
    structuredPdfPreviewBlob = blob;
    structuredPdfPreviewUrl = URL.createObjectURL(blob);
    const structuredPdfLink = document.querySelector("#structured-pdf-pdf-link");
    structuredPdfLink.href = structuredPdfPreviewUrl;
    structuredPdfLink.download = filename;
    structuredPdfLink.hidden = false;
    for (const selector of [
      "#structured-pdf-download-pdf-top", "#structured-pdf-download-pdf", "#structured-pdf-download-pdf-bottom"
    ]) document.querySelector(selector).disabled = false;
    structuredPdfFileInfo.textContent =
      `Edited source PDF · ${output.getPageCount()} pages · ${formatPdfToolBytes(blob.size)} · revision ${revision}.`;
    clearPdfPreviewDownload(session);
    pdfPreviewEditDownloadLink.href = structuredPdfPreviewUrl;
    pdfPreviewEditDownloadLink.download = filename;
    pdfPreviewEditDownloadLink.hidden = false;
    await selectStructuredPdfMode("preview");
    window.KaiDocumentDownloadService.download(structuredPdfArtifact, filename);
    setPdfPreviewStatus(
      "Edited source PDF is ready in the final preview and downloaded. Original page resources are retained; replaced source text remains underneath the visual overlay, which may affect graphics in the selected text area.",
      "warning"
    );
  } catch (error) {
    if (pdfPreviewSession === session) {
      if (replacingArtifact) clearStructuredPdfDownloads();
      setPdfPreviewStatus(`Could not export the edited PDF. ${pdfToolErrorMessage(error)}`, "warning");
    }
  } finally {
    session.exporting = false;
    if (pdfPreviewSession === session) updatePdfPreviewEditControls();
  }
}

function pdfFontCoversText(font, text) {
  const characters = new Set(font.getCharacterSet());
  return Array.from(text).every((letter) => characters.has(letter.codePointAt(0)));
}

function getPdfOriginalStandardFont(standardFonts, replacement) {
  const postScriptName = String(replacement.postScriptFontName ?? "")
    .replace(/^[A-Z]{6}\+/, "");
  const standardFontNames = {
    Courier: "Courier",
    "Courier-Bold": "CourierBold",
    "Courier-Oblique": "CourierOblique",
    "Courier-BoldOblique": "CourierBoldOblique",
    Helvetica: "Helvetica",
    "Helvetica-Bold": "HelveticaBold",
    "Helvetica-Oblique": "HelveticaOblique",
    "Helvetica-BoldOblique": "HelveticaBoldOblique",
    "Times-Roman": "TimesRoman",
    "Times-Bold": "TimesRomanBold",
    "Times-Italic": "TimesRomanItalic",
    "Times-BoldItalic": "TimesRomanBoldItalic",
    Symbol: "Symbol",
    ZapfDingbats: "ZapfDingbats"
  };
  const key = standardFontNames[postScriptName];
  return key ? standardFonts[key] : undefined;
}

function drawPdfPreviewReplacement(replacement, page, font, rgb) {
  const { text, size, color, align, userUnit, pdfX, pdfY, pdfWidth, ascent, descent } = replacement;
  const characterSpacing = (replacement.letterSpacing ?? 0) * 0.75;
  const x = pdfX;
  const y = pdfY - descent * pdfFontSize(replacement);
  const width = pdfWidth;
  const height = (ascent + descent) * pdfFontSize(replacement);
  if (width <= 0 || height <= 0) throw new Error("Could not locate the selected text on the PDF page.");
  const padding = Math.min(1, height * 0.04);
  page.drawRectangle({
    x: x - padding,
    y: y - padding,
    width: width + padding * 2,
    height: height + padding * 2,
    color: rgb(1, 1, 1)
  });
  if (!text) return;
  const fontSize = Math.min(size, pdfFontSize(replacement));
  const scriptScale = replacement.superscript || replacement.subscript ? 0.65 : 1;
  let renderedSize = fontSize * scriptScale;
  const maxWidth = Math.max(1, width - padding * 2);
  const spacingWidth = Math.max(0, [...text].length - 1) * characterSpacing;
  let glyphWidth = font.widthOfTextAtSize(text, renderedSize);
  const availableGlyphWidth = maxWidth - spacingWidth;
  const fittedSize = glyphWidth > 0 ? renderedSize * availableGlyphWidth / glyphWidth : renderedSize;
  if (fittedSize < Math.min(4, renderedSize) - 0.01) {
    throw new Error("Replacement text cannot fit on the selected line at the minimum 4 pt font size. Shorten the text to export without changing the original page layout.");
  }
  if (fittedSize < renderedSize) {
    renderedSize = fittedSize;
    glyphWidth = font.widthOfTextAtSize(text, renderedSize);
  }
  const channels = color.slice(1).match(/../g).map((hex) => Number.parseInt(hex, 16) / 255);
  const textWidth = glyphWidth + spacingWidth;
  const offset = align === "center" ? (width - textWidth) / 2 : align === "right" ? width - textWidth : 0;
  const baseline = pdfY + (replacement.superscript ? renderedSize * 0.38 : replacement.subscript ? -renderedSize * 0.2 : 0);
  page.drawText(text, {
    x: x + Math.max(0, offset),
    y: baseline,
    size: renderedSize,
    font,
    characterSpacing,
    color: rgb(...channels)
  });
  if (replacement.underline || replacement.strike) {
    page.drawRectangle({
      x: x + Math.max(0, offset),
      y: baseline + (replacement.underline ? -renderedSize * 0.1 : renderedSize * 0.3),
      width: textWidth,
      height: Math.max(0.35, renderedSize / 20),
      color: rgb(...channels)
    });
  }
}

function pdfFontSize(replacement) {
  return replacement.pdfFontSize / replacement.userUnit;
}

function drawPdfPreviewAnnotation(annotation, page, font, degrees, rgb) {
  const { viewport, userUnit, text, size, align } = annotation;
  const width = Math.min(0.8, 1 - annotation.x) * viewport.width / userUnit;
  const left = annotation.x * viewport.width;
  const scriptScale = annotation.superscript || annotation.subscript ? 0.65 : 1;
  const renderedSize = size * scriptScale;
  const characterSpacing = (annotation.letterSpacing ?? 0) * 0.75;
  const lines = wrapPdfAnnotation(text, font, renderedSize, width, characterSpacing);
  const lineHeight = size * (annotation.lineSpacing ?? pdfPreviewLineHeight);
  const contentHeight = lines.length * lineHeight * userUnit;
  if (contentHeight > viewport.height) {
    throw new Error(`Text on page ${annotation.pageNumber} is too tall for the page. Move the text box to the left to make it wider, or shorten its text.`);
  }
  const top = Math.min(annotation.y * viewport.height, viewport.height - contentHeight);
  const ascent = font.heightAtSize(renderedSize, { descender: false });
  const fontHeight = font.heightAtSize(renderedSize);
  const firstBaseline = ascent + (lineHeight - fontHeight) / 2;
  const channels = annotation.color.slice(1).match(/../g).map((hex) => Number.parseInt(hex, 16) / 255);
  const options = { size: renderedSize, font, characterSpacing, color: rgb(...channels), rotate: degrees(viewport.rotation) };
  for (const [index, line] of lines.entries()) {
    if (!line.text) continue;
    const textWidth = font.widthOfTextAtSize(line.text, renderedSize)
      + Math.max(0, [...line.text].length - 1) * characterSpacing;
    const remaining = width - textWidth;
    const offset = align === "center" ? remaining / 2 : align === "right" ? remaining : 0;
    const baseline = top + (firstBaseline + index * lineHeight) * userUnit
      + (annotation.superscript ? size * 0.2 : annotation.subscript ? -size * 0.12 : 0);
    if (align === "justify" && line.wrapped && line.text.includes(" ")) {
      const words = line.text.split(" ");
      const gap = font.widthOfTextAtSize(" ", renderedSize) + characterSpacing + remaining / (words.length - 1);
      let position = left;
      for (const word of words) {
        const [x, y] = viewport.convertToPdfPoint(position, baseline);
        page.drawText(word, { ...options, x, y });
        const wordSpacing = characterSpacing * Math.max(0, [...word].length - 1);
        position += (font.widthOfTextAtSize(word, renderedSize) + wordSpacing + gap) * userUnit;
      }
    } else {
      const [x, y] = viewport.convertToPdfPoint(left + offset * userUnit, baseline);
      page.drawText(line.text, { ...options, x, y });
    }
    if (annotation.underline || annotation.strike) {
      const underlineY = baseline + (annotation.underline ? -renderedSize * 0.1 : renderedSize * 0.3);
      const underlineWidth = align === "justify" && line.wrapped
        ? width
        : textWidth;
      page.drawRectangle({
        x: left + offset * userUnit,
        y: underlineY,
        width: underlineWidth,
        height: Math.max(0.35, renderedSize / 20),
        color: rgb(...channels),
        rotate: degrees(viewport.rotation)
      });
    }
  }
}

function wrapPdfAnnotation(text, font, size, maxWidth, characterSpacing = 0) {
  const output = [];
  const measure = (value) => font.widthOfTextAtSize(value, size)
    + Math.max(0, [...value].length - 1) * characterSpacing;
  for (const paragraph of text.split(/\r\n?|\n/)) {
    let line = "";
    for (const word of paragraph.trim().split(/\s+/).filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word;
      if (measure(candidate) <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) output.push({ text: line, wrapped: true });
      line = "";
      for (const character of word) {
        if (line && measure(line + character) > maxWidth) {
          output.push({ text: line, wrapped: true });
          line = "";
        }
        line += character;
      }
    }
    output.push({ text: line, wrapped: false });
  }
  return output;
}

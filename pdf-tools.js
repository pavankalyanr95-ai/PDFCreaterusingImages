"use strict";

const mergePdfInput = document.querySelector("#merge-pdf-input");
const mergePdfInfo = document.querySelector("#merge-pdf-info");
const mergePdfList = document.querySelector("#merge-pdf-list");
const mergePdfName = document.querySelector("#merge-pdf-name");
const mergePdfButton = document.querySelector("#merge-pdf-button");
const mergePdfStatus = document.querySelector("#merge-pdf-status");
const splitPdfInput = document.querySelector("#split-pdf-input");
const splitPdfFileName = document.querySelector("#split-pdf-file-name");
const splitPdfInfo = document.querySelector("#split-pdf-info");
const splitPdfRanges = document.querySelector("#split-pdf-ranges");
const splitPdfButton = document.querySelector("#split-pdf-button");
const splitPdfStatus = document.querySelector("#split-pdf-status");
const managePdfInput = document.querySelector("#manage-pdf-input");
const managePdfFileName = document.querySelector("#manage-pdf-file-name");
const managePdfInfo = document.querySelector("#manage-pdf-info");
const managePdfDescription = document.querySelector("#manage-pdf-description");
const managePdfOrder = document.querySelector("#manage-pdf-order");
const managePdfRanges = document.querySelector("#manage-pdf-ranges");
const managePdfRotation = document.querySelector("#manage-pdf-rotation");
const managePdfStatus = document.querySelector("#manage-pdf-status");
const organizePdfButton = document.querySelector("#organize-pdf-button");
const rotatePdfButton = document.querySelector("#rotate-pdf-button");
const removePdfPagesButton = document.querySelector("#remove-pdf-pages-button");
const extractPdfPagesButton = document.querySelector("#extract-pdf-pages-button");
const pdfToPdfInput = document.querySelector("#pdf-to-pdf-input");
const pdfToPdfFileName = document.querySelector("#pdf-to-pdf-file-name");
const pdfToPdfInfo = document.querySelector("#pdf-to-pdf-info");
const pdfToPdfPickerButton = document.querySelector("#pdf-to-pdf-picker-button");
const pdfToPdfOperation = document.querySelector("#pdf-to-pdf-operation");
const pdfToPdfSizeControl = document.querySelector("#pdf-to-pdf-size-control");
const pdfToPdfPaperSize = document.querySelector("#pdf-to-pdf-paper-size");
const pdfToPdfWatermarkControl = document.querySelector("#pdf-to-pdf-watermark-control");
const pdfToPdfWatermark = document.querySelector("#pdf-to-pdf-watermark");
const pdfToPdfQualityControl = document.querySelector("#pdf-to-pdf-quality-control");
const pdfToPdfQuality = document.querySelector("#pdf-to-pdf-quality");
const pdfToPdfCompressionControl = document.querySelector("#pdf-to-pdf-compression-control");
const pdfToPdfCompressionMode = document.querySelector("#pdf-to-pdf-compression-mode");
const pdfToPdfCompressionQualityControl = document.querySelector("#pdf-to-pdf-compression-quality-control");
const pdfToPdfCompressionQuality = document.querySelector("#pdf-to-pdf-compression-quality");
const pdfToPdfButton = document.querySelector("#pdf-to-pdf-button");
const pdfToPdfName = document.querySelector("#pdf-to-pdf-name");
const pdfToPdfStatus = document.querySelector("#pdf-to-pdf-status");
const pdfToolsHome = document.querySelector("#pdf-tools-home");
const pdfToolDetail = document.querySelector("#pdf-tool-detail");
const pdfToolCards = Array.from(document.querySelectorAll("[data-pdf-tool]"));
const pdfToolWorkspaces = Array.from(document.querySelectorAll("[data-pdf-workspace]"));
const pdfFeatureTitle = document.querySelector("#pdf-feature-title");
const pdfFeatureDescription = document.querySelector("#pdf-feature-description");
const pdfToPdfDescription = document.querySelector("#pdf-to-pdf-description");
const manageFeatureControls = Array.from(document.querySelectorAll("[data-manage-feature]"));
const pdfToolBackButton = document.querySelector("#pdf-tools-back");
let activePdfToolCard;

/** @type {File[]} */
let mergePdfFiles = [];
let pdfLibPromise;
let splitPdfFile;
let managePdfFile;
/** @type {File[]} */
let pdfToPdfFiles = [];
let pdfToPdfProcessing = false;
const managePdfButtons = [
  organizePdfButton,
  rotatePdfButton,
  removePdfPagesButton,
  extractPdfPagesButton
];
const managePdfInputs = [managePdfInput, managePdfOrder, managePdfRanges, managePdfRotation];
const pdfToolFeatures = {
  merge: { title: "Merge PDFs", description: "Combine PDF files into one document, and set their order." },
  split: { title: "Split PDF", description: "Export selected page ranges as separate PDF files." },
  reorder: { title: "Reorder pages", description: "Set a new sequence for every page in your PDF." },
  rotate: { title: "Rotate pages", description: "Turn selected pages clockwise by 90°, 180° or 270°." },
  remove: { title: "Remove pages", description: "Remove selected pages and save the remaining pages as a new PDF." },
  extract: { title: "Extract pages", description: "Copy selected pages into a separate PDF." },
  edit: { title: "Edit PDF", description: "Add text, fill highlighted form fields or replace visible text. Replacement is an overlay, not secure redaction." },
  compress: { title: "Compress PDF", description: "Preserve text by default, or use optional image compression that rasterizes pages when it produces a smaller file." },
  resize: { title: "Resize pages", description: "Resize PDF pages to a common paper size." },
  watermark: { title: "Add watermark", description: "Add a text watermark across the pages in your PDF." },
  flatten: { title: "Flatten PDF", description: "Convert PDF pages to images. Choose a balance between size and image quality." },
  "pdf-to-pptx": { title: "PDF to PowerPoint", description: "Create a PowerPoint with one rendered slide per PDF page.", workspace: "extended" },
  "pdf-to-excel": { title: "PDF to Excel", description: "Collect selectable PDF text into an Excel workbook, grouped by page.", workspace: "extended" },
  "pptx-to-pdf": { title: "PowerPoint to PDF", description: "Export slide text to a PDF. Complex slide formatting and images may not be retained.", workspace: "extended" },
  "xlsx-to-pdf": { title: "Excel to PDF", description: "Export worksheet values to a PDF. Spreadsheet styling and print layout may differ.", workspace: "extended" },
  "pdf-to-jpg": { title: "PDF to JPG", description: "Render each PDF page as a JPG image and download them together.", workspace: "extended" },
  sign: { title: "Sign PDF", description: "Draw a signature and place it on a page in your PDF.", workspace: "extended" },
  "html-to-pdf": { title: "HTML to PDF", description: "Preview a local HTML document, then use your browser's print-to-PDF dialog.", workspace: "extended" },
  unlock: { title: "Unlock PDF", description: "Enter the document password to create an unprotected visual copy. The output is flattened to page images.", workspace: "extended" },
  pdfa: { title: "PDF to PDF/A", description: "A standards-compliant PDF/A conversion is not available in this browser app. No file is changed or uploaded.", workspace: "extended" },
  repair: { title: "Repair PDF", description: "Rebuild pages that this browser can read as a new image-based PDF. Text and form fields are not retained.", workspace: "extended" },
  "page-numbers": { title: "Add page numbers", description: "Add page numbers to a new copy of your PDF.", workspace: "extended" },
  ocr: { title: "OCR PDF", description: "Recognize printed English on scanned pages and download the extracted text.", workspace: "extended" },
  compare: { title: "Compare PDFs", description: "Compare selectable text page by page. Scanned images are not compared.", workspace: "extended" },
  crop: { title: "Crop PDF", description: "Trim an equal margin from each page in a new PDF copy.", workspace: "extended" },
  forms: { title: "PDF forms", description: "Open the PDF editor to fill supported interactive fields.", workspace: "transform" },
  summarize: { title: "AI summarizer", description: "Create a summary from selectable PDF text using a browser-local model. The first run downloads model files; document text stays on this device.", workspace: "extended" },
  translate: { title: "Translate PDF", description: "Translate selectable PDF text locally between 37 languages. The first run downloads model files; document text stays on this device.", workspace: "extended" },
  markdown: { title: "PDF to Markdown", description: "Export selectable page text as a Markdown document.", workspace: "extended" },
  workflow: { title: "Create a workflow", description: "Choose a sequence of local PDF operations to apply to one file.", workspace: "extended" }
};

pdfToolCards.forEach((card) => {
  card.addEventListener("click", () => {
    activePdfToolCard = card;
    selectPdfTool(card.dataset.pdfTool);
  });
});
pdfToolBackButton.addEventListener("click", showPdfToolHome);

function selectPdfTool(feature) {
  const details = pdfToolFeatures[feature];
  if (!details) throw new Error(`Unknown PDF utility: ${feature}`);
  const workspace = details.workspace ?? (feature === "merge" || feature === "split" ? feature
    : ["reorder", "rotate", "remove", "extract"].includes(feature) ? "manage"
      : "transform");
  pdfToolsHome.hidden = true;
  pdfToolDetail.hidden = false;
  pdfFeatureTitle.textContent = details.title;
  pdfFeatureDescription.textContent = details.description;
  pdfToolWorkspaces.forEach((item) => {
    item.hidden = item.dataset.pdfWorkspace !== workspace;
  });
  manageFeatureControls.forEach((item) => {
    item.hidden = !item.dataset.manageFeature.split(" ").includes(feature);
  });
  if (workspace === "manage") {
    managePdfDescription.textContent = details.description;
  }
  if (workspace === "transform") {
    pdfToPdfOperation.value = feature === "forms" ? "edit" : feature;
    pdfToPdfDescription.textContent = details.description;
    updatePdfToPdfMode();
  }
  window.dispatchEvent(new CustomEvent("kai:pdf-tool-selected", { detail: { feature } }));
  pdfFeatureTitle.focus();
}

function showPdfToolHome() {
  pdfToolDetail.hidden = true;
  pdfToolsHome.hidden = false;
  activePdfToolCard?.focus();
}

mergePdfInput.addEventListener("change", () => {
  const selected = Array.from(mergePdfInput.files ?? []);
  const invalidFiles = selected.filter((file) => !isPdfFile(file));
  mergePdfFiles.push(...selected.filter(isPdfFile));
  mergePdfInput.value = "";
  mergePdfStatus.textContent = invalidFiles.length
    ? `Skipped non-PDF files: ${invalidFiles.map((file) => file.name).join(", ")}`
    : "";
  renderMergePdfFiles();
});

mergePdfButton.addEventListener("click", mergePdfs);
splitPdfInput.addEventListener("change", () => {
  splitPdfFile = Array.from(splitPdfInput.files ?? []).find(isPdfFile);
  splitPdfFileName.textContent = splitPdfFile?.name ?? "Choose a PDF";
  splitPdfInfo.textContent = splitPdfFile
    ? `${formatPdfToolBytes(splitPdfFile.size)} · Enter page ranges to export.`
    : "For example, 1-3,5; 6-8 creates two PDFs.";
  splitPdfButton.disabled = !splitPdfFile;
  splitPdfRanges.value = "";
  splitPdfStatus.textContent = "";
});
splitPdfRanges.addEventListener("input", () => {
  splitPdfButton.disabled = !splitPdfFile || !splitPdfRanges.value.trim();
  splitPdfStatus.textContent = "";
});
splitPdfButton.addEventListener("click", splitPdf);
managePdfInput.addEventListener("change", () => {
  managePdfFile = Array.from(managePdfInput.files ?? []).find(isPdfFile);
  managePdfInput.value = "";
  managePdfFileName.textContent = managePdfFile?.name ?? "Choose a PDF";
  managePdfInfo.textContent = managePdfFile
    ? `${formatPdfToolBytes(managePdfFile.size)} · Your original file is not changed.`
    : "Select a PDF to organize its pages.";
  managePdfOrder.value = "";
  managePdfRanges.value = "";
  managePdfStatus.textContent = "";
  managePdfStatus.classList.remove("is-success");
  updateManagePdfButtons();
});
managePdfOrder.addEventListener("input", refreshManagePdfButtons);
managePdfRanges.addEventListener("input", refreshManagePdfButtons);
organizePdfButton.addEventListener("click", organizePdfPages);
rotatePdfButton.addEventListener("click", rotatePdfPages);
removePdfPagesButton.addEventListener("click", removePdfPages);
extractPdfPagesButton.addEventListener("click", extractPdfPages);
pdfToPdfInput.addEventListener("change", () => {
  const selected = Array.from(pdfToPdfInput.files ?? []);
  const invalidFiles = selected.filter((file) => !isPdfFile(file));
  pdfToPdfFiles = selected.filter(isPdfFile);
  pdfToPdfInput.value = "";
  updatePdfToPdfMode();
  pdfToPdfStatus.textContent = invalidFiles.length
    ? `Skipped non-PDF files: ${invalidFiles.map((file) => file.name).join(", ")}`
    : "";
  pdfToPdfStatus.classList.toggle("is-warning", invalidFiles.length > 0);
  pdfToPdfStatus.classList.remove("is-success");
});
pdfToPdfOperation.addEventListener("change", () => {
  updatePdfToPdfMode();
  pdfToPdfStatus.textContent = "";
  pdfToPdfStatus.classList.remove("is-success", "is-warning");
});
pdfToPdfCompressionMode.addEventListener("change", () => {
  updatePdfToPdfMode();
  pdfToPdfStatus.textContent = "";
  pdfToPdfStatus.classList.remove("is-success", "is-warning");
});
document.addEventListener("DOMContentLoaded", updatePdfToPdfMode, { once: true });

function updatePdfToPdfMode() {
  const operation = pdfToPdfOperation.value;
  const editing = operation === "edit";
  const file = pdfToPdfFiles.length === 1 ? pdfToPdfFiles[0] : undefined;
  pdfToPdfInput.multiple = !editing;
  pdfToPdfPickerButton.textContent = editing ? "Choose PDF" : "Choose PDF files";
  pdfToPdfFileName.textContent = file?.name || (pdfToPdfFiles.length
    ? `${pdfToPdfFiles.length} PDFs selected`
    : editing ? "Choose one PDF" : "Choose PDF files");
  const totalSize = pdfToPdfFiles.reduce((total, item) => total + item.size, 0);
  pdfToPdfInfo.textContent = pdfToPdfFiles.length ? formatPdfToolBytes(totalSize)
    : editing ? "Choose a PDF to open its preview." : "Choose one or more PDFs to process.";
  document.querySelector("#pdf-preview-editor").hidden = !editing;
  document.querySelector("#pdf-to-pdf-batch-name").hidden = editing;
  pdfToPdfButton.hidden = editing;
  pdfToPdfButton.disabled = editing || pdfToPdfProcessing || !pdfToPdfFiles.length;
  pdfToPdfSizeControl.hidden = operation !== "resize";
  pdfToPdfWatermarkControl.hidden = operation !== "watermark";
  pdfToPdfQualityControl.hidden = operation !== "flatten";
  pdfToPdfCompressionControl.hidden = operation !== "compress";
  pdfToPdfCompressionQualityControl.hidden = operation !== "compress" || pdfToPdfCompressionMode.value !== "images";
  pdfToPdfDescription.textContent = pdfToolFeatures[operation]?.description ?? "";
  if (editing) {
    loadPdfForPreviewEditing(file);
    if (pdfToPdfFiles.length > 1) {
      setPdfPreviewStatus("Choose one PDF to edit in preview.", "warning");
    }
  } else if (file !== pdfPreviewSession?.file) {
    loadPdfForPreviewEditing();
  }
}
pdfToPdfButton.addEventListener("click", convertPdfToPdf);

function isPdfFile(file) {
  return file.type === "application/pdf" || /\.pdf$/i.test(file.name);
}

function renderMergePdfFiles() {
  mergePdfList.replaceChildren();
  mergePdfInfo.textContent = mergePdfFiles.length
    ? `${mergePdfFiles.length} PDF${mergePdfFiles.length === 1 ? "" : "s"} · Use arrows to set merge order.`
    : "Select two or more PDF files.";
  mergePdfButton.disabled = mergePdfFiles.length < 2;

  mergePdfFiles.forEach((file, index) => {
    const item = document.createElement("li");
    item.className = "pdf-file-item";
    const name = document.createElement("span");
    name.className = "pdf-file-item-name";
    name.textContent = `${index + 1}. ${file.name} · ${formatPdfToolBytes(file.size)}`;
    const controls = document.createElement("div");
    controls.className = "pdf-file-item-actions";
    const moveUpButton = createOrderButton("Move up", "↑", index === 0);
    const moveDownButton = createOrderButton("Move down", "↓", index === mergePdfFiles.length - 1);
    const removeButton = createOrderButton("Remove file", "Remove", false);
    removeButton.classList.add("pdf-file-remove");
    moveUpButton.addEventListener("click", () => moveMergePdf(index, -1));
    moveDownButton.addEventListener("click", () => moveMergePdf(index, 1));
    removeButton.addEventListener("click", () => {
      mergePdfFiles.splice(index, 1);
      renderMergePdfFiles();
      mergePdfStatus.textContent = "";
    });
    controls.append(moveUpButton, moveDownButton, removeButton);
    item.append(name, controls);
    mergePdfList.append(item);
  });
}

function createOrderButton(label, text, disabled) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "pdf-file-action";
  button.textContent = text;
  button.setAttribute("aria-label", label);
  button.disabled = disabled;
  return button;
}

function moveMergePdf(index, offset) {
  const targetIndex = index + offset;
  if (targetIndex < 0 || targetIndex >= mergePdfFiles.length) return;
  [mergePdfFiles[index], mergePdfFiles[targetIndex]] =
    [mergePdfFiles[targetIndex], mergePdfFiles[index]];
  renderMergePdfFiles();
}

async function loadPdfLib() {
  if (window.PDFLib) return window.PDFLib;
  if (!pdfLibPromise) {
    pdfLibPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";
      script.onload = () => {
        if (window.PDFLib) resolve(window.PDFLib);
        else reject(new Error("PDF processing library loaded without its API."));
      };
      script.onerror = () => reject(new Error("Could not load the PDF processing library. Check your internet connection and reload."));
      document.head.append(script);
    }).catch((error) => {
      pdfLibPromise = undefined;
      throw error;
    });
  }
  return pdfLibPromise;
}

async function mergePdfs() {
  if (mergePdfFiles.length < 2 || mergePdfButton.disabled) return;
  mergePdfButton.disabled = true;
  mergePdfButton.textContent = "Merging PDFs…";
  mergePdfStatus.classList.remove("is-success");
  mergePdfStatus.textContent = "Preparing your PDFs…";
  try {
    const { PDFDocument } = await loadPdfLib();
    const mergedPdf = await PDFDocument.create();
    for (const [index, file] of mergePdfFiles.entries()) {
      mergePdfStatus.textContent = `Adding ${file.name} (${index + 1} of ${mergePdfFiles.length})…`;
      const sourcePdf = await PDFDocument.load(await file.arrayBuffer());
      const pages = await mergedPdf.copyPages(sourcePdf, sourcePdf.getPageIndices());
      pages.forEach((page) => mergedPdf.addPage(page));
    }
    const blob = new Blob([await mergedPdf.save()], { type: "application/pdf" });
    const outputName = `${safePdfOutputName(mergePdfName.value, "merged-document")}.pdf`;
    downloadPdfToolBlob(blob, outputName, mergePdfStatus);
    mergePdfStatus.classList.add("is-success");
    mergePdfStatus.textContent = `Merged ${mergePdfFiles.length} PDFs into ${outputName}.`;
  } catch (error) {
    mergePdfStatus.textContent = `Could not merge these PDFs: ${pdfToolErrorMessage(error)}`;
  } finally {
    mergePdfButton.textContent = "Merge PDFs →";
    mergePdfButton.disabled = mergePdfFiles.length < 2;
  }
}

async function splitPdf() {
  if (!splitPdfFile || !splitPdfRanges.value.trim() || splitPdfButton.disabled) return;
  splitPdfButton.disabled = true;
  splitPdfButton.textContent = "Splitting PDF…";
  splitPdfStatus.classList.remove("is-success");
  splitPdfStatus.textContent = "Reading your PDF…";
  try {
    const { PDFDocument } = await loadPdfLib();
    const sourcePdf = await PDFDocument.load(await splitPdfFile.arrayBuffer());
    const pageGroups = parsePdfPageGroups(splitPdfRanges.value, sourcePdf.getPageCount());
    const outputName = safePdfOutputName(splitPdfFile.name.replace(/\.pdf$/i, ""), "split-document");
    const parts = [];

    for (const [index, pageNumbers] of pageGroups.entries()) {
      splitPdfStatus.textContent = `Creating PDF ${index + 1} of ${pageGroups.length}…`;
      const outputPdf = await PDFDocument.create();
      const pages = await outputPdf.copyPages(sourcePdf, pageNumbers.map((page) => page - 1));
      pages.forEach((page) => outputPdf.addPage(page));
      parts.push({
        name: `${outputName}-part-${String(index + 1).padStart(2, "0")}.pdf`,
        bytes: await outputPdf.save()
      });
    }

    if (parts.length === 1) {
      downloadPdfToolBlob(new Blob([parts[0].bytes], { type: "application/pdf" }), parts[0].name, splitPdfStatus);
    } else {
      const Zip = await loadDocumentLibrary("JSZip");
      const archive = new Zip();
      parts.forEach((part) => archive.file(part.name, part.bytes));
      const blob = await archive.generateAsync({ type: "blob" });
      downloadPdfToolBlob(blob, `${outputName}-split.zip`, splitPdfStatus);
    }
    splitPdfStatus.classList.add("is-success");
    splitPdfStatus.textContent = parts.length === 1
      ? `Created ${parts[0].name}.`
      : `Created ${parts.length} PDFs in ${outputName}-split.zip.`;
  } catch (error) {
    splitPdfStatus.textContent = `Could not split this PDF: ${pdfToolErrorMessage(error)}`;
  } finally {
    splitPdfButton.textContent = "Split PDF →";
    splitPdfButton.disabled = !splitPdfFile || !splitPdfRanges.value.trim();
  }
}

function updateManagePdfButtons() {
  const hasPdf = Boolean(managePdfFile);
  organizePdfButton.disabled = !hasPdf || !managePdfOrder.value.trim();
  rotatePdfButton.disabled = !hasPdf || !managePdfRanges.value.trim();
  removePdfPagesButton.disabled = !hasPdf || !managePdfRanges.value.trim();
  extractPdfPagesButton.disabled = !hasPdf || !managePdfRanges.value.trim();
}

function refreshManagePdfButtons() {
  managePdfStatus.textContent = "";
  managePdfStatus.classList.remove("is-success");
  updateManagePdfButtons();
}

async function processManagedPdf(action, label, errorAction) {
  if (!managePdfFile || managePdfButtons.every((button) => button.disabled)) return;
  managePdfButtons.forEach((button) => { button.disabled = true; });
  managePdfInputs.forEach((input) => { input.disabled = true; });
  managePdfStatus.classList.remove("is-success");
  managePdfStatus.textContent = `${label}…`;
  try {
    const { PDFDocument, degrees } = await loadPdfLib();
    const pdf = await PDFDocument.load(await managePdfFile.arrayBuffer());
    const result = await action(PDFDocument, pdf, degrees);
    const outputName = safePdfOutputName(managePdfFile.name.replace(/\.pdf$/i, ""), "document");
    const filename = `${outputName}-${result.suffix}.pdf`;
    downloadPdfToolBlob(new Blob([await result.pdf.save()], { type: "application/pdf" }), filename, managePdfStatus);
    managePdfStatus.classList.add("is-success");
    managePdfStatus.textContent = `${result.message} Saved as ${filename}.`;
  } catch (error) {
    managePdfStatus.textContent = `Could not ${errorAction} this PDF: ${pdfToolErrorMessage(error)}`;
  } finally {
    managePdfInputs.forEach((input) => { input.disabled = false; });
    updateManagePdfButtons();
  }
}

function parsePageList(value, pageCount) {
  const pages = value.split(",").map((part) => part.trim());
  if (!value.trim() || pages.some((page) => !/^\d+$/.test(page))) {
    throw new Error("Enter page numbers separated by commas, such as 3,1,2.");
  }
  const numbers = pages.map(Number);
  if (numbers.some((page) => page < 1 || page > pageCount)) {
    throw new Error(`Page numbers must be between 1 and ${pageCount}.`);
  }
  if (new Set(numbers).size !== numbers.length) {
    throw new Error("List each page number only once.");
  }
  return numbers;
}

function parseSinglePageRange(value, pageCount) {
  const groups = parsePdfPageGroups(value, pageCount);
  if (groups.length !== 1) {
    throw new Error("Enter one page range, such as 1-3,5. Use Split PDF for multiple output files.");
  }
  return groups[0];
}

function organizePdfPages() {
  return processManagedPdf(async (PDFDocument, sourcePdf) => {
    const pageNumbers = parsePageList(managePdfOrder.value, sourcePdf.getPageCount());
    if (pageNumbers.length !== sourcePdf.getPageCount()) {
      throw new Error(`Include all ${sourcePdf.getPageCount()} pages in the new order.`);
    }
    const outputPdf = await PDFDocument.create();
    const pages = await outputPdf.copyPages(sourcePdf, pageNumbers.map((page) => page - 1));
    pages.forEach((page) => outputPdf.addPage(page));
    return { pdf: outputPdf, suffix: "reordered", message: `Reordered all ${pages.length} pages.` };
  }, "Reordering pages", "reorder pages");
}

function rotatePdfPages() {
  return processManagedPdf(async (_PDFDocument, pdf, degrees) => {
    const pages = parseSinglePageRange(managePdfRanges.value, pdf.getPageCount());
    const rotation = Number(managePdfRotation.value);
    pages.forEach((pageNumber) => {
      const page = pdf.getPage(pageNumber - 1);
      page.setRotation(degrees(page.getRotation().angle + rotation));
    });
    return { pdf, suffix: "rotated", message: `Rotated ${pages.length} page${pages.length === 1 ? "" : "s"}.` };
  }, "Rotating pages", "rotate pages");
}

function removePdfPages() {
  return processManagedPdf(async (_PDFDocument, pdf) => {
    const pages = parseSinglePageRange(managePdfRanges.value, pdf.getPageCount());
    if (pages.length === pdf.getPageCount()) {
      throw new Error("At least one page must remain in the PDF.");
    }
    pages.sort((first, second) => second - first).forEach((pageNumber) => pdf.removePage(pageNumber - 1));
    return { pdf, suffix: "pages-removed", message: `Removed ${pages.length} page${pages.length === 1 ? "" : "s"}.` };
  }, "Removing pages", "remove pages");
}

function extractPdfPages() {
  return processManagedPdf(async (PDFDocument, sourcePdf) => {
    const pageNumbers = parseSinglePageRange(managePdfRanges.value, sourcePdf.getPageCount());
    const outputPdf = await PDFDocument.create();
    const pages = await outputPdf.copyPages(sourcePdf, pageNumbers.map((page) => page - 1));
    pages.forEach((page) => outputPdf.addPage(page));
    return { pdf: outputPdf, suffix: "extracted", message: `Extracted ${pages.length} page${pages.length === 1 ? "" : "s"}.` };
  }, "Extracting pages", "extract pages");
}

async function convertPdfToPdf() {
  if (!pdfToPdfFiles.length || pdfToPdfButton.disabled) return;
  const operation = pdfToPdfOperation.value;
  const outputName = `${safePdfOutputName(pdfToPdfName.value, "converted-document")}-batch.zip`;
  const labels = {
    compress: "Optimizing PDFs…",
    resize: "Resizing PDFs…",
    watermark: "Adding watermarks…",
    flatten: "Flattening PDFs…"
  };
  const operationSuffix = {
    compress: "optimized",
    resize: "resized",
    watermark: "watermarked",
    flatten: "flattened"
  }[operation];
  pdfToPdfProcessing = true;
  pdfToPdfButton.disabled = true;
  [
    pdfToPdfInput,
    pdfToPdfOperation,
    pdfToPdfPaperSize,
    pdfToPdfWatermark,
    pdfToPdfQuality,
    pdfToPdfCompressionMode,
    pdfToPdfCompressionQuality,
    pdfToPdfName
  ].forEach((input) => { input.disabled = true; });
  pdfToPdfButton.textContent = labels[operation];
  pdfToPdfStatus.classList.remove("is-success");
  pdfToPdfStatus.classList.remove("is-warning");
  pdfToPdfStatus.textContent = `Preparing ${pdfToPdfFiles.length} PDF${pdfToPdfFiles.length === 1 ? "" : "s"}…`;
  try {
    const Zip = await loadDocumentLibrary("JSZip");
    const archive = new Zip();
    const completed = [];
    const failures = [];
    const compressionNotes = [];
    const usedNames = new Set();
    for (const [index, file] of pdfToPdfFiles.entries()) {
      pdfToPdfStatus.textContent = `Processing ${index + 1} of ${pdfToPdfFiles.length}: ${file.name}`;
      try {
        const bytes = await file.arrayBuffer();
        const result = operation === "compress"
          ? await compressPdf(bytes, pdfToPdfCompressionMode.value, Number(pdfToPdfCompressionQuality.value))
          : operation === "resize"
            ? await resizePdfPages(bytes, pdfToPdfPaperSize.value)
            : operation === "watermark"
              ? await watermarkPdf(bytes, pdfToPdfWatermark.value)
              : await flattenPdf(bytes, Number(pdfToPdfQuality.value));
        const baseName = safePdfOutputName(file.name.replace(/\.pdf$/i, ""), "document");
        let filename = `${baseName}-${operationSuffix}.pdf`;
        let duplicate = 2;
        while (usedNames.has(filename.toLowerCase())) {
          filename = `${baseName}-${operationSuffix}-${duplicate}.pdf`;
          duplicate += 1;
        }
        usedNames.add(filename.toLowerCase());
        archive.file(filename, result.bytes);
        completed.push(filename);
        if (operation === "compress") {
          compressionNotes.push(`${filename}: ${result.message}`);
        }
      } catch (error) {
        failures.push(`${file.name}: ${pdfToolErrorMessage(error)}`);
      }
    }

    if (!completed.length) {
      throw new Error(`All selected PDFs failed:\n${failures.join("\n")}`);
    }
    const blob = await archive.generateAsync({ type: "blob" });
    downloadPdfToolBlob(blob, outputName, pdfToPdfStatus);
    if (operation === "compress") {
      if (failures.length) pdfToPdfStatus.classList.add("is-warning");
      else pdfToPdfStatus.classList.add("is-success");
      pdfToPdfStatus.textContent =
        `Created ${outputName} with ${completed.length} PDF${completed.length === 1 ? "" : "s"}. ` +
        [...compressionNotes, ...(failures.length ? [`Failed: ${failures.join("; ")}`] : [])].join(" ");
    } else if (failures.length) {
      pdfToPdfStatus.classList.add("is-warning");
      pdfToPdfStatus.textContent =
        `Created ${outputName} with ${completed.length} PDF${completed.length === 1 ? "" : "s"}. ` +
        `Failed: ${failures.join("; ")}`;
    } else {
      pdfToPdfStatus.classList.add("is-success");
      pdfToPdfStatus.textContent = `Processed ${completed.length} PDFs into ${outputName}.`;
    }
  } catch (error) {
    pdfToPdfStatus.textContent = `Could not create the PDF: ${pdfToolErrorMessage(error)}`;
  } finally {
    pdfToPdfProcessing = false;
    [
      pdfToPdfInput,
      pdfToPdfOperation,
      pdfToPdfPaperSize,
      pdfToPdfWatermark,
      pdfToPdfQuality,
      pdfToPdfCompressionMode,
      pdfToPdfCompressionQuality,
      pdfToPdfName
    ].forEach((input) => { input.disabled = false; });
    pdfToPdfButton.disabled = !pdfToPdfFiles.length;
    pdfToPdfButton.textContent = "Process PDFs →";
  }
}

async function compressPdf(bytes, mode = "structure", quality = 0.72) {
  if (!["structure", "images"].includes(mode)) throw new Error("Choose a supported compression method.");
  if (!Number.isFinite(quality) || quality <= 0 || quality > 1) throw new Error("Choose a valid image quality.");
  pdfToPdfStatus.textContent = "Rebuilding PDF objects…";
  const { PDFDocument } = await loadPdfLib();
  const document = await PDFDocument.load(bytes);
  const structural = await document.save({ useObjectStreams: true });
  const output = structural.length < bytes.byteLength ? structural : new Uint8Array(bytes);
  if (mode === "images") {
    pdfToPdfStatus.textContent = "Re-encoding pages as compressed images…";
    const flattened = await flattenPdf(bytes, quality);
    if (flattened.bytes.length < output.length && flattened.bytes.length < bytes.byteLength) {
      const change = Math.max(1, Math.round((1 - flattened.bytes.length / bytes.byteLength) * 100));
      return {
        bytes: flattened.bytes,
        message: `Reduced by ${change}% using image compression; text and vector content are rasterized.`
      };
    }
    return {
      bytes: output,
      message: output.length < bytes.byteLength
        ? "Image compression was not smaller; used the content-preserving version. Text and vectors remain selectable."
        : "Neither method reduced the file; the original was kept."
    };
  }
  const change = Math.round((1 - output.length / bytes.byteLength) * 100);
  return {
    bytes: output,
    message: change > 0
      ? `Reduced by ${change}% while preserving text and vector content.`
      : "This PDF could not be reduced without rasterizing content; the original was kept."
  };
}

async function resizePdfPages(bytes, paperSize) {
  const { PDFDocument } = await loadPdfLib();
  const source = await PDFDocument.load(bytes);
  const embeddedPages = await source.embedPdf(bytes, source.getPageIndices());
  const paperDimensions = {
    A4: [595.28, 841.89],
    Letter: [612, 792],
    Legal: [612, 1008]
  };
  const [portraitWidth, portraitHeight] = paperDimensions[paperSize];
  const output = await PDFDocument.create();
  embeddedPages.forEach((embeddedPage, index) => {
    pdfToPdfStatus.textContent = `Resizing page ${index + 1} of ${embeddedPages.length}…`;
    const landscape = embeddedPage.width > embeddedPage.height;
    const pageWidth = landscape ? portraitHeight : portraitWidth;
    const pageHeight = landscape ? portraitWidth : portraitHeight;
    const scale = Math.min(pageWidth / embeddedPage.width, pageHeight / embeddedPage.height);
    const width = embeddedPage.width * scale;
    const height = embeddedPage.height * scale;
    const page = output.addPage([pageWidth, pageHeight]);
    page.drawPage(embeddedPage, {
      x: (pageWidth - width) / 2,
      y: (pageHeight - height) / 2,
      width,
      height
    });
  });
  return {
    bytes: await output.save(),
    message: `Resized ${embeddedPages.length} pages to ${paperSize}, preserving vector content where supported.`
  };
}

async function watermarkPdf(bytes, watermark) {
  const text = watermark.trim();
  if (!text) throw new Error("Enter watermark text first.");
  const { PDFDocument, StandardFonts, rgb, degrees } = await loadPdfLib();
  const document = await PDFDocument.load(bytes);
  const font = await document.embedFont(StandardFonts.Helvetica);
  document.getPages().forEach((page, index) => {
    pdfToPdfStatus.textContent = `Watermarking page ${index + 1} of ${document.getPageCount()}…`;
    const { width, height } = page.getSize();
    const size = Math.max(20, Math.min(64, width * 0.075));
    const textWidth = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: Math.max(12, (width - textWidth) / 2),
      y: height / 2,
      size,
      font,
      color: rgb(0.35, 0.39, 0.42),
      opacity: 0.22,
      rotate: degrees(-35)
    });
  });
  return {
    bytes: await document.save(),
    message: `Added a watermark to ${document.getPageCount()} pages.`
  };
}

async function loadPdfJsForTools() {
  const pdfjs = await import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc =
    "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";
  return pdfjs;
}

async function flattenPdf(bytes, quality) {
  const { PDFDocument } = await loadPdfLib();
  const pdfjs = await loadPdfJsForTools();
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(bytes) });
  let source;
  try {
    source = await loadingTask.promise;
    if (source.numPages > 100) throw new Error("This tool supports PDFs with up to 100 pages.");
    const output = await PDFDocument.create();
    for (let pageNumber = 1; pageNumber <= source.numPages; pageNumber += 1) {
      pdfToPdfStatus.textContent = `Rendering page ${pageNumber} of ${source.numPages}…`;
      const sourcePage = await source.getPage(pageNumber);
      let canvas;
      try {
        const originalViewport = sourcePage.getViewport({ scale: 1 });
        const scale = Math.min(2, 2200 / Math.max(originalViewport.width, originalViewport.height));
        const viewport = sourcePage.getViewport({ scale });
        canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const context = canvas.getContext("2d", { alpha: false });
        if (!context) throw new Error(`Could not render page ${pageNumber}.`);
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        await sourcePage.render({ canvasContext: context, viewport }).promise;
        const imageBlob = await new Promise((resolve, reject) => {
          canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error(`Could not flatten page ${pageNumber}.`)),
            "image/jpeg", quality);
        });
        const image = await output.embedJpg(await imageBlob.arrayBuffer());
        const page = output.addPage([originalViewport.width, originalViewport.height]);
        page.drawImage(image, { x: 0, y: 0, width: originalViewport.width, height: originalViewport.height });
      } finally {
        if (canvas) {
          canvas.width = 0;
          canvas.height = 0;
        }
        sourcePage.cleanup();
      }
    }
    return {
      bytes: await output.save(),
      message: `Flattened ${source.numPages} pages to images. Text and vector content are no longer selectable.`
    };
  } finally {
    await loadingTask.destroy();
  }
}

function parsePdfPageGroups(value, pageCount) {
  const groups = value.split(";").map((group) => group.trim());
  if (groups.some((group) => !group)) {
    throw new Error("Separate output files with semicolons and include page ranges in each group.");
  }
  return groups.map((group) => {
    const pages = [];
    const seen = new Set();
    for (const item of group.split(",").map((part) => part.trim())) {
      const range = item.match(/^(\d+)\s*(?:-\s*(\d+))?$/);
      if (!range) throw new Error(`Invalid page range "${item}". Use numbers such as 1, 2-4.`);
      const start = Number(range[1]);
      const end = Number(range[2] ?? start);
      if (start > end) throw new Error(`Page range "${item}" must start with the smaller page number.`);
      if (start < 1 || end > pageCount) throw new Error(`Page range "${item}" is outside this PDF, which has ${pageCount} pages.`);
      for (let page = start; page <= end; page += 1) {
        if (seen.has(page)) throw new Error(`Page ${page} is repeated in the same output group.`);
        seen.add(page);
        pages.push(page);
      }
    }
    return pages;
  });
}

function safePdfOutputName(value, fallback) {
  const name = value.trim().replace(/\.pdf$/i, "")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-")
    .replace(/[. ]+$/g, "")
    .trim();
  return name || fallback;
}

function downloadPdfToolBlob(blob, filename, statusElement) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
  void import("./file-optimizer.mjs").then(({ addFileOptimizationOption }) => {
    addFileOptimizationOption(statusElement, blob, filename);
  }).catch((error) => {
    if (statusElement) statusElement.textContent += ` Optional file optimization is unavailable: ${error instanceof Error ? error.message : "reload the page and try again."}`;
  });
}

function formatPdfToolBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(1)} ${units[unitIndex]}`;
}

function pdfToolErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

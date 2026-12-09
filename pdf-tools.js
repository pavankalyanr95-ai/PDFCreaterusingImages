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
const managePdfOrder = document.querySelector("#manage-pdf-order");
const managePdfRanges = document.querySelector("#manage-pdf-ranges");
const managePdfRotation = document.querySelector("#manage-pdf-rotation");
const managePdfStatus = document.querySelector("#manage-pdf-status");
const organizePdfButton = document.querySelector("#organize-pdf-button");
const rotatePdfButton = document.querySelector("#rotate-pdf-button");
const removePdfPagesButton = document.querySelector("#remove-pdf-pages-button");
const extractPdfPagesButton = document.querySelector("#extract-pdf-pages-button");

/** @type {File[]} */
let mergePdfFiles = [];
let pdfLibPromise;
let splitPdfFile;
let managePdfFile;
const managePdfButtons = [
  organizePdfButton,
  rotatePdfButton,
  removePdfPagesButton,
  extractPdfPagesButton
];
const managePdfInputs = [managePdfInput, managePdfOrder, managePdfRanges, managePdfRotation];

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
    downloadPdfToolBlob(blob, outputName);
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
      downloadPdfToolBlob(new Blob([parts[0].bytes], { type: "application/pdf" }), parts[0].name);
    } else {
      if (!window.JSZip) throw new Error("The ZIP library could not load. Check your internet connection and reload.");
      const archive = new window.JSZip();
      parts.forEach((part) => archive.file(part.name, part.bytes));
      const blob = await archive.generateAsync({ type: "blob" });
      downloadPdfToolBlob(blob, `${outputName}-split.zip`);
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
    downloadPdfToolBlob(new Blob([await result.pdf.save()], { type: "application/pdf" }), filename);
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

function downloadPdfToolBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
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

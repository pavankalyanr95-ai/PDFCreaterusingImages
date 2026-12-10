"use strict";

const pdfPreviewEditInput = document.querySelector("#pdf-preview-edit-input");
const pdfPreviewEditFileName = document.querySelector("#pdf-preview-edit-file-name");
const pdfPreviewEditInfo = document.querySelector("#pdf-preview-edit-info");
const pdfPreviewEditText = document.querySelector("#pdf-preview-edit-text");
const pdfPreviewEditPage = document.querySelector("#pdf-preview-edit-page");
const pdfPreviewEditSize = document.querySelector("#pdf-preview-edit-size");
const pdfPreviewEditAlign = document.querySelector("#pdf-preview-edit-align");
const pdfPreviewEditColor = document.querySelector("#pdf-preview-edit-color");
const pdfPreviewEditAdd = document.querySelector("#pdf-preview-edit-add");
const pdfPreviewEditPages = document.querySelector("#pdf-preview-edit-pages");
const pdfPreviewEditName = document.querySelector("#pdf-preview-edit-name");
const pdfPreviewEditExport = document.querySelector("#pdf-preview-edit-export");
const pdfPreviewEditStatus = document.querySelector("#pdf-preview-edit-status");
let pdfPreviewEditFile;
let pdfPreviewDocument;
let pdfPreviewLoadingTask;
let pdfPreviewAnnotations = [];
let pdfPreviewBusy = false;
let pdfPreviewRenderToken = 0;
let pdfPreviewPdfJsPromise;
let pdfPreviewPdfLibPromise;

pdfPreviewEditInput.addEventListener("change", () => {
  const file = Array.from(pdfPreviewEditInput.files ?? []).find((item) =>
    item.type === "application/pdf" || /\.pdf$/i.test(item.name));
  pdfPreviewEditInput.value = "";
  if (!file) {
    pdfPreviewEditStatus.textContent = "Choose a PDF file to edit.";
    pdfPreviewEditStatus.classList.remove("is-success");
    return;
  }
  loadPdfForPreviewEditing(file);
});

pdfPreviewEditAdd.addEventListener("click", addPdfPreviewAnnotation);
pdfPreviewEditText.addEventListener("input", updatePdfPreviewEditControls);
pdfPreviewEditExport.addEventListener("click", exportEditedPdfPreview);

async function loadPdfForPreviewEditing(file) {
  const token = ++pdfPreviewRenderToken;
  pdfPreviewBusy = true;
  pdfPreviewEditFile = undefined;
  pdfPreviewAnnotations = [];
  pdfPreviewDocument?.destroy();
  pdfPreviewDocument = undefined;
  if (pdfPreviewLoadingTask) {
    await pdfPreviewLoadingTask.destroy();
    pdfPreviewLoadingTask = undefined;
  }
  pdfPreviewEditPages.replaceChildren();
  pdfPreviewEditPage.replaceChildren(new Option("Loading pages…", ""));
  pdfPreviewEditPage.disabled = true;
  pdfPreviewEditFileName.textContent = file.name;
  pdfPreviewEditInfo.textContent = `${formatPdfEditBytes(file.size)} · Preparing page previews…`;
  pdfPreviewEditStatus.classList.remove("is-success", "is-warning");
  pdfPreviewEditStatus.textContent = "Rendering your PDF locally…";
  updatePdfPreviewEditControls();

  try {
    const pdfjs = await loadPdfEditJs();
    if (token !== pdfPreviewRenderToken) return;
    pdfPreviewLoadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
    const source = await pdfPreviewLoadingTask.promise;
    if (token !== pdfPreviewRenderToken) {
      await source.destroy();
      return;
    }
    if (source.numPages > 100) {
      await source.destroy();
      throw new Error("The preview editor supports PDFs up to 100 pages. Use the existing batch PDF tools for larger files.");
    }
    pdfPreviewDocument = source;
    pdfPreviewEditPage.replaceChildren();
    for (let pageNumber = 1; pageNumber <= source.numPages; pageNumber += 1) {
      const option = new Option(`Page ${pageNumber}`, String(pageNumber));
      pdfPreviewEditPage.append(option);
    }
    pdfPreviewEditPage.disabled = false;
    pdfPreviewEditAdd.disabled = false;
    pdfPreviewEditPage.addEventListener("change", updatePdfPreviewEditControls);
    for (let pageNumber = 1; pageNumber <= source.numPages; pageNumber += 1) {
      if (token !== pdfPreviewRenderToken) return;
      pdfPreviewEditStatus.textContent = `Rendering page ${pageNumber} of ${source.numPages}…`;
      await renderPdfEditPage(source, pageNumber, token);
    }
    if (token !== pdfPreviewRenderToken) return;
    pdfPreviewEditFile = file;
    pdfPreviewEditName.value = safePdfEditName(file.name.replace(/\.pdf$/i, ""));
    pdfPreviewEditInfo.textContent =
      `${source.numPages} page${source.numPages === 1 ? "" : "s"} · ${formatPdfEditBytes(file.size)} · Original stays unchanged.`;
    pdfPreviewEditStatus.textContent = "Preview ready. Add text, then click a text box to edit it or drag its handle to reposition it.";
  } catch (error) {
    if (token !== pdfPreviewRenderToken) return;
    pdfPreviewEditPages.replaceChildren();
    pdfPreviewEditPage.replaceChildren(new Option("Choose PDF first", ""));
    pdfPreviewEditPage.disabled = true;
    pdfPreviewEditAdd.disabled = true;
    pdfPreviewEditStatus.textContent = `Could not preview this PDF: ${error.message}`;
    pdfPreviewEditStatus.classList.add("is-warning");
  } finally {
    if (token === pdfPreviewRenderToken) {
      pdfPreviewBusy = false;
      updatePdfPreviewEditControls();
    }
  }
}

async function renderPdfEditPage(source, pageNumber, token) {
  const page = await source.getPage(pageNumber);
  if (token !== pdfPreviewRenderToken) return;
  const initialViewport = page.getViewport({ scale: 1 });
  const scale = Math.min(1.2, 820 / initialViewport.width);
  const viewport = page.getViewport({ scale });
  const wrapper = document.createElement("section");
  wrapper.className = "pdf-edit-page";
  wrapper.dataset.pageNumber = String(pageNumber);
  wrapper.dataset.pageWidth = String(initialViewport.width);
  wrapper.dataset.pageHeight = String(initialViewport.height);
  wrapper.setAttribute("aria-label", `Page ${pageNumber} preview`);
  const canvas = document.createElement("canvas");
  canvas.className = "pdf-edit-canvas";
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  canvas.style.aspectRatio = `${initialViewport.width} / ${initialViewport.height}`;
  const overlay = document.createElement("div");
  overlay.className = "pdf-edit-overlay";
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error(`Could not prepare page ${pageNumber} for preview.`);
  wrapper.append(canvas, overlay);
  pdfPreviewEditPages.append(wrapper);
  await page.render({ canvasContext: context, viewport }).promise;
  if (token !== pdfPreviewRenderToken) return;
  renderPdfPreviewAnnotations(pageNumber);
  page.cleanup();
}

function addPdfPreviewAnnotation() {
  if (!pdfPreviewDocument || pdfPreviewEditAdd.disabled) return;
  const text = pdfPreviewEditText.value.trim();
  if (!text) {
    pdfPreviewEditText.focus();
    pdfPreviewEditStatus.textContent = "Type the text you want to add before adding it to the preview.";
    return;
  }
  const annotation = {
    id: crypto.randomUUID(),
    page: Number(pdfPreviewEditPage.value),
    text,
    size: Number(pdfPreviewEditSize.value),
    align: pdfPreviewEditAlign.value,
    color: pdfPreviewEditColor.value,
    x: 0.1,
    y: 0.1
  };
  if (!Number.isInteger(annotation.page) || !pdfPreviewEditPages.querySelector(
    `.pdf-edit-page[data-page-number="${annotation.page}"]`)) {
    pdfPreviewEditStatus.textContent = "Select a page that is visible in the preview.";
    return;
  }
  pdfPreviewAnnotations.push(annotation);
  renderPdfPreviewAnnotations(annotation.page);
  pdfPreviewEditText.value = "";
  pdfPreviewEditStatus.classList.remove("is-warning");
  pdfPreviewEditStatus.textContent =
    "Text added. Edit it directly in the preview or drag its handle to reposition it.";
  updatePdfPreviewEditControls();
}

function renderPdfPreviewAnnotations(pageNumber) {
  const wrapper = pdfPreviewEditPages.querySelector(
    `.pdf-edit-page[data-page-number="${pageNumber}"]`);
  if (!wrapper) return;
  const overlay = wrapper.querySelector(".pdf-edit-overlay");
  overlay.replaceChildren();
  pdfPreviewAnnotations.filter((item) => item.page === pageNumber).forEach((annotation) => {
    const box = document.createElement("div");
    box.className = "pdf-edit-text-box";
    box.dataset.annotationId = annotation.id;
    box.style.left = `${annotation.x * 100}%`;
    box.style.top = `${annotation.y * 100}%`;
    box.style.fontSize = `${annotation.size}px`;
    box.style.color = annotation.color;
    box.style.textAlign = annotation.align;
    box.style.width = "80%";
    const handle = document.createElement("button");
    handle.type = "button";
    handle.className = "pdf-edit-text-handle";
    handle.textContent = "Drag to move";
    handle.setAttribute("aria-label", `Move text on page ${pageNumber}`);
    const editor = document.createElement("div");
    editor.className = "pdf-edit-text-content";
    editor.contentEditable = "plaintext-only";
    editor.setAttribute("role", "textbox");
    editor.setAttribute("aria-label", `Text on page ${pageNumber}`);
    editor.textContent = annotation.text;
    editor.spellcheck = true;
    editor.addEventListener("input", () => {
      annotation.text = editor.textContent.slice(0, 500);
      editor.textContent = annotation.text;
      updatePdfPreviewEditControls();
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "pdf-edit-text-remove";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      pdfPreviewAnnotations = pdfPreviewAnnotations.filter((item) => item.id !== annotation.id);
      renderPdfPreviewAnnotations(pageNumber);
      updatePdfPreviewEditControls();
      pdfPreviewEditStatus.textContent = "Text removed from the preview.";
    });
    handle.addEventListener("pointerdown", (event) => startPdfAnnotationDrag(event, annotation, wrapper));
    box.append(handle, editor, remove);
    overlay.append(box);
  });
}

function startPdfAnnotationDrag(event, annotation, wrapper) {
  if (event.button !== 0) return;
  event.preventDefault();
  const bounds = wrapper.getBoundingClientRect();
  const move = (moveEvent) => {
    annotation.x = Math.min(0.9, Math.max(0, (moveEvent.clientX - bounds.left) / bounds.width));
    annotation.y = Math.min(0.94, Math.max(0, (moveEvent.clientY - bounds.top) / bounds.height));
    const box = wrapper.querySelector(`[data-annotation-id="${annotation.id}"]`);
    if (box) {
      box.style.left = `${annotation.x * 100}%`;
      box.style.top = `${annotation.y * 100}%`;
    }
  };
  const finish = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", finish);
    window.removeEventListener("pointercancel", finish);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", finish, { once: true });
  window.addEventListener("pointercancel", finish, { once: true });
}

function updatePdfPreviewEditControls() {
  const canAdd = Boolean(pdfPreviewDocument && pdfPreviewEditPage.value
    && pdfPreviewEditText.value.trim() && !pdfPreviewBusy);
  pdfPreviewEditAdd.disabled = !canAdd;
  pdfPreviewEditExport.disabled = !pdfPreviewEditFile || !pdfPreviewAnnotations.length
    || pdfPreviewBusy || pdfPreviewAnnotations.every((item) => !item.text.trim());
}

async function exportEditedPdfPreview() {
  if (!pdfPreviewEditFile || !pdfPreviewAnnotations.length || pdfPreviewBusy) return;
  pdfPreviewBusy = true;
  pdfPreviewEditExport.disabled = true;
  pdfPreviewEditAdd.disabled = true;
  pdfPreviewEditStatus.classList.remove("is-success", "is-warning");
  pdfPreviewEditStatus.textContent = "Adding preview edits to a copy of your PDF…";
  try {
    const { PDFDocument, StandardFonts, rgb } = await loadPdfEditLib();
    const output = await PDFDocument.load(await pdfPreviewEditFile.arrayBuffer());
    const pages = output.getPages();
    const font = await output.embedFont(StandardFonts.Helvetica);
    const colorCache = new Map();
    for (const [index, annotation] of pdfPreviewAnnotations.entries()) {
      if (!annotation.text.trim()) continue;
      const page = pages[annotation.page - 1];
      if (!page) throw new Error(`Page ${annotation.page} no longer exists.`);
      const { width, height } = page.getSize();
      const boxWidth = width * 0.8;
      const left = Math.min(width - boxWidth, Math.max(0, annotation.x * width));
      const top = Math.min(height - 8, Math.max(annotation.size, annotation.y * height));
      const lines = wrapPdfAnnotation(annotation.text, font, annotation.size, boxWidth - 8);
      const lineHeight = annotation.size * 1.25;
      const hex = annotation.color.replace("#", "");
      if (!colorCache.has(hex)) {
        colorCache.set(hex, rgb(
          Number.parseInt(hex.slice(0, 2), 16) / 255,
          Number.parseInt(hex.slice(2, 4), 16) / 255,
          Number.parseInt(hex.slice(4, 6), 16) / 255
        ));
      }
      lines.forEach((line, lineIndex) => {
        const textWidth = font.widthOfTextAtSize(line, annotation.size);
        const available = boxWidth - 8;
        const x = annotation.align === "right" ? left + available - textWidth
          : annotation.align === "center" ? left + (available - textWidth) / 2
            : left + 4;
        const y = Math.max(4, height - top - annotation.size - lineIndex * lineHeight);
        const options = {
          x, y, size: annotation.size, font, color: colorCache.get(hex),
          maxWidth: available
        };
        if (annotation.align === "justify" && lineIndex < lines.length - 1 && line.includes(" ")) {
          options.wordBreaks = [" "];
        }
        page.drawText(line, options);
      });
      pdfPreviewEditStatus.textContent =
        `Applying text edit ${index + 1} of ${pdfPreviewAnnotations.length}…`;
    }
    const blob = new Blob([await output.save()], { type: "application/pdf" });
    const filename = `${safePdfEditName(pdfPreviewEditName.value)}.pdf`;
    downloadPdfEditBlob(blob, filename);
    pdfPreviewEditStatus.classList.add("is-success");
    pdfPreviewEditStatus.textContent =
      `Downloaded ${filename}. The original PDF is unchanged; added text remains selectable.`;
  } catch (error) {
    pdfPreviewEditStatus.classList.add("is-warning");
    pdfPreviewEditStatus.textContent = `Could not export edited PDF: ${error.message}`;
  } finally {
    pdfPreviewBusy = false;
    updatePdfPreviewEditControls();
  }
}

function wrapPdfAnnotation(text, font, size, maxWidth) {
  const output = [];
  for (const paragraph of text.split(/\r?\n/)) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      output.push("");
      continue;
    }
    let line = "";
    for (const word of words) {
      const pieces = splitPdfEditWord(word, font, size, maxWidth);
      for (const piece of pieces) {
        const candidate = line ? `${line} ${piece}` : piece;
        if (line && font.widthOfTextAtSize(candidate, size) > maxWidth) {
          output.push(line);
          line = piece;
        } else {
          line = candidate;
        }
      }
    }
    if (line) output.push(line);
  }
  return output.length ? output : [""];
}

function splitPdfEditWord(word, font, size, maxWidth) {
  if (font.widthOfTextAtSize(word, size) <= maxWidth) return [word];
  const pieces = [];
  let piece = "";
  for (const character of word) {
    if (piece && font.widthOfTextAtSize(piece + character, size) > maxWidth) {
      pieces.push(piece);
      piece = character;
    } else {
      piece += character;
    }
  }
  if (piece) pieces.push(piece);
  return pieces;
}

async function loadPdfEditJs() {
  if (!pdfPreviewPdfJsPromise) {
    pdfPreviewPdfJsPromise = import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs")
      .then((pdfjs) => {
        pdfjs.GlobalWorkerOptions.workerSrc =
          "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";
        return pdfjs;
      }).catch((error) => {
        pdfPreviewPdfJsPromise = undefined;
        throw error;
      });
  }
  return pdfPreviewPdfJsPromise;
}

async function loadPdfEditLib() {
  if (window.PDFLib) return window.PDFLib;
  if (!pdfPreviewPdfLibPromise) {
    pdfPreviewPdfLibPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";
      script.onload = () => window.PDFLib
        ? resolve(window.PDFLib)
        : reject(new Error("PDF library loaded without its API."));
      script.onerror = () => reject(new Error("Could not load the PDF library. Check your connection."));
      document.head.append(script);
    }).catch((error) => {
      pdfPreviewPdfLibPromise = undefined;
      throw error;
    });
  }
  return pdfPreviewPdfLibPromise;
}

function safePdfEditName(value) {
  const safe = String(value || "").replace(/\.pdf$/i, "").trim()
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-")
    .replace(/[. ]+$/g, "").slice(0, 100);
  return safe || "edited-document";
}

function formatPdfEditBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function downloadPdfEditBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

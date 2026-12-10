"use strict";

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

const pdfPreviewLineHeight = 1.25;
let pdfPreviewSession;

pdfPreviewEditAdd.addEventListener("click", addPdfPreviewAnnotation);
pdfPreviewEditText.addEventListener("input", updatePdfPreviewEditControls);
pdfPreviewEditPage.addEventListener("change", () => {
  if (pdfPreviewSession?.source) {
    renderPdfEditPage(pdfPreviewSession, Number(pdfPreviewEditPage.value));
  }
});
pdfPreviewEditExport.addEventListener("click", exportEditedPdfPreview);

function setPdfPreviewStatus(message, state) {
  pdfPreviewEditStatus.textContent = message;
  pdfPreviewEditStatus.classList.toggle("is-success", state === "success");
  pdfPreviewEditStatus.classList.toggle("is-warning", state === "warning");
}

async function loadPdfForPreviewEditing(file) {
  if (file && file === pdfPreviewSession?.file) return;
  const previous = pdfPreviewSession;
  pdfPreviewSession = file ? { file, annotations: [], formEdits: new Map() } : undefined;
  const session = pdfPreviewSession;
  previous?.preview?.renderTask?.cancel();
  previous?.loadingTask?.destroy().catch(() => {});
  pdfPreviewEditPages.replaceChildren();
  pdfPreviewEditPage.replaceChildren(new Option(file ? "Loading pages…" : "Choose PDF first", ""));
  pdfPreviewEditPage.disabled = true;
  pdfPreviewEditText.value = "";
  pdfPreviewEditName.value = file ? safePdfOutputName(file.name, "edited-document") : "edited-document";
  pdfPreviewEditInfo.textContent = file ? formatPdfToolBytes(file.size) : "";
  setPdfPreviewStatus(file ? "Opening your PDF…" : "");
  updatePdfPreviewEditControls();
  if (!session) return;

  try {
    const [pdfjs, bytes] = await Promise.all([loadPdfJsForTools(), file.arrayBuffer()]);
    if (pdfPreviewSession !== session) return;
    session.loadingTask = pdfjs.getDocument({ data: new Uint8Array(bytes) });
    session.source = await session.loadingTask.promise;
    if (pdfPreviewSession !== session) return;
    const pageCount = session.source.numPages;
    pdfPreviewEditPage.replaceChildren();
    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      pdfPreviewEditPage.add(new Option(`Page ${pageNumber}`, String(pageNumber)));
    }
    pdfPreviewEditPage.disabled = false;
    pdfPreviewEditInfo.textContent =
      `${pageCount} page${pageCount === 1 ? "" : "s"} · ${formatPdfToolBytes(file.size)}`;
    await renderPdfEditPage(session, 1);
  } catch (error) {
    if (pdfPreviewSession !== session) return;
    pdfPreviewSession = undefined;
    session.loadingTask?.destroy().catch(() => {});
    pdfPreviewEditPage.replaceChildren(new Option("Choose PDF first", ""));
    pdfPreviewEditPage.disabled = true;
    updatePdfPreviewEditControls();
    setPdfPreviewStatus(`Could not open this PDF. ${pdfToolErrorMessage(error)}`, "warning");
  }
}

async function renderPdfEditPage(session, pageNumber) {
  session.preview?.renderTask?.cancel();
  const preview = { pageNumber };
  session.preview = preview;
  const isCurrent = () => pdfPreviewSession === session && session.preview === preview;
  pdfPreviewEditPages.replaceChildren();
  setPdfPreviewStatus(`Rendering page ${pageNumber} of ${session.source.numPages}…`);
  updatePdfPreviewEditControls();

  let page;
  try {
    page = await session.source.getPage(pageNumber);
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
    wrapper.append(canvas, overlay);
    const canvasContext = canvas.getContext("2d", { alpha: false });
    if (!canvasContext) throw new Error("Canvas is unavailable in this browser.");
    preview.renderTask = page.render({ canvasContext, viewport: renderViewport });
    const [, fields] = await Promise.all([
      preview.renderTask.promise,
      page.getAnnotations({ intent: "display" })
    ]);
    if (!isCurrent()) return;
    preview.viewport = viewport;
    preview.userUnit = page.userUnit;
    preview.overlay = overlay;
    const fieldCount = renderPdfPreviewFormFields(session, preview, fields);
    pdfPreviewEditPages.replaceChildren(wrapper);
    for (const annotation of session.annotations) {
      if (annotation.pageNumber === pageNumber) renderPdfPreviewAnnotation(session, preview, annotation);
    }
    setPdfPreviewStatus(fieldCount
      ? "Click a highlighted form field to fill it, or add a text box to the page."
      : "");
  } catch (error) {
    if (isCurrent()) {
      setPdfPreviewStatus(`Could not render page ${pageNumber}. ${pdfToolErrorMessage(error)}`, "warning");
    }
  } finally {
    page?.cleanup();
    if (isCurrent()) updatePdfPreviewEditControls();
  }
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
      updatePdfPreviewEditControls();
    });
    overlay.append(input);
  }
  return textFields.length;
}

function addPdfPreviewAnnotation() {
  const session = pdfPreviewSession;
  const preview = session?.preview;
  if (!preview?.overlay || pdfPreviewEditAdd.disabled) return;
  const samePageCount = session.annotations.filter((item) => item.pageNumber === preview.pageNumber).length;
  const annotation = {
    pageNumber: preview.pageNumber,
    viewport: preview.viewport,
    userUnit: preview.userUnit,
    text: pdfPreviewEditText.value.trim(),
    size: Number(pdfPreviewEditSize.value),
    align: pdfPreviewEditAlign.value,
    color: pdfPreviewEditColor.value,
    x: 0.1,
    y: 0.1 + (samePageCount % 9) * 0.07
  };
  session.annotations.push(annotation);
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
    updatePdfPreviewEditControls();
  });
  remove.addEventListener("click", () => {
    session.annotations = session.annotations.filter((item) => item !== annotation);
    box.remove();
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
  handle.addEventListener("pointermove", move);
  handle.addEventListener("lostpointercapture", () => handle.removeEventListener("pointermove", move), { once: true });
}

function updatePdfPreviewEditControls() {
  const session = pdfPreviewSession;
  pdfPreviewEditAdd.disabled = !session?.preview?.overlay || !pdfPreviewEditText.value.trim();
  pdfPreviewEditExport.disabled = !session?.source || session.exporting
    || !(session.formEdits.size || session.annotations.some(({ text }) => text.trim()));
}

async function exportEditedPdfPreview() {
  const session = pdfPreviewSession;
  if (pdfPreviewEditExport.disabled || !session) return;
  const annotations = session.annotations.filter(({ text }) => text.trim()).map((annotation) => ({ ...annotation }));
  const formEdits = new Map(session.formEdits);
  const filename = `${safePdfOutputName(pdfPreviewEditName.value, "edited-document")}.pdf`;
  session.exporting = true;
  updatePdfPreviewEditControls();
  setPdfPreviewStatus("Saving preview edits…");
  try {
    const { PDFDocument, StandardFonts, degrees, rgb } = await loadPdfLib();
    const output = await PDFDocument.load(await session.file.arrayBuffer());
    if (formEdits.size) {
      const form = output.getForm();
      for (const [name, value] of formEdits) form.getTextField(name).setText(value);
      form.updateFieldAppearances();
    }
    if (annotations.length) {
      const font = await output.embedFont(StandardFonts.Helvetica);
      const pages = output.getPages();
      for (const annotation of annotations) {
        const page = pages[annotation.pageNumber - 1];
        drawPdfPreviewAnnotation(annotation, page, font, degrees, rgb);
      }
    }
    const blob = new Blob([await output.save({ updateFieldAppearances: false })], { type: "application/pdf" });
    if (pdfPreviewSession !== session) return;
    downloadPdfToolBlob(blob, filename);
    setPdfPreviewStatus(`Downloaded ${filename}.`, "success");
  } catch (error) {
    if (pdfPreviewSession === session) {
      setPdfPreviewStatus(`Could not export the edited PDF. ${pdfToolErrorMessage(error)}`, "warning");
    }
  } finally {
    session.exporting = false;
    if (pdfPreviewSession === session) updatePdfPreviewEditControls();
  }
}

function drawPdfPreviewAnnotation(annotation, page, font, degrees, rgb) {
  const { viewport, userUnit, text, size, align } = annotation;
  const width = Math.min(0.8, 1 - annotation.x) * viewport.width / userUnit;
  const left = annotation.x * viewport.width;
  const lines = wrapPdfAnnotation(text, font, size, width);
  const lineHeight = size * pdfPreviewLineHeight;
  const contentHeight = lines.length * lineHeight * userUnit;
  if (contentHeight > viewport.height) {
    throw new Error(`Text on page ${annotation.pageNumber} is too tall for the page. Move the text box to the left to make it wider, or shorten its text.`);
  }
  const top = Math.min(annotation.y * viewport.height, viewport.height - contentHeight);
  const ascent = font.heightAtSize(size, { descender: false });
  const fontHeight = font.heightAtSize(size);
  const firstBaseline = ascent + (lineHeight - fontHeight) / 2;
  const channels = annotation.color.slice(1).match(/../g).map((hex) => Number.parseInt(hex, 16) / 255);
  const options = { size, font, color: rgb(...channels), rotate: degrees(viewport.rotation) };
  for (const [index, line] of lines.entries()) {
    if (!line.text) continue;
    const remaining = width - font.widthOfTextAtSize(line.text, size);
    const offset = align === "center" ? remaining / 2 : align === "right" ? remaining : 0;
    const baseline = top + (firstBaseline + index * lineHeight) * userUnit;
    if (align === "justify" && line.wrapped && line.text.includes(" ")) {
      const words = line.text.split(" ");
      const gap = font.widthOfTextAtSize(" ", size) + remaining / (words.length - 1);
      let position = left;
      for (const word of words) {
        const [x, y] = viewport.convertToPdfPoint(position, baseline);
        page.drawText(word, { ...options, x, y });
        position += (font.widthOfTextAtSize(word, size) + gap) * userUnit;
      }
    } else {
      const [x, y] = viewport.convertToPdfPoint(left + offset * userUnit, baseline);
      page.drawText(line.text, { ...options, x, y });
    }
  }
}

function wrapPdfAnnotation(text, font, size, maxWidth) {
  const output = [];
  const measure = (value) => font.widthOfTextAtSize(value, size);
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

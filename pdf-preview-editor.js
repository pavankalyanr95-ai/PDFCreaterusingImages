"use strict";

const pdfPreviewEditInfo = document.querySelector("#pdf-preview-edit-info");
const pdfPreviewEditText = document.querySelector("#pdf-preview-edit-text");
const pdfPreviewEditPage = document.querySelector("#pdf-preview-edit-page");
const pdfPreviewEditSize = document.querySelector("#pdf-preview-edit-size");
const pdfPreviewEditAlign = document.querySelector("#pdf-preview-edit-align");
const pdfPreviewEditColor = document.querySelector("#pdf-preview-edit-color");
const pdfPreviewFontManager = document.querySelector('[data-font-target="pdf-preview-edit-pages"]');
const pdfPreviewEditAdd = document.querySelector("#pdf-preview-edit-add");
const pdfPreviewEditOriginal = document.querySelector("#pdf-preview-edit-original");
const pdfPreviewEditReplacement = document.querySelector("#pdf-preview-edit-replacement");
const pdfPreviewEditReplace = document.querySelector("#pdf-preview-edit-replace");
const pdfPreviewEditClear = document.querySelector("#pdf-preview-edit-clear");
const pdfPreviewEditPages = document.querySelector("#pdf-preview-edit-pages");
const pdfPreviewEditAll = document.querySelector("#pdf-preview-edit-all");
const pdfPreviewTextListSearch = document.querySelector("#pdf-preview-text-list-search");
const pdfPreviewTextList = document.querySelector("#pdf-preview-text-list");
const pdfPreviewTextListSummary = document.querySelector("#pdf-preview-text-list-summary");
const pdfPreviewEditName = document.querySelector("#pdf-preview-edit-name");
const pdfPreviewEditExport = document.querySelector("#pdf-preview-edit-export");
const pdfPreviewEditStatus = document.querySelector("#pdf-preview-edit-status");

const pdfPreviewLineHeight = 1.25;
let pdfPreviewFontSequence = 0;
let pdfPreviewSession;

pdfPreviewEditAdd.addEventListener("click", addPdfPreviewAnnotation);
pdfPreviewEditText.addEventListener("input", updatePdfPreviewEditControls);
pdfPreviewEditReplacement.addEventListener("input", updatePdfPreviewEditControls);
pdfPreviewTextListSearch.addEventListener("input", filterPdfPreviewTextList);
pdfPreviewEditReplace.addEventListener("click", applyPdfPreviewReplacement);
pdfPreviewEditClear.addEventListener("click", clearPdfPreviewSelection);
pdfPreviewEditAll.addEventListener("click", togglePdfPreviewInlineEditing);
pdfPreviewEditPage.addEventListener("change", () => {
  if (pdfPreviewSession?.source) {
    clearPdfPreviewSelection();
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
  pdfPreviewSession = file
    ? {
      file,
      annotations: [],
      replacements: [],
      formEdits: new Map(),
      inlineTextEditing: false,
      sourceFonts: new Map(),
      sourceFontFaces: new Set(),
      fontWarnings: new Set()
    }
    : undefined;
  const session = pdfPreviewSession;
  previous?.preview?.renderTask?.cancel();
  releasePdfSourceFontFaces(previous);
  previous?.loadingTask?.destroy().catch(() => {});
  pdfPreviewEditPages.replaceChildren();
  pdfPreviewEditPage.replaceChildren(new Option(file ? "Loading pages…" : "Choose PDF first", ""));
  pdfPreviewEditPage.disabled = true;
  pdfPreviewEditText.value = "";
  pdfPreviewEditOriginal.value = "";
  pdfPreviewEditReplacement.value = "";
  pdfPreviewEditName.value = file ? safePdfOutputName(file.name, "edited-document") : "edited-document";
  pdfPreviewEditInfo.textContent = file ? formatPdfToolBytes(file.size) : "";
  setPdfPreviewStatus(file ? "Opening your PDF…" : "");
  updatePdfPreviewEditControls();
  if (!session) return;

  try {
    const [pdfjs, bytes] = await Promise.all([loadPdfJsForTools(), file.arrayBuffer()]);
    if (pdfPreviewSession !== session) return;
    session.loadingTask = pdfjs.getDocument({
      data: new Uint8Array(bytes),
      fontExtraProperties: true
    });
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
    const fieldCount = renderPdfPreviewFormFields(session, preview, fields);
    pdfPreviewEditPages.replaceChildren(wrapper);
    for (const replacement of session.replacements) {
      if (!session.inlineTextEditing && replacement.pageNumber === pageNumber) {
        renderPdfPreviewReplacement(preview, replacement);
      }
    }
    for (const annotation of session.annotations) {
      if (annotation.pageNumber === pageNumber) renderPdfPreviewAnnotation(session, preview, annotation);
    }
    const instructions = session.inlineTextEditing
      ? "Edit selectable text directly on this page. Choose another page to continue."
      : "Click text on the page to select it for replacement, or add a text box.";
    const warnings = [...(session.fontWarnings ?? [])];
    const selectableCount = preview.textItems?.length ?? 0;
    const noTextNotice = selectableCount === 0
      ? "No editable text was detected on this page. It may use unsupported text positioning, or be image-only."
      : "";
    setPdfPreviewStatus([
      noTextNotice,
      session.inlineTextEditing
        ? "Edit selectable text directly on this page. Choose another page to continue."
        : "Click text on the page to select it for replacement, or add a text box.",
      warnings.length ? "Some embedded fonts could not be loaded; similar system fonts are being used for those lines." : ""
    ].filter(Boolean).join(" "), warnings.length || !selectableCount ? "warning" : undefined);
  } catch (error) {
    if (isCurrent()) {
      setPdfPreviewStatus(`Could not render page ${pageNumber}. ${pdfToolErrorMessage(error)}`, "warning");
    }
  } finally {
    page?.cleanup();
    if (isCurrent()) updatePdfPreviewEditControls();
  }
}

async function renderPdfPreviewTextTargets(session, preview, textContent) {
  const { viewport, overlay, pageNumber } = preview;
  preview.textItems = [];
  if (viewport.rotation !== 0) return;
  const fontIds = [...new Set(textContent.items
    .filter((item) => typeof item.str === "string" && item.str.trim())
    .map((item) => item.fontName))];
  const sourceFonts = new Map(await Promise.all(fontIds.map(async (fontId) => [
    fontId,
    await loadPdfPreviewSourceFont(session, fontId)
  ])));
  for (const [index, item] of textContent.items.entries()) {
    if (typeof item.str !== "string" || !item.str.trim() || !item.width || !item.height) continue;
    const [, , c, d, x, y] = item.transform;
    const origin = viewport.convertToViewportPoint(x, y);
    const baselineEnd = viewport.convertToViewportPoint(x + item.width, y);
    const angle = Math.atan2(baselineEnd[1] - origin[1], baselineEnd[0] - origin[0]);
    if (Math.abs(angle) > 0.02) continue;
    const fontSize = Math.hypot(c, d);
    const style = textContent.styles[item.fontName] ?? {};
    const sourceAppearance = sourceFonts.get(item.fontName);
    const sourceFont = sourceAppearance?.font;
    const sourceFontName = sourceFont?.name ?? item.fontName;
    const sourceFontStyle = `${sourceFontName} ${item.fontName} ${style.fontFamily ?? ""}`;
    const ascent = Number.isFinite(style.ascent) ? style.ascent : 0.8;
    const descent = Number.isFinite(style.descent) ? Math.abs(style.descent) : 0.2;
    const top = viewport.convertToViewportPoint(x, y + fontSize * ascent);
    const bottom = viewport.convertToViewportPoint(x, y - fontSize * descent);
    const width = Math.hypot(baselineEnd[0] - origin[0], baselineEnd[1] - origin[1]);
    const height = Math.hypot(bottom[0] - top[0], bottom[1] - top[1]);
    if (width <= 0 || fontSize <= 0) continue;
    const left = Math.max(0, Math.min(origin[0], baselineEnd[0]));
    const targetTop = Math.max(0, Math.min(top[1], bottom[1]));
    const right = Math.min(viewport.width, Math.max(origin[0], baselineEnd[0]));
    const targetBottom = Math.min(viewport.height, Math.max(top[1], bottom[1]));
    if (right <= left || targetBottom <= targetTop) continue;
    const textId = `${pageNumber}:${index}`;
    const textItem = {
      id: textId,
      pageNumber,
      originalText: item.str,
      x: left,
      y: targetTop,
      width: right - left,
      height: targetBottom - targetTop,
      pdfX: x,
      pdfY: y,
      pdfWidth: item.width,
      pdfFontSize: fontSize,
      ascent,
      descent,
      fontName: sourceFontName,
      sourceFontName,
      catalogFontFamily: KaiFontManager.resolveFontFamily(sourceFontName),
      fontFamily: sourceAppearance?.family
        ? JSON.stringify(sourceAppearance.family)
        : getPdfPreviewFontFamily(sourceFontName, style.fontFamily),
      sourceFontBytes: sourceAppearance?.bytes,
      fontWeight: sourceAppearance?.bold || sourceFont?.bold
        || /bold|black|demi|semibold/i.test(sourceFontStyle) ? "bold" : "normal",
      fontStyle: sourceAppearance?.italic || sourceFont?.italic
        || /italic|oblique/i.test(sourceFontStyle) ? "italic" : "normal",
      viewport,
      userUnit: preview.userUnit
    };
    preview.textItems.push(textItem);
    if (session.inlineTextEditing) {
      renderPdfPreviewInlineText(session, preview, textItem);
      continue;
    }
    const target = document.createElement("button");
    target.type = "button";
    target.className = "pdf-edit-text-target";
    target.dataset.textId = textId;
    const hitLeft = Math.max(0, left - 3);
    const hitTop = Math.max(0, targetTop - 4);
    const hitRight = Math.min(viewport.width, right + 3);
    const hitBottom = Math.min(viewport.height, targetBottom + 4);
    target.style.left = `${hitLeft / viewport.width * 100}%`;
    target.style.top = `${hitTop / viewport.height * 100}%`;
    target.style.width = `${(hitRight - hitLeft) / viewport.width * 100}%`;
    target.style.height = `${(hitBottom - hitTop) / viewport.height * 100}%`;
    target.setAttribute("aria-label", `Select PDF text: ${item.str.slice(0, 100)}`);
    target.title = "Select this text to replace it";
    const replacement = session.replacements.find((entry) => entry.id === textId);
    if (replacement) target.classList.add("is-replaced");
    if (session.selectedText?.id === textId) target.classList.add("is-selected");
    target.addEventListener("click", () => selectPdfPreviewText({
      ...textItem
    }));
    overlay.append(target);
  }
  renderPdfPreviewTextList(preview);
}

function renderPdfPreviewTextList(preview) {
  const textItems = preview.textItems ?? [];
  pdfPreviewTextList.closest("details").open = true;
  pdfPreviewTextListSearch.value = "";
  pdfPreviewTextList.replaceChildren();
  pdfPreviewTextListSummary.textContent =
    `Select text from this page (${textItems.length} item${textItems.length === 1 ? "" : "s"})`;
  for (const item of textItems) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pdf-edit-text-list-item";
    button.dataset.textId = item.id;
    button.textContent = item.originalText.replace(/\s+/g, " ").trim().slice(0, 180);
    button.title = "Load this line into the editor";
    if (pdfPreviewSession?.selectedText?.id === item.id) button.classList.add("is-selected");
    button.addEventListener("click", () => selectPdfPreviewText({ ...item }));
    pdfPreviewTextList.append(button);
  }
}

function filterPdfPreviewTextList() {
  const query = pdfPreviewTextListSearch.value.trim().toLocaleLowerCase();
  for (const button of pdfPreviewTextList.querySelectorAll(".pdf-edit-text-list-item")) {
    button.hidden = query && !button.textContent.toLocaleLowerCase().includes(query);
  }
}

function selectPdfPreviewTextAtPoint(session, preview, event) {
  if (event.target.closest(".pdf-edit-text-target, .pdf-edit-inline-text, .pdf-edit-form-field, .pdf-edit-text-box")) return;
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

function renderPdfPreviewInlineText(session, preview, textItem) {
  const replacement = session.replacements.find((item) => item.id === textItem.id);
  const editor = document.createElement("div");
  editor.className = "pdf-edit-inline-text";
  editor.contentEditable = "plaintext-only";
  editor.setAttribute("role", "textbox");
  editor.setAttribute("aria-label", `Edit page ${textItem.pageNumber} text: ${textItem.originalText.slice(0, 100)}`);
  editor.setAttribute("aria-multiline", "false");
  editor.spellcheck = false;
  editor.dataset.textId = textItem.id;
  editor.style.left = `${textItem.x / preview.viewport.width * 100}%`;
  editor.style.top = `${textItem.y / preview.viewport.height * 100}%`;
  editor.style.width = `${textItem.width / preview.viewport.width * 100}%`;
  editor.style.height = `${textItem.height / preview.viewport.height * 100}%`;
  editor.style.fontSize = `${textItem.pdfFontSize * textItem.userUnit / preview.viewport.width * 100}cqw`;
  editor.style.fontFamily = textItem.fontFamily;
  editor.style.fontWeight = textItem.fontWeight;
  editor.style.fontStyle = textItem.fontStyle;
  editor.textContent = replacement?.text ?? textItem.originalText;
  editor.addEventListener("keydown", (event) => {
    if (event.key === "Enter") event.preventDefault();
  });
  editor.addEventListener("input", () => {
    const text = editor.textContent.replace(/[\r\n]+/g, " ");
    if (text !== editor.textContent) editor.textContent = text;
    const existing = session.replacements.findIndex((item) => item.id === textItem.id);
    if (text === textItem.originalText) {
      if (existing >= 0) session.replacements.splice(existing, 1);
    } else {
      const replacement = {
        ...textItem,
        text,
        size: Math.max(4, Math.min(72, Math.round(textItem.pdfFontSize / textItem.userUnit))),
        color: "#202033",
        align: "left"
      };
      if (existing < 0) session.replacements.push(replacement);
      else session.replacements[existing] = replacement;
    }
    editor.classList.toggle("is-edited", text !== textItem.originalText);
    updatePdfPreviewEditControls();
  });
  editor.addEventListener("focus", () => {
    session.selectedText = undefined;
    pdfPreviewEditOriginal.value = "";
    pdfPreviewEditReplacement.value = "";
    KaiFontManager.setSourceFont(
      pdfPreviewFontManager, textItem.sourceFontName, textItem.catalogFontFamily, textItem.fontWeight, textItem.fontStyle
    );
    updatePdfPreviewEditControls();
  });
  editor.classList.toggle("is-edited", Boolean(replacement));
  preview.overlay.append(editor);
}

function togglePdfPreviewInlineEditing() {
  const session = pdfPreviewSession;
  if (!session?.preview) return;
  session.inlineTextEditing = !session.inlineTextEditing;
  session.selectedText = undefined;
  pdfPreviewEditOriginal.value = "";
  pdfPreviewEditReplacement.value = "";
  pdfPreviewEditAll.textContent = session.inlineTextEditing ? "Done editing text" : "Edit all page text in place";
  renderPdfEditPage(session, session.preview.pageNumber);
}

function getPdfPreviewSourceFont(session, fontId) {
  const commonObjects = session.source?._transport?.commonObjs;
  if (!commonObjects?.has(fontId)) return Promise.resolve(undefined);
  return new Promise((resolve) => commonObjects.get(fontId, resolve));
}

async function loadPdfPreviewSourceFont(session, fontId) {
  if (session.sourceFonts.has(fontId)) return session.sourceFonts.get(fontId);
  const loading = (async () => {
    const font = await getPdfPreviewSourceFont(session, fontId);
    const bytes = getPdfPreviewFontBytes(font?.data);
    if (!font || !bytes) {
      return font ? { font } : undefined;
    }
    const fontStyle = `${font.name ?? ""} ${font.loadedName ?? ""}`;
    const bold = font.bold === true || /bold|black|demi|semibold/i.test(fontStyle);
    const italic = font.italic === true || /italic|oblique/i.test(fontStyle);
    if (bytes.byteLength > 16 * 1024 * 1024 || typeof FontFace !== "function") {
      session.fontWarnings.add(fontId);
      return { font, bold, italic };
    }
    const family = `KaiPdfSourceFont${++pdfPreviewFontSequence}`;
    const face = new FontFace(family, bytes, {
      weight: bold ? "700" : "400",
      style: italic ? "italic" : "normal"
    });
    await face.load();
    if (pdfPreviewSession !== session) return { font, bytes, bold, italic };
    document.fonts.add(face);
    session.sourceFontFaces.add(face);
    return { font, bytes, family, bold, italic };
  })();
  session.sourceFonts.set(fontId, loading);
  try {
    return await loading;
  } catch (error) {
    session.sourceFonts.delete(fontId);
    session.fontWarnings.add(fontId);
    return getPdfPreviewSourceFont(session, fontId).then((font) => font ? { font } : undefined);
  }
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

function selectPdfPreviewText(item) {
  const session = pdfPreviewSession;
  if (!session) return;
  pdfPreviewEditPages.querySelectorAll(".pdf-edit-text-target.is-selected")
    .forEach((target) => target.classList.remove("is-selected"));
  pdfPreviewTextList.querySelectorAll(".pdf-edit-text-list-item.is-selected")
    .forEach((target) => target.classList.remove("is-selected"));
  session.selectedText = item;
  KaiFontManager.setSourceFont(
    pdfPreviewFontManager, item.sourceFontName, item.catalogFontFamily, item.fontWeight, item.fontStyle
  );
  Array.from(pdfPreviewEditPages.querySelectorAll(".pdf-edit-text-target"))
    .find((target) => target.dataset.textId === item.id)?.classList.add("is-selected");
  Array.from(pdfPreviewTextList.querySelectorAll(".pdf-edit-text-list-item"))
    .find((target) => target.dataset.textId === item.id)?.classList.add("is-selected");
  const replacement = session.replacements.find((entry) => entry.id === item.id);
  pdfPreviewEditOriginal.value = item.originalText;
  pdfPreviewEditReplacement.value = replacement?.text ?? item.originalText;
  pdfPreviewEditSize.value = String(replacement?.size
    ?? Math.max(4, Math.min(72, Math.round(item.pdfFontSize / item.userUnit))));
  if (replacement) {
    pdfPreviewEditColor.value = replacement.color;
    pdfPreviewEditAlign.value = replacement.align;
  }
  pdfPreviewEditPage.value = String(item.pageNumber);
  updatePdfPreviewEditControls();
  setPdfPreviewStatus("Edit the selected text below, then apply the visual replacement.");
  if (session.inlineTextEditing) {
    const inlineEditor = Array.from(pdfPreviewEditPages.querySelectorAll(".pdf-edit-inline-text"))
      .find((editor) => editor.dataset.textId === item.id);
    if (inlineEditor) {
      inlineEditor.focus();
      const range = document.createRange();
      range.selectNodeContents(inlineEditor);
      const selection = document.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
    return;
  }
  pdfPreviewEditReplacement.focus();
  pdfPreviewEditReplacement.select();
}

async function applyPdfPreviewReplacement() {
  const session = pdfPreviewSession;
  const selected = session?.selectedText;
  if (!selected || pdfPreviewEditReplacement.value === selected.originalText) return;
  const fontSettings = KaiFontManager.getSettings(pdfPreviewFontManager);
  const familyChanged = fontSettings.modified.includes("family");
  const styleChanged = fontSettings.modified.some((name) => ["weight", "bold", "italic"].includes(name));
  try {
    if (familyChanged || styleChanged) {
      await KaiFontManager.loadFontForText(fontSettings, pdfPreviewEditReplacement.value);
    }
  } catch (error) {
    setPdfPreviewStatus(`Selected font could not load for the replacement. ${error.message}`, "warning");
    return;
  }
  if (pdfPreviewSession !== session || session.selectedText !== selected) return;
  const formattingChanged = fontSettings.modified.some((name) =>
    ["underline", "strike", "superscript", "subscript"].includes(name));
  const replacement = {
    ...selected,
    text: pdfPreviewEditReplacement.value,
    size: fontSettings.modified.includes("size") ? fontSettings.size : Number(pdfPreviewEditSize.value),
    color: fontSettings.modified.includes("color") ? fontSettings.color : pdfPreviewEditColor.value,
    letterSpacing: fontSettings.modified.includes("letterSpacing") ? fontSettings.letterSpacing : 0,
    align: pdfPreviewEditAlign.value,
    ...(familyChanged || styleChanged ? {
      fontSettings,
      fontName: fontSettings.family,
      fontFamily: JSON.stringify(fontSettings.family)
    } : {}),
    ...(styleChanged ? {
      fontWeight: fontSettings.weight >= 600 ? "bold" : "normal",
      fontStyle: fontSettings.italic ? "italic" : "normal"
    } : {}),
    ...(formattingChanged ? {
      underline: fontSettings.underline,
      strike: fontSettings.strike,
      superscript: fontSettings.superscript,
      subscript: fontSettings.subscript
    } : {})
  };
  const existing = session.replacements.findIndex((entry) => entry.id === selected.id);
  if (existing < 0) session.replacements.push(replacement);
  else session.replacements[existing] = replacement;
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
  setPdfPreviewStatus("Text replaced in the preview. The original PDF content remains underneath.", "warning");
}

function clearPdfPreviewSelection() {
  if (!pdfPreviewSession) return;
  pdfPreviewSession.selectedText = undefined;
  KaiFontManager.setSourceFont(pdfPreviewFontManager, "");
  pdfPreviewEditOriginal.value = "";
  pdfPreviewEditReplacement.value = "";
  pdfPreviewEditPages.querySelectorAll(".pdf-edit-text-target").forEach((target) => target.classList.remove("is-selected"));
  updatePdfPreviewEditControls();
  setPdfPreviewStatus("Text selection cleared.");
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
  patch.addEventListener("click", () => selectPdfPreviewText(replacement));
  patch.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    selectPdfPreviewText(replacement);
  });
  patch.textContent = replacement.text;
  preview.overlay.append(patch);
  const computedSize = Number.parseFloat(getComputedStyle(patch).fontSize);
  if (patch.scrollWidth > patch.clientWidth && patch.clientWidth > 0) {
    patch.style.fontSize = `${computedSize * patch.clientWidth / patch.scrollWidth}px`;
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

async function addPdfPreviewAnnotation() {
  const session = pdfPreviewSession;
  const preview = session?.preview;
  if (!preview?.overlay || pdfPreviewEditAdd.disabled) return;
  const samePageCount = session.annotations.filter((item) => item.pageNumber === preview.pageNumber).length;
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
  pdfPreviewEditAll.disabled = !session?.source || session.exporting;
  pdfPreviewEditAll.textContent = session?.inlineTextEditing
    ? "Done editing text"
    : "Edit all page text in place";
  pdfPreviewEditAdd.disabled = !session?.preview?.overlay || !pdfPreviewEditText.value.trim();
  pdfPreviewEditReplace.disabled = !session?.selectedText
    || pdfPreviewEditReplacement.value === session.selectedText.originalText;
  pdfPreviewEditClear.disabled = !session?.selectedText;
  pdfPreviewEditExport.disabled = !session?.source || session.exporting
    || !(session.formEdits.size || session.annotations.some(({ text }) => text.trim())
      || session.replacements.some(({ text, originalText }) => text !== originalText));
}

async function exportEditedPdfPreview() {
  const session = pdfPreviewSession;
  if (pdfPreviewEditExport.disabled || !session) return;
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
    if (formEdits.size) {
      const form = output.getForm();
      for (const [name, value] of formEdits) form.getTextField(name).setText(value);
      form.updateFieldAppearances();
    }
    if (annotations.length || replacements.length) {
      const pages = output.getPages();
      for (const replacement of replacements) {
        const font = replacement.fontSettings
          ? await KaiFontManager.preparePdfFont(output, replacement.fontSettings, replacement.text)
          : replacement.sourceFontBytes
            ? await KaiFontManager.preparePdfFontFromBytes(output, replacement.sourceFontBytes, replacement.text)
            : await output.embedFont(getPdfReplacementFont(StandardFonts, replacement));
        drawPdfPreviewReplacement(replacement, pages[replacement.pageNumber - 1], font, rgb);
      }
      for (const annotation of annotations) {
        const font = annotation.fontSettings
          ? await KaiFontManager.preparePdfFont(output, annotation.fontSettings, annotation.text)
          : await output.embedFont(StandardFonts.Helvetica);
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

function getPdfReplacementFont(standardFonts, replacement) {
  const family = /times|cambria|georgia|palatino/i.test(replacement.fontName)
    ? "TimesRoman"
    : /courier|consolas|mono/i.test(`${replacement.fontName} ${replacement.fontFamily}`)
      ? "Courier"
      : "Helvetica";
  const style = `${replacement.fontName} ${replacement.fontFamily}`;
  const weight = replacement.fontWeight === true || replacement.fontWeight === "bold"
    || /bold|black|demi|semibold/i.test(style) ? "Bold" : "";
  const slant = replacement.fontStyle === true || replacement.fontStyle === "italic"
    || /italic|oblique/i.test(style) ? family === "TimesRoman" ? "Italic" : "Oblique" : "";
  const suffix = weight && slant ? `${weight}${slant}` : weight || slant;
  const fontName = `${family}${suffix}`;
  return standardFonts[fontName] ?? standardFonts.Helvetica;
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
  let fontSize = Math.min(size, pdfFontSize(replacement));
  const scriptScale = replacement.superscript || replacement.subscript ? 0.65 : 1;
  fontSize *= scriptScale;
  const maxWidth = Math.max(1, width - padding * 2);
  const measuredWidth = font.widthOfTextAtSize(text, fontSize)
    + Math.max(0, [...text].length - 1) * characterSpacing;
  if (measuredWidth > maxWidth) fontSize *= maxWidth / measuredWidth;
  if (fontSize < 4 || font.widthOfTextAtSize(text, fontSize)
      + Math.max(0, [...text].length - 1) * characterSpacing > maxWidth) {
    throw new Error("Replacement text is too long for the selected space. Use shorter text or add a separate text box.");
  }
  const channels = color.slice(1).match(/../g).map((hex) => Number.parseInt(hex, 16) / 255);
  const textWidth = font.widthOfTextAtSize(text, fontSize)
    + Math.max(0, [...text].length - 1) * characterSpacing;
  const offset = align === "center" ? (width - textWidth) / 2 : align === "right" ? width - textWidth : 0;
  const baseline = pdfY + (replacement.superscript ? fontSize * 0.38 : replacement.subscript ? -fontSize * 0.2 : 0);
  page.drawText(text, {
    x: x + Math.max(0, offset),
    y: baseline,
    size: fontSize,
    font,
    characterSpacing,
    color: rgb(...channels)
  });
  if (replacement.underline || replacement.strike) {
    page.drawRectangle({
      x: x + Math.max(0, offset),
      y: baseline + (replacement.underline ? -fontSize * 0.1 : fontSize * 0.3),
      width: textWidth,
      height: Math.max(0.35, fontSize / 20),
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

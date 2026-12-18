"use strict";

const imageInput = document.querySelector("#image-input");
const cameraFileInput = document.querySelector("#camera-file-input");
const chooseButton = document.querySelector("#choose-button");
const addMoreButton = document.querySelector("#add-more-button");
const cameraOpenButton = document.querySelector("#camera-open-button");
const cameraAddButton = document.querySelector("#camera-add-button");
const cameraCaptureWrap = document.querySelector("#camera-capture-wrap");
const cameraPreview = document.querySelector("#camera-preview");
const cameraStatus = document.querySelector("#camera-status");
const cameraCaptureButton = document.querySelector("#camera-capture-button");
const cameraCloseButton = document.querySelector("#camera-close-button");
const imageList = document.querySelector("#image-list");
const emptyState = document.querySelector("#empty-state");
const addMoreWrap = document.querySelector("#add-more-wrap");
const imageCount = document.querySelector("#image-count");
const clearButton = document.querySelector("#clear-button");
const createButton = document.querySelector("#create-button");
const imageWordButton = document.querySelector("#image-word-button");
const imageOcrWordButton = document.querySelector("#image-ocr-word-button");
const imageOcrLanguage = document.querySelector("#image-ocr-language");
const imageOcrPreviewWrap = document.querySelector("#image-ocr-preview-wrap");
const imageOcrSource = document.querySelector("#image-ocr-source");
const imageOcrEditor = document.querySelector("#image-ocr-editor");
const imageOcrReset = document.querySelector("#image-ocr-reset");
const imageOcrGenerateButton = document.querySelector("#image-ocr-generate");
const imageOcrDownloadButton = document.querySelector("#image-ocr-download");
const imageOcrOutputType = document.querySelector("#image-ocr-output-type");
const imageOcrFinalNote = document.querySelector("#image-ocr-final-note");
const imageOcrFinalPreview = document.querySelector("#image-ocr-final-preview");
const imageOcrFontSize = document.querySelector("#image-ocr-font-size");
const imageOcrBlockStyle = document.querySelector("#image-ocr-block-style");
const imageOcrFontFamily = document.querySelector("#image-ocr-font-family");
const imageOcrTextColor = document.querySelector("#image-ocr-text-color");
const imageOcrHighlight = document.querySelector("#image-ocr-highlight");
const imageOcrFindText = document.querySelector("#image-ocr-find-text");
const imageOcrReplaceText = document.querySelector("#image-ocr-replace-text");
const imageArtifactPreviewWrap = document.querySelector("#image-artifact-preview-wrap");
const imageArtifactPreview = document.querySelector("#image-artifact-preview");
const imageArtifactPreviewNote = document.querySelector("#image-artifact-preview-note");
const imageArtifactDownloadButton = document.querySelector("#image-artifact-download");
const imageArtifactRetryButton = document.querySelector("#image-artifact-retry");
const statusMessage = document.querySelector("#status-message");
const autoCrop = document.querySelector("#auto-crop");
const optimizeSize = document.querySelector("#optimize-size");
const pdfPageSize = document.querySelector("#pdf-page-size");
const pdfTargetSize = document.querySelector("#pdf-target-size");
const imageCropDialog = document.querySelector("#image-crop-dialog");
const imageCropName = document.querySelector("#image-crop-name");
const imageCropOriginal = document.querySelector("#image-crop-original");
const imageCropResult = document.querySelector("#image-crop-result");
const imageCropEdgeOverlay = document.querySelector("#image-crop-edge-overlay");
const imageCropEdgeStatus = document.querySelector("#image-crop-edge-status");
const imageCropResetEdges = document.querySelector("#image-crop-reset-edges");
const imageCropApply = document.querySelector("#image-crop-apply");
const wordInput = document.querySelector("#word-input");
const wordFileName = document.querySelector("#word-file-name");
const wordConvertButton = document.querySelector("#word-convert-button");
const wordStatus = document.querySelector("#word-status");
const wordPreviewWrap = document.querySelector("#word-preview-wrap");
const wordEditor = document.querySelector("#word-editor");
const pdfInput = document.querySelector("#pdf-input");
const pdfFileName = document.querySelector("#pdf-file-name");
const pdfFileInfo = document.querySelector("#pdf-file-info");
const pdfConvertButton = document.querySelector("#pdf-convert-button");
const pdfStatus = document.querySelector("#pdf-status");
const pdfPreviewWrap = document.querySelector("#pdf-preview-wrap");
const pdfPreviewNote = document.querySelector("#pdf-preview-note");
const pdfEditor = document.querySelector("#pdf-editor");
const pdfOutputOptions = document.querySelectorAll('input[name="pdf-output"]');
const printDocument = document.querySelector("#print-document");
const documentLibraries = {
  mammoth: ["mammoth@1.9.0/mammoth.browser.min.js", "Word preview"],
  docx: ["docx@8.5.0/build/index.umd.js", "Word export"],
  JSZip: ["jszip@3.10.1/dist/jszip.min.js", "ZIP"],
  UTIF: ["utif@3.1.0/UTIF.js", "TIFF decoder"]
};
const documentLibraryLoads = new Map();

/** @type {{file: File, url: string}[]} */
let images = [];
let imageOcrOriginalHtml = "";
let imageOcrGeneratedBlob = null;
let imageOcrGeneratedFilename = "";
let imageOcrModel = [];
let imageExportArtifactBlob = null;
let imageExportArtifactName = "";
let cameraStream;
let pdfJsPromise;
let printCleanupTimer;
let wordPreviewReady = false;
let pdfPreviewReady = false;
let pdfPreviewMode = "visual";
const pdfPreviewImageData = new WeakMap();
let pdfPreviewUrls = [];
let imageExportInProgress = false;
const wordWordInput = document.querySelector("#word-word-input");
const wordWordFileName = document.querySelector("#word-word-file-name");
const wordWordPreviewWrap = document.querySelector("#word-word-preview-wrap");
const wordWordEditor = document.querySelector("#word-word-editor");
const wordWordConvertButton = document.querySelector("#word-word-convert-button");
const wordWordStatus = document.querySelector("#word-word-status");
const wordEditStatus = document.querySelector("#word-edit-status");
let wordWordPreviewReady = false;
let savedWordSelection;
let wordFontAliasSequence = 0;
const wordFontFaceStates = new WeakMap();
let cropReviewQueue = [];
let cropReviewActive = null;
let cropAnalysisPending = 0;
let documentCropCore = null;
let activeCropPointer = null;

chooseButton.addEventListener("click", openImagePicker);
addMoreButton.addEventListener("click", openImagePicker);
imageWordButton.addEventListener("click", createWordFromImages);
imageOcrWordButton.addEventListener("click", createOcrWordFromImages);
imageOcrGenerateButton.addEventListener("click", generateOcrOutputPreview);
imageOcrDownloadButton.addEventListener("click", () => {
  if (imageOcrGeneratedBlob) downloadBlob(imageOcrGeneratedBlob, imageOcrGeneratedFilename);
});
imageOcrOutputType.addEventListener("change", invalidateOcrWordPreview);
imageArtifactDownloadButton.addEventListener("click", () => {
  if (imageExportArtifactBlob) downloadBlob(imageExportArtifactBlob, imageExportArtifactName);
});
imageArtifactRetryButton.addEventListener("click", () => {
  if (imageExportArtifactBlob) showImageArtifactPreview(imageExportArtifactBlob, imageExportArtifactName);
});
imageOcrEditor.addEventListener("input", syncImageOcrModel);
imageOcrReset.addEventListener("click", () => {
  imageOcrEditor.innerHTML = imageOcrOriginalHtml;
  syncImageOcrModel();
});
document.querySelectorAll("[data-ocr-command]").forEach((button) => {
  button.addEventListener("click", () => {
    imageOcrEditor.focus();
    document.execCommand(button.dataset.ocrCommand);
  });
});
imageOcrFontSize.addEventListener("change", () => {
  imageOcrEditor.focus();
  document.execCommand("fontSize", false, imageOcrFontSize.value);
});
imageOcrBlockStyle.addEventListener("change", () => {
  imageOcrEditor.focus();
  document.execCommand("formatBlock", false, imageOcrBlockStyle.value);
});
imageOcrFontFamily.addEventListener("change", () => {
  imageOcrEditor.focus();
  document.execCommand("fontName", false, imageOcrFontFamily.value);
});
imageOcrTextColor.addEventListener("input", () => {
  imageOcrEditor.focus();
  document.execCommand("foreColor", false, imageOcrTextColor.value);
});
imageOcrHighlight.addEventListener("input", () => {
  imageOcrEditor.focus();
  document.execCommand("hiliteColor", false, imageOcrHighlight.value);
});
document.querySelector("#image-ocr-find-replace").addEventListener("click", () => {
  const search = imageOcrFindText.value;
  if (!search) return;
  const walker = document.createTreeWalker(imageOcrEditor, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  let replaced = false;
  for (const node of textNodes) {
    if (!node.textContent.includes(search)) continue;
    node.textContent = node.textContent.split(search).join(imageOcrReplaceText.value);
    replaced = true;
  }
  if (replaced) imageOcrEditor.dispatchEvent(new Event("input", { bubbles: true }));
});
cameraOpenButton.addEventListener("click", openCamera);
cameraAddButton.addEventListener("click", openCamera);
cameraCaptureButton.addEventListener("click", captureCameraImage);
cameraCloseButton.addEventListener("click", closeCamera);
window.addEventListener("pagehide", stopCameraStream);

function addSelectedImages(input) {
  const pickedFiles = Array.from(input.files ?? []);
  const supported = pickedFiles.filter((file) => /^(image\/(jpeg|png|webp|bmp|tiff)|image\/x-(ms-bmp|tiff))$/i.test(file.type)
    || /\.(jpe?g|png|webp|bmp|tiff?)$/i.test(file.name));
  const oversized = supported.filter((file) => file.size > 50 * 1024 * 1024);
  const selected = supported.filter((file) => file.size <= 50 * 1024 * 1024);
  const unsupportedCount = pickedFiles.length - supported.length;
  const warningMessage = unsupportedCount || oversized.length
    ? [
      unsupportedCount ? `${unsupportedCount} unsupported file${unsupportedCount === 1 ? " was" : "s were"} skipped.` : "",
      oversized.length ? `${oversized.length} image${oversized.length === 1 ? " exceeds" : "s exceed"} the 50 MB per-file limit and were skipped.` : ""
    ].filter(Boolean).join(" ")
    : "";
  if (selected.length === 0) {
    if (!warningMessage) {
      statusMessage.classList.add("is-warning");
      statusMessage.textContent = "Choose JPG, JPEG, PNG, WebP, TIFF or BMP images under 50 MB each.";
    } else {
      statusMessage.classList.add("is-warning");
      statusMessage.textContent = warningMessage;
    }
    input.value = "";
    return;
  }
  const entries = selected.map(createImageEntry);
  images.push(...entries);
  cropAnalysisPending += entries.length;
  input.value = "";
  statusMessage.textContent = warningMessage ?? "";
  statusMessage.classList.toggle("is-warning", Boolean(warningMessage));
  clearImageDocumentPreviews();
  renderImages();
  entries.forEach((entry) => analyzeImageCrop(entry));
}

function createImageEntry(file) {
  return {
    file,
    url: URL.createObjectURL(file),
    ocrSelected: true,
    decodedImage: null,
    cropAnalysis: "pending",
    cropReviewed: false,
    cropAccepted: false,
    cropAutoDetected: false,
    cropManuallyEdited: false,
    detectedCrop: null,
    cropBaseline: null,
    cropPreviewUrl: null,
    cropPreviewRevision: 0,
    cropPreviewUpdating: false,
    cropPreviewErrorMessage: "",
    imageWidth: 0,
    imageHeight: 0
  };
}

function interpolatePaperPoint(corners, u, v) {
  const [topLeft, topRight, bottomRight, bottomLeft] = corners;
  return {
    x: topLeft.x * (1 - u) * (1 - v) + topRight.x * u * (1 - v)
      + bottomRight.x * u * v + bottomLeft.x * (1 - u) * v,
    y: topLeft.y * (1 - u) * (1 - v) + topRight.y * u * (1 - v)
      + bottomRight.y * u * v + bottomLeft.y * (1 - u) * v
  };
}

function drawPaperTriangle(context, image, source, destination) {
  const [first, second, third] = source;
  const [targetFirst, targetSecond, targetThird] = destination;
  const determinant = first.x * (second.y - third.y)
    + second.x * (third.y - first.y)
    + third.x * (first.y - second.y);
  if (Math.abs(determinant) < 0.001) return;

  const affine = (a, b, c) => [
    (a.x * (second.y - third.y) + b.x * (third.y - first.y) + c.x * (first.y - second.y)) / determinant,
    (a.x * (third.x - second.x) + b.x * (first.x - third.x) + c.x * (second.x - first.x)) / determinant,
    (a.x * (second.x * third.y - third.x * second.y)
      + b.x * (third.x * first.y - first.x * third.y)
      + c.x * (first.x * second.y - second.x * first.y)) / determinant
  ];
  const [a, c, e] = affine(targetFirst, targetSecond, targetThird);
  const [b, d, f] = affine(
    { x: targetFirst.y, y: targetFirst.x },
    { x: targetSecond.y, y: targetSecond.x },
    { x: targetThird.y, y: targetThird.x }
  );

  context.save();
  context.beginPath();
  context.moveTo(targetFirst.x, targetFirst.y);
  context.lineTo(targetSecond.x, targetSecond.y);
  context.lineTo(targetThird.x, targetThird.y);
  context.closePath();
  context.clip();
  context.transform(a, b, c, d, e, f);
  context.drawImage(image, 0, 0);
  context.restore();
}

function rectifyPaperToCanvas(image, crop, maxDimension = 0) {
  const scale = maxDimension
    ? Math.min(1, maxDimension / Math.max(crop.width, crop.height))
    : 1;
  const width = Math.max(1, Math.round(crop.width * scale));
  const height = Math.max(1, Math.round(crop.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Your browser could not correct the detected paper perspective.");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  drawRectifiedPaper(context, image, crop, width, height);
  return canvas;
}

function drawRectifiedPaper(context, image, crop, width, height) {
  const subdivisions = 12;
  for (let row = 0; row < subdivisions; row += 1) {
    for (let column = 0; column < subdivisions; column += 1) {
      const u1 = column / subdivisions;
      const u2 = (column + 1) / subdivisions;
      const v1 = row / subdivisions;
      const v2 = (row + 1) / subdivisions;
      const source = [
        interpolatePaperPoint(crop.corners, u1, v1),
        interpolatePaperPoint(crop.corners, u2, v1),
        interpolatePaperPoint(crop.corners, u2, v2),
        interpolatePaperPoint(crop.corners, u1, v2)
      ];
      const destination = [
        { x: u1 * width, y: v1 * height },
        { x: u2 * width, y: v1 * height },
        { x: u2 * width, y: v2 * height },
        { x: u1 * width, y: v2 * height }
      ];
      drawPaperTriangle(context, image, [source[0], source[1], source[2]], [destination[0], destination[1], destination[2]]);
      drawPaperTriangle(context, image, [source[0], source[2], source[3]], [destination[0], destination[2], destination[3]]);
    }
  }
}

async function analyzeImageCrop(entry) {
  entry.cropAnalysis = "analyzing";
  try {
    const image = await loadImage(entry.file);
    if (!images.includes(entry)) return;
    entry.decodedImage = image;
    entry.imageWidth = image.naturalWidth;
    entry.imageHeight = image.naturalHeight;
    if (/\.tiff?$/i.test(entry.file.name) || entry.file.type === "image/tiff") {
      entry.previewUrl = image.src;
    }
    entry.detectedCrop = await detectPaperCrop(image);
    if (entry.detectedCrop) {
      const previewBlob = await createCropPreview(image, entry.detectedCrop);
      if (!images.includes(entry)) return;
      entry.cropPreviewUrl = URL.createObjectURL(previewBlob);
      entry.cropBaseline = clonePaperCrop(entry.detectedCrop);
      entry.cropAutoDetected = true;
      entry.cropReviewed = false;
      cropReviewQueue.push(entry);
    } else {
      entry.cropReviewed = true;
    }
    entry.cropAnalysis = "ready";
  } catch (error) {
    entry.detectedCrop = null;
    entry.cropBaseline = null;
    entry.cropAutoDetected = false;
    entry.cropReviewed = true;
    entry.cropAnalysis = "error";
    statusMessage.classList.add("is-warning");
    statusMessage.textContent = error instanceof Error
      ? `Could not analyze ${entry.file.name} for paper edges; the original image will be used. ${error.message}`
      : `Could not analyze ${entry.file.name} for paper edges; the original image will be used.`;
  } finally {
    cropAnalysisPending = Math.max(0, cropAnalysisPending - 1);
    renderImages();
    showNextCropReview();
  }
}

function createCropPreview(image, crop) {
  const canvas = rectifyPaperToCanvas(image, crop, 1100);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Your browser could not create the crop preview."));
    }, "image/jpeg", 0.9);
  });
}

function clonePaperCrop(crop) {
  return {
    ...crop,
    corners: crop.corners.map((corner) => ({ x: corner.x, y: corner.y }))
  };
}

function paperCropDimensions(corners) {
  const [topLeft, topRight, bottomRight, bottomLeft] = corners;
  const edgeLength = (first, second) => Math.hypot(second.x - first.x, second.y - first.y);
  return {
    width: Math.max(1, Math.round((edgeLength(topLeft, topRight) + edgeLength(bottomLeft, bottomRight)) / 2)),
    height: Math.max(1, Math.round((edgeLength(topLeft, bottomLeft) + edgeLength(topRight, bottomRight)) / 2))
  };
}

function fullImageCrop(entry) {
  const corners = [
    { x: 0, y: 0 },
    { x: entry.imageWidth - 1, y: 0 },
    { x: entry.imageWidth - 1, y: entry.imageHeight - 1 },
    { x: 0, y: entry.imageHeight - 1 }
  ];
  return { corners, ...paperCropDimensions(corners) };
}

function isValidEntryCrop(entry) {
  return Boolean(documentCropCore && entry.detectedCrop
    && documentCropCore.isValidPaperQuadrilateral(entry.detectedCrop.corners, entry.imageWidth, entry.imageHeight));
}

function renderCropEdgeOverlay(entry, focusCorner = null) {
  const corners = entry.detectedCrop?.corners ?? [];
  imageCropEdgeOverlay.setAttribute("viewBox", `0 0 ${entry.imageWidth} ${entry.imageHeight}`);
  const valid = isValidEntryCrop(entry);
  const polygon = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
  polygon.setAttribute("class", `image-crop-edge-outline${valid ? "" : " invalid"}`);
  polygon.setAttribute("points", corners.map((corner) => `${corner.x},${corner.y}`).join(" "));
  const handles = corners.map((corner, index) => {
    const handle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    handle.setAttribute("class", "image-crop-edge-handle");
    handle.setAttribute("cx", String(corner.x));
    handle.setAttribute("cy", String(corner.y));
    handle.setAttribute("r", String(Math.max(14, Math.min(entry.imageWidth, entry.imageHeight) * 0.04)));
    handle.setAttribute("tabindex", "0");
    handle.setAttribute("role", "button");
    handle.setAttribute("aria-label", `Paper corner ${index + 1}. Drag to adjust or use arrow keys.`);
    handle.dataset.cropCorner = String(index);

    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    label.setAttribute("class", "image-crop-edge-label");
    label.setAttribute("x", String(corner.x));
    label.setAttribute("y", String(corner.y));
    label.setAttribute("font-size", String(Math.max(22, Math.min(entry.imageWidth, entry.imageHeight) * 0.025)));
    label.textContent = String(index + 1);
    return [handle, label];
  }).flat();
  imageCropEdgeOverlay.replaceChildren(polygon, ...handles);

  if (!valid) {
    imageCropEdgeStatus.textContent = "Corners must form a clear, non-crossing four-sided page. Move a corner to correct the outline.";
    imageCropEdgeStatus.classList.add("error");
  } else {
    imageCropEdgeStatus.classList.toggle("error", Boolean(entry.cropPreviewErrorMessage));
    imageCropEdgeStatus.textContent = entry.cropPreviewErrorMessage
      || (entry.cropPreviewUpdating
        ? "Updating the complete-page preview…"
        : !autoCrop.checked
          ? "Auto-crop is off. Choose Keep original, enable it, then edit the page again."
          : entry.cropAutoDetected
            ? (entry.cropManuallyEdited ? "Edges adjusted. Review the complete page preview." : "Automatic edges found. Adjust any corner that does not match the page.")
            : "No automatic edges found. Move the four corners to match the page.");
  }
  imageCropResetEdges.disabled = !entry.cropBaseline || entry.cropPreviewUpdating;
  imageCropResetEdges.textContent = entry.cropAutoDetected ? "Reset detected edges" : "Reset starting edges";
  imageCropApply.disabled = !autoCrop.checked || !valid || entry.cropPreviewUpdating || Boolean(entry.cropPreviewErrorMessage);
  if (focusCorner !== null) imageCropEdgeOverlay.querySelector(`[data-crop-corner="${focusCorner}"]`)?.focus();
  return valid;
}

function updateCropCorner(entry, index, point, focusCorner = null) {
  if (!entry.detectedCrop?.corners[index]) return false;
  const corners = entry.detectedCrop.corners.map((corner) => ({ ...corner }));
  corners[index] = {
    x: Math.max(0, Math.min(entry.imageWidth - 1, Math.round(point.x))),
    y: Math.max(0, Math.min(entry.imageHeight - 1, Math.round(point.y)))
  };
  if (corners[index].x === entry.detectedCrop.corners[index].x
    && corners[index].y === entry.detectedCrop.corners[index].y) return isValidEntryCrop(entry);
  entry.detectedCrop = { ...entry.detectedCrop, corners, ...paperCropDimensions(corners) };
  entry.cropManuallyEdited = true;
  entry.cropPreviewErrorMessage = "";
  const valid = renderCropEdgeOverlay(entry, focusCorner);
  if (valid && !entry.cropPreviewUpdating) {
    imageCropEdgeStatus.textContent = "Release the corner to refresh the complete-page preview.";
  }
  return valid;
}

function pointFromCropPointer(event) {
  const matrix = imageCropEdgeOverlay.getScreenCTM();
  if (!matrix) return null;
  const point = imageCropEdgeOverlay.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  const mapped = point.matrixTransform(matrix.inverse());
  return { x: mapped.x, y: mapped.y };
}

async function refreshCropPreview(entry) {
  if (!isValidEntryCrop(entry)) return;
  const revision = ++entry.cropPreviewRevision;
  const crop = clonePaperCrop(entry.detectedCrop);
  entry.cropPreviewUpdating = true;
  entry.cropPreviewErrorMessage = "";
  if (cropReviewActive === entry) renderCropEdgeOverlay(entry);
  try {
    const image = entry.decodedImage ?? await loadImage(entry.file);
    entry.decodedImage = image;
    const previewBlob = await createCropPreview(image, crop);
    if (!images.includes(entry) || revision !== entry.cropPreviewRevision) return;
    const previousUrl = entry.cropPreviewUrl;
    entry.cropPreviewUrl = URL.createObjectURL(previewBlob);
    if (cropReviewActive === entry) imageCropResult.src = entry.cropPreviewUrl;
    if (previousUrl) URL.revokeObjectURL(previousUrl);
  } catch (error) {
    if (revision !== entry.cropPreviewRevision) return;
    entry.cropPreviewErrorMessage = error instanceof Error
      ? `Could not update the crop preview: ${error.message}`
      : "Could not update the crop preview.";
  } finally {
    if (revision === entry.cropPreviewRevision) {
      entry.cropPreviewUpdating = false;
      if (cropReviewActive === entry) renderCropEdgeOverlay(entry);
      renderImages();
    }
  }
}

function showNextCropReview() {
  if (cropReviewActive || cropAnalysisPending > 0) return;
  cropReviewQueue = cropReviewQueue
    .filter((entry) => images.includes(entry))
    .sort((left, right) => images.indexOf(left) - images.indexOf(right));
  const next = cropReviewQueue.shift();
  if (!next) return;
  cropReviewActive = next;
  imageCropName.textContent = next.file.name;
  imageCropOriginal.src = next.url;
  imageCropResult.src = next.cropPreviewUrl;
  renderCropEdgeOverlay(next);
  imageCropDialog.showModal();
}

function finishCropReview(accepted) {
  if (!cropReviewActive) return;
  if (accepted && (!autoCrop.checked || !isValidEntryCrop(cropReviewActive)
    || cropReviewActive.cropPreviewUpdating || cropReviewActive.cropPreviewErrorMessage)) return;
  cropReviewActive.cropAccepted = accepted && autoCrop.checked;
  cropReviewActive.cropReviewed = true;
  cropReviewActive = null;
  imageCropDialog.close();
  renderImages();
  showNextCropReview();
}

async function reviewImageCrop(entry) {
  if (cropAnalysisPending > 0 || cropReviewActive || !entry.imageWidth || !entry.imageHeight) return;
  cropReviewQueue = cropReviewQueue.filter((queued) => queued !== entry);
  if (!entry.detectedCrop) {
    entry.detectedCrop = fullImageCrop(entry);
    entry.cropBaseline = clonePaperCrop(entry.detectedCrop);
    entry.cropAutoDetected = false;
    entry.cropManuallyEdited = false;
    entry.cropPreviewErrorMessage = "";
    await refreshCropPreview(entry);
  }
  cropReviewActive = entry;
  imageCropName.textContent = entry.file.name;
  imageCropOriginal.src = entry.url;
  imageCropResult.src = entry.cropPreviewUrl || entry.url;
  renderCropEdgeOverlay(entry);
  imageCropDialog.showModal();
}

imageCropEdgeOverlay.addEventListener("pointerdown", (event) => {
  const handle = event.target.closest?.("[data-crop-corner]");
  if (!handle || !cropReviewActive) return;
  event.preventDefault();
  activeCropPointer = {
    pointerId: event.pointerId,
    entry: cropReviewActive,
    cornerIndex: Number(handle.dataset.cropCorner)
  };
  imageCropEdgeOverlay.setPointerCapture(event.pointerId);
});
imageCropEdgeOverlay.addEventListener("pointermove", (event) => {
  if (!activeCropPointer || activeCropPointer.pointerId !== event.pointerId) return;
  event.preventDefault();
  const point = pointFromCropPointer(event);
  if (point) updateCropCorner(activeCropPointer.entry, activeCropPointer.cornerIndex, point);
});
imageCropEdgeOverlay.addEventListener("pointerup", (event) => {
  if (!activeCropPointer || activeCropPointer.pointerId !== event.pointerId) return;
  const { entry } = activeCropPointer;
  activeCropPointer = null;
  if (imageCropEdgeOverlay.hasPointerCapture(event.pointerId)) imageCropEdgeOverlay.releasePointerCapture(event.pointerId);
  if (isValidEntryCrop(entry)) refreshCropPreview(entry);
});
imageCropEdgeOverlay.addEventListener("pointercancel", (event) => {
  if (!activeCropPointer || activeCropPointer.pointerId !== event.pointerId) return;
  const { entry } = activeCropPointer;
  activeCropPointer = null;
  if (isValidEntryCrop(entry)) refreshCropPreview(entry);
});
imageCropEdgeOverlay.addEventListener("keydown", (event) => {
  const handle = event.target.closest?.("[data-crop-corner]");
  if (!handle || !cropReviewActive) return;
  const step = event.shiftKey ? 10 : 1;
  const movement = {
    ArrowLeft: { x: -step, y: 0 },
    ArrowRight: { x: step, y: 0 },
    ArrowUp: { x: 0, y: -step },
    ArrowDown: { x: 0, y: step }
  }[event.key];
  if (!movement) return;
  event.preventDefault();
  const cornerIndex = Number(handle.dataset.cropCorner);
  const current = cropReviewActive.detectedCrop.corners[cornerIndex];
  if (updateCropCorner(cropReviewActive, cornerIndex, {
    x: current.x + movement.x,
    y: current.y + movement.y
  }, cornerIndex)) refreshCropPreview(cropReviewActive);
});

imageCropResetEdges.addEventListener("click", () => {
  if (!cropReviewActive?.cropBaseline) return;
  cropReviewActive.detectedCrop = clonePaperCrop(cropReviewActive.cropBaseline);
  cropReviewActive.cropManuallyEdited = false;
  cropReviewActive.cropPreviewErrorMessage = "";
  renderCropEdgeOverlay(cropReviewActive);
  refreshCropPreview(cropReviewActive);
});
imageCropDialog.addEventListener("cancel", (event) => event.preventDefault());
autoCrop.addEventListener("change", () => {
  if (cropReviewActive) renderCropEdgeOverlay(cropReviewActive);
});

imageInput.addEventListener("change", () => addSelectedImages(imageInput));
cameraFileInput.addEventListener("change", () => addSelectedImages(cameraFileInput));
clearButton.addEventListener("click", () => {
  images.forEach((entry) => {
    URL.revokeObjectURL(entry.url);
    if (entry.cropPreviewUrl) URL.revokeObjectURL(entry.cropPreviewUrl);
  });
  images = [];
  cropReviewQueue = [];
  cropReviewActive = null;
  activeCropPointer = null;
  if (imageCropDialog.open) imageCropDialog.close();
  statusMessage.textContent = "";
  clearImageDocumentPreviews();
  renderImages();
});
document.querySelector("#image-crop-keep-original").addEventListener("click", () => finishCropReview(false));
imageCropApply.addEventListener("click", () => finishCropReview(true));
createButton.addEventListener("click", createPdf);
[autoCrop, optimizeSize, pdfPageSize, pdfTargetSize].forEach((control) => {
  control.addEventListener("change", () => {
    statusMessage.textContent = "";
    statusMessage.classList.remove("is-success", "is-warning");
  });
});

wordInput.addEventListener("change", () => {
  const file = wordInput.files?.[0];
  wordFileName.textContent = file?.name ?? "Choose a Word document";
  clearWordFontFaces(wordEditor);
  wordConvertButton.disabled = !file;
  wordPreviewReady = false;
  wordPreviewWrap.hidden = true;
  resetSignatureOptions(wordEditor);
  wordEditor.replaceChildren();
  wordConvertButton.innerHTML = 'Preview Word document <span aria-hidden="true">→</span>';
  wordStatus.textContent = "";
  wordStatus.classList.remove("is-success");
});
wordConvertButton.addEventListener("click", convertWordToPdf);
wordWordInput.addEventListener("change", () => {
  const file = wordWordInput.files?.[0];
  wordWordFileName.textContent = file?.name ?? "Choose a Word document";
  clearWordFontFaces(wordWordEditor);
  wordWordPreviewReady = false;
  wordWordPreviewWrap.hidden = true;
  resetSignatureOptions(wordWordEditor);
  wordWordEditor.replaceChildren();
  wordWordConvertButton.disabled = !file;
  wordWordConvertButton.innerHTML = 'Preview Word document <span aria-hidden="true">→</span>';
  wordWordStatus.textContent = "";
  wordWordStatus.classList.remove("is-success");
});
wordWordConvertButton.addEventListener("click", convertWordToWord);
wordWordEditor.addEventListener("keyup", rememberWordSelection);
wordWordEditor.addEventListener("mouseup", rememberWordSelection);
document.querySelectorAll("[data-word-command]").forEach((control) => {
  control.addEventListener("mousedown", (event) => {
    rememberWordSelection();
    if (control.tagName !== "SELECT") event.preventDefault();
  });
  const eventName = control.tagName === "SELECT" ? "change" : "click";
  control.addEventListener(eventName, () =>
    applyWordFormatting(control.dataset.wordCommand, control.value));
});
document.querySelector("#word-font-size").addEventListener("change", (event) => {
  applyWordFontSize(event.currentTarget.value);
});
document.querySelector("#word-font-size").addEventListener("mousedown", rememberWordSelection);
document.querySelector("#word-text-color").addEventListener("mousedown", rememberWordSelection);
document.querySelector("#word-text-color").addEventListener("input", (event) => {
  applyWordFormatting("foreColor", event.currentTarget.value);
});
document.querySelector("#word-replace-button").addEventListener("click", replaceWordText);
document.addEventListener("selectionchange", rememberWordSelection);
document.addEventListener("kai:font-settings-change", (event) => {
  const root = event.target.closest?.("[data-font-manager][data-font-target]");
  if (!root) return;
  const editor = document.getElementById(root.dataset.fontTarget);
  if (!editor?.isContentEditable) return;
  applyManagedFontSettings(root, editor, event.detail);
  void window.KaiFontManager.loadFontForText(event.detail, editor.textContent).catch((error) => {
    const notice = root.querySelector("[data-font-notice]");
    if (notice) {
      notice.textContent = `Font preview could not load. ${error.message}`;
      notice.dataset.state = "warning";
    }
  });
});
const managedFontLoadTimers = new WeakMap();
for (const editor of [wordEditor, pdfEditor, wordWordEditor]) {
  editor.addEventListener("input", () => {
    if (!window.KaiFontManager?.getSettings) return;
    const root = document.querySelector(`[data-font-target="${editor.id}"]`);
    if (!root) return;
    const settings = window.KaiFontManager.getSettings(root);
    if (settings.source === "system") return;
    clearTimeout(managedFontLoadTimers.get(root));
    managedFontLoadTimers.set(root, setTimeout(() => {
      void window.KaiFontManager.loadFontForText(settings, editor.textContent).catch((error) => {
        const notice = root.querySelector("[data-font-notice]");
        if (notice) {
          notice.textContent = `Font preview could not load for the document text. ${error.message}`;
          notice.dataset.state = "warning";
        }
      });
    }, 250));
  });
}
pdfInput.addEventListener("change", () => {
  const file = pdfInput.files?.[0];
  pdfFileName.textContent = file?.name ?? "Choose a PDF";
  pdfFileInfo.textContent = file ? `${formatBytes(file.size)} · Processed on this device` : "PDF pages will be processed on this device.";
  pdfConvertButton.disabled = !file;
  resetPdfPreview();
  pdfConvertButton.innerHTML = 'Preview PDF conversion <span aria-hidden="true">→</span>';
  pdfStatus.textContent = "";
  pdfStatus.classList.remove("is-success");
});
pdfOutputOptions.forEach((input) => {
  input.addEventListener("change", () => {
    resetPdfPreview();
    pdfConvertButton.innerHTML = 'Preview PDF conversion <span aria-hidden="true">→</span>';
    pdfStatus.textContent = "";
    pdfStatus.classList.remove("is-success");
    if (input.checked && input.value === "ocr") preparePdfOcr();
  });
});
pdfConvertButton.addEventListener("click", convertPdfToWord);
document.querySelectorAll("[data-signature-for]").forEach((button) => {
  const editor = document.getElementById(button.dataset.signatureFor);
  if (!editor) throw new Error(`Missing signature editor: ${button.dataset.signatureFor}`);
  button.addEventListener("click", () => {
    window.dispatchEvent(new CustomEvent("kai:signature-editor-active", { detail: { editor } }));
    addSignaturePad(editor);
  });
});
window.addEventListener("kai:insert-signature", (event) => {
  const { editorId, dataUrl, name } = event.detail ?? {};
  const editor = document.getElementById(editorId);
  if (!["word-editor", "pdf-editor", "word-word-editor"].includes(editorId)
    || !editor || editor.closest(".tool-panel")?.hidden || !editor.isContentEditable
    || !/^data:image\/png;base64,/.test(dataUrl ?? "")) {
    throw new Error("Open an editable document preview before using a saved signature.");
  }
  const image = document.createElement("img");
  image.className = "document-signature";
  image.alt = name ? `Signature: ${name}` : "Saved handwritten signature";
  image.width = 420;
  image.height = 120;
  image.tabIndex = 0;
  image.draggable = false;
  image.src = dataUrl;
  image.dataset.signatureX = "0.55";
  image.dataset.signatureY = "0.75";
  image.style.width = "240px";
  image.style.height = "69px";
  const pages = Array.from(editor.children).filter((child) =>
    child.classList.contains("document-page"));
  const host = pages[pages.length - 1] ?? editor;
  host.append(image);
  setSignaturePosition(image, 0.55, 0.75);
  enableSignatureMovement(image);
  selectSignature(editor, image);
});
window.addEventListener("afterprint", cleanupPrintDocument);

async function loadDocumentLibrary(globalName) {
  if (window[globalName]) return window[globalName];
  if (!documentLibraryLoads.has(globalName)) {
    const [path, label] = documentLibraries[globalName];
    const script = document.createElement("script");
    script.src = `https://cdn.jsdelivr.net/npm/${path}`;
    const loading = new Promise((resolve, reject) => {
      const fail = () => reject(new Error(`The ${label} library could not load. Check your connection and try again.`));
      script.onload = () => window[globalName] ? resolve(window[globalName]) : fail();
      script.onerror = fail;
      document.head.append(script);
    }).catch((error) => {
      script.remove();
      documentLibraryLoads.delete(globalName);
      throw error;
    });
    documentLibraryLoads.set(globalName, loading);
  }
  return documentLibraryLoads.get(globalName);
}

function addSignaturePad(editor) {
  if (editor.querySelector(".signature-pad")) return;
  const pages = Array.from(editor.children).filter((child) =>
    child.classList.contains("document-page"));
  const host = pages[pages.length - 1] ?? editor;
  const pad = document.createElement("div");
  pad.className = "signature-pad";
  pad.contentEditable = "false";
  const canvas = document.createElement("canvas");
  canvas.className = "signature-canvas";
  canvas.width = 840;
  canvas.height = 240;
  canvas.setAttribute("aria-label", "Signature drawing area. Draw with a stylus, finger, or mouse.");
  const actions = document.createElement("div");
  actions.className = "signature-actions";
  const clearButton = document.createElement("button");
  clearButton.className = "signature-action";
  clearButton.type = "button";
  clearButton.textContent = "Clear";
  const saveButton = document.createElement("button");
  saveButton.className = "signature-action signature-save";
  saveButton.type = "button";
  saveButton.textContent = "Use signature";
  const hint = document.createElement("span");
  hint.textContent = "Draw above, then use your signature.";
  actions.append(hint, clearButton, saveButton);
  pad.append(canvas, actions);
  host.append(pad);

  const context = canvas.getContext("2d");
  if (!context) {
    pad.remove();
    throw new Error("Could not start the signature drawing area.");
  }
  context.scale(2, 2);
  context.strokeStyle = "#183b66";
  context.lineCap = "round";
  context.lineJoin = "round";
  let drawing = false;
  let signed = false;
  let previousPoint;
  const pointFromEvent = (event) => {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - bounds.left) * (canvas.width / bounds.width),
      y: (event.clientY - bounds.top) * (canvas.height / bounds.height),
      pressure: event.pointerType === "mouse" ? 0.5 : event.pressure
    };
  };
  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    drawing = true;
    signed = true;
    previousPoint = pointFromEvent(event);
    context.beginPath();
    context.arc(previousPoint.x / 2, previousPoint.y / 2, 1, 0, Math.PI * 2);
    context.fillStyle = "#183b66";
    context.fill();
    context.beginPath();
    context.moveTo(previousPoint.x / 2, previousPoint.y / 2);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drawing) return;
    event.preventDefault();
    const point = pointFromEvent(event);
    context.lineWidth = 1.1 + Math.max(0, point.pressure) * 1.6;
    context.lineTo(point.x / 2, point.y / 2);
    context.stroke();
    context.beginPath();
    context.moveTo(point.x / 2, point.y / 2);
    previousPoint = point;
  });
  const finishStroke = () => {
    drawing = false;
    previousPoint = undefined;
  };
  canvas.addEventListener("pointerup", finishStroke);
  canvas.addEventListener("pointercancel", finishStroke);
  clearButton.addEventListener("click", () => {
    context.clearRect(0, 0, canvas.width / 2, canvas.height / 2);
    signed = false;
  });
  saveButton.addEventListener("click", () => {
    if (!signed) {
      hint.textContent = "Draw your signature before using it.";
      return;
    }
    const signature = document.createElement("img");
    signature.className = "document-signature";
    signature.alt = "Handwritten signature";
    signature.width = 420;
    signature.height = 120;
    signature.tabIndex = 0;
    signature.draggable = false;
    signature.setAttribute("aria-label", "Handwritten signature. Drag to move it or use the arrow keys.");
    signature.dataset.signatureX = "0.55";
    signature.dataset.signatureY = "0.75";
    signature.style.width = "240px";
    signature.style.height = "69px";
    signature.src = canvas.toDataURL("image/png");
    pad.replaceWith(signature);
    setSignaturePosition(signature, 0.55, 0.75);
    enableSignatureMovement(signature);
    selectSignature(editor, signature);
  });
  pad.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function selectSignature(editor, signature) {
  editor.querySelectorAll(".document-signature").forEach((item) => {
    item.classList.toggle("is-selected", item === signature);
  });
  window.dispatchEvent(new CustomEvent("kai:signature-selected", {
    detail: { editor, signature }
  }));
  let controls = editor.parentElement.querySelector(".signature-options");
  if (!controls) {
    controls = document.createElement("div");
    controls.className = "signature-options";
    controls.setAttribute("aria-label", "Selected signature options");
    controls.innerHTML = `
      <label class="signature-size-control">
        <span>Width <output>240 px</output></span>
        <input type="range" min="40" max="300" step="1" value="240" data-signature-size="width" aria-label="Signature width">
        <input class="signature-size-number" type="number" min="40" max="300" step="1" value="240" data-signature-size="width" aria-label="Signature width in pixels">
      </label>
      <label class="signature-size-control">
        <span>Height <output>69 px</output></span>
        <input type="range" min="20" max="140" step="1" value="69" data-signature-size="height" aria-label="Signature height">
        <input class="signature-size-number" type="number" min="20" max="140" step="1" value="69" data-signature-size="height" aria-label="Signature height in pixels">
      </label>
      <button class="signature-delete" type="button">Delete signature</button>`;
    editor.parentElement.querySelector(".signature-toolbar").append(controls);
    controls.querySelectorAll("[data-signature-size]").forEach((input) => {
      input.addEventListener("input", () => {
        const selected = editor.querySelector(".document-signature.is-selected");
        if (!selected || input.value === "") return;
        updateSignatureSize(controls, selected, input.dataset.signatureSize, input.value);
      });
      input.addEventListener("change", () => {
        const selected = editor.querySelector(".document-signature.is-selected");
        if (!selected) return;
        updateSignatureSize(controls, selected, input.dataset.signatureSize, input.value);
      });
    });
    controls.querySelector(".signature-delete").addEventListener("click", () => {
      const selected = editor.querySelector(".document-signature.is-selected");
      if (!selected) return;
      selected.remove();
      const remaining = editor.querySelector(".document-signature");
      if (remaining) {
        selectSignature(editor, remaining);
      } else {
        controls.hidden = true;
      }
    });
  }
  controls.hidden = false;
  for (const input of controls.querySelectorAll("[data-signature-size]")) {
    const dimension = input.dataset.signatureSize;
    const value = Math.round(Number.parseFloat(signature.style[dimension]));
    input.value = String(value);
  }
  controls.querySelectorAll(".signature-size-control").forEach((control) => {
    const numberInput = control.querySelector(".signature-size-number");
    control.querySelector("output").value = `${numberInput.value} px`;
  });
}

function updateSignatureSize(controls, signature, dimension, rawValue) {
  const inputs = Array.from(controls.querySelectorAll("[data-signature-size]"))
    .filter((input) => input.dataset.signatureSize === dimension);
  const min = Number(inputs[0].min);
  const max = Number(inputs[0].max);
  const parsedValue = Number(rawValue);
  const value = Math.max(min, Math.min(max, Number.isFinite(parsedValue) ? parsedValue : min));
  signature.style[dimension] = `${value}px`;
  inputs.forEach((input) => {
    input.value = String(value);
  });
  inputs[0].parentElement.querySelector("output").value = `${value} px`;
}

function resetSignatureOptions(editor) {
  const controls = editor.parentElement.querySelector(".signature-options");
  if (controls) controls.hidden = true;
}

function setSignaturePosition(signature, x, y) {
  const left = Math.max(0, Math.min(1, x));
  const top = Math.max(0, Math.min(1, y));
  signature.dataset.signatureX = String(left);
  signature.dataset.signatureY = String(top);
  signature.style.left = `${left * 100}%`;
  signature.style.top = `${top * 100}%`;
  signature.style.transform = `translate(${-left * 100}%, ${-top * 100}%)`;
}

function enableSignatureMovement(signature) {
  let dragStart;
  const editor = signature.closest(".document-editor");
  signature.addEventListener("focus", () => selectSignature(editor, signature));
  signature.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    selectSignature(editor, signature);
    event.preventDefault();
    signature.setPointerCapture(event.pointerId);
    dragStart = {
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
      x: Number(signature.dataset.signatureX),
      y: Number(signature.dataset.signatureY)
    };
    signature.classList.add("is-moving");
  });
  signature.addEventListener("pointermove", (event) => {
    if (!dragStart || event.pointerId !== dragStart.pointerId) return;
    event.preventDefault();
    const page = signature.parentElement;
    const availableWidth = Math.max(1, page.clientWidth - signature.offsetWidth);
    const availableHeight = Math.max(1, page.clientHeight - signature.offsetHeight);
    setSignaturePosition(
      signature,
      dragStart.x + (event.clientX - dragStart.clientX) / availableWidth,
      dragStart.y + (event.clientY - dragStart.clientY) / availableHeight
    );
  });
  const finishMoving = (event) => {
    if (!dragStart || event.pointerId !== dragStart.pointerId) return;
    dragStart = undefined;
    signature.classList.remove("is-moving");
  };
  signature.addEventListener("pointerup", finishMoving);
  signature.addEventListener("pointercancel", finishMoving);
  signature.addEventListener("keydown", (event) => {
    const step = event.shiftKey ? 0.05 : 0.01;
    const movement = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step]
    }[event.key];
    if (!movement) return;
    event.preventDefault();
    setSignaturePosition(
      signature,
      Number(signature.dataset.signatureX) + movement[0],
      Number(signature.dataset.signatureY) + movement[1]
    );
  });
}

function openImagePicker() {
  imageInput.click();
}

async function openCamera() {
  cameraStatus.textContent = "";
  cameraCaptureWrap.hidden = false;
  cameraOpenButton.disabled = true;
  cameraAddButton.disabled = true;
  cameraCaptureButton.disabled = true;
  cameraStatus.textContent = "Requesting camera access…";

  if (!navigator.mediaDevices?.getUserMedia) {
    cameraCaptureWrap.hidden = true;
    cameraOpenButton.disabled = false;
    cameraAddButton.disabled = false;
    cameraFileInput.click();
    return;
  }

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: 2560 },
        height: { ideal: 1920 }
      }
    });
    cameraPreview.srcObject = cameraStream;
    await cameraPreview.play();
    cameraCaptureButton.disabled = false;
    cameraStatus.textContent = "Camera is ready. Capture a photo to add it to your pages.";
  } catch (error) {
    stopCameraStream();
    cameraCaptureWrap.hidden = true;
    cameraOpenButton.disabled = false;
    cameraAddButton.disabled = false;
    const message = error instanceof DOMException && error.name === "NotAllowedError"
      ? "Camera access was denied. Allow camera permission in your browser settings, or choose images from your device."
      : error instanceof DOMException && error.name === "NotFoundError"
        ? "No camera was found. Choose images from your device instead."
        : error instanceof DOMException && error.name === "NotReadableError"
          ? "The camera is busy in another app. Close that app and try again."
          : `Could not open the camera: ${error instanceof Error ? error.message : String(error)}`;
    statusMessage.textContent = message;
  }
}

async function captureCameraImage() {
  const { videoWidth, videoHeight } = cameraPreview;
  if (!cameraStream || videoWidth <= 0 || videoHeight <= 0) {
    cameraStatus.textContent = "The camera is not ready yet. Wait for the preview and try again.";
    return;
  }

  cameraCaptureButton.disabled = true;
  cameraStatus.textContent = "Adding captured photo…";
  try {
    const canvas = document.createElement("canvas");
    canvas.width = videoWidth;
    canvas.height = videoHeight;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare the captured image.");
    context.drawImage(cameraPreview, 0, 0, videoWidth, videoHeight);
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error("Could not save the camera image."));
      }, "image/jpeg", 0.98);
    });
    const file = new File([blob], `kai-camera-${new Date().toISOString().replace(/[:.]/g, "-")}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now()
    });
    const entry = createImageEntry(file);
    images.push(entry);
    cropAnalysisPending += 1;
    statusMessage.textContent = "";
    renderImages();
    analyzeImageCrop(entry);
    closeCamera();
  } catch (error) {
    cameraCaptureButton.disabled = false;
    cameraStatus.textContent = error instanceof Error
      ? `Could not add the captured photo: ${error.message}`
      : "Could not add the captured photo.";
  }
}

function stopCameraStream() {
  cameraStream?.getTracks().forEach((track) => track.stop());
  cameraStream = undefined;
  cameraPreview.srcObject = null;
  cameraCaptureButton.disabled = true;
}

function closeCamera() {
  stopCameraStream();
  cameraCaptureWrap.hidden = true;
  cameraOpenButton.disabled = false;
  cameraAddButton.disabled = false;
  cameraStatus.textContent = "";
}

function renderImages() {
  const hasImages = images.length > 0;
  emptyState.hidden = hasImages;
  imageList.hidden = !hasImages;
  addMoreWrap.hidden = !hasImages;
  clearButton.hidden = !hasImages;
  const exportsDisabled = !hasImages || imageExportInProgress
    || images.some((entry) => !entry.cropReviewed);
  const ocrPages = images.filter((entry) => entry.ocrSelected);
  const ocrDisabled = !hasImages || imageExportInProgress || ocrPages.length === 0
    || ocrPages.some((entry) => !entry.cropReviewed);
  createButton.disabled = exportsDisabled;
  imageWordButton.disabled = exportsDisabled;
  imageOcrWordButton.disabled = ocrDisabled;
  imageCount.textContent = hasImages
    ? `${images.length} ${images.length === 1 ? "image" : "images"} selected`
    : "No images added yet";
  imageList.replaceChildren();

  images.forEach((entry, index) => {
    const { file, url } = entry;
    const card = document.createElement("article");
    card.className = "image-card";
    card.draggable = true;
    card.addEventListener("dragstart", (event) => {
      event.dataTransfer?.setData("text/plain", String(index));
      if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
    });
    card.addEventListener("dragover", (event) => {
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
    });
    card.addEventListener("drop", (event) => {
      event.preventDefault();
      const sourceIndex = Number(event.dataTransfer?.getData("text/plain"));
      if (!Number.isInteger(sourceIndex) || sourceIndex < 0 || sourceIndex >= images.length || sourceIndex === index) return;
      const [moved] = images.splice(sourceIndex, 1);
      images.splice(index, 0, moved);
      clearImageDocumentPreviews();
      renderImages();
    });

    const preview = document.createElement("img");
    preview.src = entry.previewUrl || url;
    preview.alt = file.name;
    entry.preview = preview;
    preview.draggable = false;

    const pageNumber = document.createElement("span");
    pageNumber.className = "image-index";
    pageNumber.textContent = String(index + 1);

    const removeButton = document.createElement("button");
    removeButton.className = "remove-image";
    removeButton.type = "button";
    removeButton.textContent = "×";
    removeButton.setAttribute("aria-label", `Remove ${file.name}`);
    removeButton.addEventListener("click", () => {
      const [removed] = images.splice(index, 1);
      URL.revokeObjectURL(removed.url);
      if (removed.cropPreviewUrl) URL.revokeObjectURL(removed.cropPreviewUrl);
      cropReviewQueue = cropReviewQueue.filter((entry) => entry !== removed);
      clearImageDocumentPreviews();
      renderImages();
    });

    const fileName = document.createElement("div");
    fileName.className = "image-name";
    fileName.textContent = file.name;
    fileName.title = file.name;

    const metadata = document.createElement("small");
    metadata.className = "image-metadata";
    metadata.textContent = entry.imageWidth && entry.imageHeight
      ? `${entry.imageWidth} × ${entry.imageHeight} px · ${formatBytes(file.size)}`
      : formatBytes(file.size);

    const ocrSelection = document.createElement("label");
    ocrSelection.className = "image-ocr-page-select";
    const ocrCheckbox = document.createElement("input");
    ocrCheckbox.type = "checkbox";
    ocrCheckbox.checked = entry.ocrSelected;
    ocrCheckbox.setAttribute("aria-label", `Include page ${index + 1} in OCR`);
    ocrCheckbox.addEventListener("change", () => {
      entry.ocrSelected = ocrCheckbox.checked;
      clearImageOcrPreview();
      renderImages();
    });
    const ocrLabel = document.createElement("span");
    ocrLabel.textContent = "OCR page";
    ocrSelection.append(ocrCheckbox, ocrLabel);

    card.append(preview, pageNumber, removeButton, fileName, metadata, ocrSelection);
    if (entry.cropAnalysis === "analyzing" || entry.cropAnalysis === "pending") {
      const cropStatus = document.createElement("div");
      cropStatus.className = "image-crop-status";
      cropStatus.textContent = "Checking for paper edges…";
      card.append(cropStatus);
    } else if (entry.detectedCrop) {
      const cropStatus = document.createElement("div");
      cropStatus.className = "image-crop-status";
      cropStatus.textContent = entry.cropAccepted
        ? (entry.cropAutoDetected ? "Paper-edge crop selected" : "Manual page crop selected")
        : "Paper detected · original selected";
      const reviewButton = document.createElement("button");
      reviewButton.className = "image-crop-review";
      reviewButton.type = "button";
      reviewButton.textContent = entry.cropAutoDetected ? "Preview / edit edges" : "Edit paper edges";
      reviewButton.addEventListener("click", () => reviewImageCrop(entry));
      card.append(cropStatus, reviewButton);
    } else if (entry.cropAnalysis === "ready" || entry.cropAnalysis === "error") {
      const cropStatus = document.createElement("div");
      cropStatus.className = "image-crop-status";
      cropStatus.textContent = entry.cropAnalysis === "error"
        ? "Could not analyze · original will be used"
        : "No paper edges detected · original will be used";
      card.append(cropStatus);
      if (entry.imageWidth > 1 && entry.imageHeight > 1) {
        const editEdgesButton = document.createElement("button");
        editEdgesButton.className = "image-crop-review";
        editEdgesButton.type = "button";
        editEdgesButton.textContent = "Set paper edges";
        editEdgesButton.addEventListener("click", () => reviewImageCrop(entry));
        card.append(editEdgesButton);
      }
    }
    imageList.append(card);
  });
}

function resetImageArtifactPreview() {
  imageExportArtifactBlob = null;
  imageExportArtifactName = "";
  imageArtifactPreviewWrap.hidden = true;
  imageArtifactPreview.replaceChildren();
  imageArtifactDownloadButton.disabled = true;
  imageArtifactRetryButton.hidden = true;
}

function clearImageOcrPreview() {
  imageOcrPreviewWrap.hidden = true;
  imageOcrSource.replaceChildren();
  imageOcrEditor.replaceChildren();
  imageOcrOriginalHtml = "";
  imageOcrModel = [];
  invalidateOcrWordPreview();
}

function clearImageDocumentPreviews() {
  clearImageOcrPreview();
  resetImageArtifactPreview();
}

async function showImageArtifactPreview(blob, filename) {
  imageExportArtifactBlob = blob;
  imageExportArtifactName = filename;
  imageArtifactPreviewWrap.hidden = false;
  imageArtifactPreview.replaceChildren();
  imageArtifactDownloadButton.disabled = true;
  imageArtifactRetryButton.hidden = true;
  imageArtifactPreviewNote.textContent = "Rendering preview from the generated file…";
  try {
    if (blob.type === "application/pdf") {
      const pdfjs = await loadPdfJs();
      const documentTask = pdfjs.getDocument({ data: await blob.arrayBuffer() });
      const pdf = await documentTask.promise;
      try {
        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          const page = await pdf.getPage(pageNumber);
          const baseViewport = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({ scale: Math.min(1.5, 960 / baseViewport.width) });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          canvas.setAttribute("aria-label", `Generated PDF page ${pageNumber} of ${pdf.numPages}`);
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Your browser could not render the generated PDF.");
          await page.render({ canvasContext: context, viewport }).promise;
          imageArtifactPreview.append(canvas);
        }
        imageArtifactPreviewNote.textContent =
          `Actual generated PDF · ${pdf.numPages} page${pdf.numPages === 1 ? "" : "s"}.`;
      } finally {
        await pdf.destroy();
      }
    } else {
      const mammoth = await loadDocumentLibrary("mammoth");
      const result = await mammoth.convertToHtml({ arrayBuffer: await blob.arrayBuffer() });
      const nodes = sanitizeWordPreview(result.value);
      if (nodes.length === 0) throw new Error("The generated DOCX contains no renderable preview content.");
      imageArtifactPreview.replaceChildren(...nodes);
      imageArtifactPreviewNote.textContent =
        "Preview parsed from the actual generated DOCX. Browser pagination and fonts may differ from Microsoft Word.";
    }
    imageArtifactDownloadButton.disabled = false;
  } catch (error) {
    imageArtifactPreview.replaceChildren();
    const message = document.createElement("p");
    message.textContent = error instanceof Error ? error.message : "The generated file could not be previewed.";
    imageArtifactPreview.append(message);
    imageArtifactPreviewNote.textContent = "Preview generation failed. The file is not available to download until its preview succeeds.";
    imageArtifactRetryButton.hidden = false;
  }
}

async function createPdf() {
  if (images.length === 0 || imageExportInProgress || createButton.disabled) return;

  imageExportInProgress = true;
  createButton.disabled = true;
  imageWordButton.disabled = true;
  imageOcrWordButton.disabled = true;
  createButton.textContent = "Creating…";
  statusMessage.textContent = "";
  statusMessage.classList.remove("is-success", "is-warning");

  try {
    const pageSize = pdfPageSize.value;
    const target = pdfTargetSize.selectedOptions[0];
    const targetBytes = Number(target.value);
    const shouldAutoCrop = autoCrop.checked;
    const shouldOptimize = optimizeSize.checked;
    const pages = [];
    for (const entry of images.slice()) {
      pages.push(await imageToPdfPage(
        entry.file,
        shouldAutoCrop && entry.cropAccepted,
        shouldOptimize,
        !targetBytes,
        entry.preview,
        entry.detectedCrop,
        entry.decodedImage
      ));
    }

    const blob = buildPdf(pages, pageSize);
    await showImageArtifactPreview(blob, "kai-images.pdf");
    const size = formatBytes(blob.size);
    if (targetBytes && blob.size > targetBytes) {
      statusMessage.classList.add("is-warning");
      statusMessage.textContent =
        `Created ${size} PDF, above the selected ${target.textContent} target. ` +
        "Image quality and original resolution were preserved; meeting the target would require lossy compression.";
    } else {
      statusMessage.classList.add("is-success");
      statusMessage.textContent = targetBytes
        ? `Prepared ${size} PDF and met the selected size target. Review the preview before downloading.`
        : `Prepared ${size} ${pageSize} PDF. Review the generated page preview before downloading.`;
    }
  } catch (error) {
    statusMessage.textContent = error instanceof Error
      ? `Could not create the PDF: ${error.message}`
      : "Could not create the PDF. Please try again.";
  } finally {
    imageExportInProgress = false;
    renderImages();
    createButton.innerHTML = 'Create PDF <span aria-hidden="true">→</span>';
  }
}

async function createWordFromImages() {
  if (images.length === 0 || imageExportInProgress || imageWordButton.disabled) return;
  imageExportInProgress = true;
  createButton.disabled = true;
  imageWordButton.disabled = true;
  imageOcrWordButton.disabled = true;
  imageWordButton.textContent = "Creating…";
  statusMessage.textContent = "";
  statusMessage.classList.remove("is-success", "is-warning");

  try {
    const { fitImageToPage } = await import("./pdf-to-word-core.mjs");
    const docx = await loadDocumentLibrary("docx");
    const sections = [];
    for (const entry of images.slice()) {
      const image = entry.decodedImage ?? await loadImage(entry.file);
      entry.decodedImage = image;
      const crop = autoCrop.checked && entry.cropAccepted ? entry.detectedCrop : null;
      const landscape = image.naturalWidth > image.naturalHeight;
      const pageWidth = landscape ? 1123 : 794;
      const pageHeight = landscape ? 794 : 1123;
      let data;
      let outputWidth = image.naturalWidth;
      let outputHeight = image.naturalHeight;
      if (crop?.corners) {
        const canvas = rectifyPaperToCanvas(image, crop, 3000);
        const blob = await canvasToBlob(canvas, "image/jpeg", 0.92);
        data = new Uint8Array(await blob.arrayBuffer());
        outputWidth = canvas.width;
        outputHeight = canvas.height;
      } else if (entry.file.type === "image/png") {
        data = new Uint8Array(await entry.file.arrayBuffer());
      } else if (entry.file.type === "image/jpeg") {
        const original = new Uint8Array(await entry.file.arrayBuffer());
        if (hasNormalJpegOrientation(original)) data = original;
        else {
          const canvas = document.createElement("canvas");
          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;
          const context = canvas.getContext("2d", { alpha: false });
          if (!context) throw new Error(`Your browser could not process ${entry.file.name}.`);
          context.drawImage(image, 0, 0);
          const blob = await canvasToBlob(canvas, "image/jpeg", 0.94);
          data = new Uint8Array(await blob.arrayBuffer());
        }
      } else {
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d", { alpha: false });
        if (!context) throw new Error(`Your browser could not process ${entry.file.name}.`);
        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0);
        const blob = await canvasToBlob(canvas, "image/png");
        data = new Uint8Array(await blob.arrayBuffer());
      }

      const dimensions = fitImageToPage(outputWidth, outputHeight, pageWidth, pageHeight);
      const imageRun = new window.docx.ImageRun({
        data,
        floating: fullPageImagePosition(),
        transformation: {
          width: dimensions.width,
          height: dimensions.height
        }
      });
      sections.push({
        properties: { page: a4PageProperties(landscape, true) },
        children: [new window.docx.Paragraph({
          children: [imageRun],
          alignment: window.docx.AlignmentType.CENTER,
          spacing: { before: 0, after: 0 }
        })]
      });
    }

    const documentFile = createDocxDocument(sections);
    const blob = await docx.Packer.toBlob(documentFile);
    const outputName = "kai-images.docx";
    await showImageArtifactPreview(blob, outputName);
    statusMessage.classList.add("is-success");
    statusMessage.textContent = `Prepared ${outputName} with ${images.length} image page${images.length === 1 ? "" : "s"}. Review the generated file preview before downloading.`;
  } catch (error) {
    statusMessage.textContent = error instanceof Error
      ? `Could not create the Word document: ${error.message}`
      : "Could not create the Word document. Please try again.";
  } finally {
    imageExportInProgress = false;
    imageWordButton.innerHTML = 'Create Word <span aria-hidden="true">→</span>';
    renderImages();
  }
}

async function createOcrWordFromImages() {
  const selectedImages = images.filter((entry) => entry.ocrSelected);
  if (images.length === 0 || imageExportInProgress || imageOcrWordButton.disabled) return;
  if (selectedImages.length === 0) {
    statusMessage.textContent = "Select at least one uploaded page for OCR.";
    return;
  }
  imageExportInProgress = true;
  createButton.disabled = true;
  imageWordButton.disabled = true;
  imageOcrWordButton.disabled = true;
  imageOcrWordButton.textContent = "Recognizing…";
  statusMessage.textContent = "";
  statusMessage.classList.remove("is-success", "is-warning");

  try {
    if (!window.KaiOcr) throw new Error("The OCR module could not load. Reload the page and try again.");
    const { layoutRecognizedImageLines } = await import("./image-ocr-word-core.mjs");
    const recognizedPages = [];
    for (const [index, entry] of selectedImages.entries()) {
      statusMessage.textContent = `Recognizing text in image ${index + 1} of ${selectedImages.length}…`;
      const image = entry.decodedImage ?? await loadImage(entry.file);
      entry.decodedImage = image;
      const crop = autoCrop.checked && entry.cropAccepted ? entry.detectedCrop : null;
      let canvas = crop?.corners
        ? scaleOcrCanvas(rectifyPaperToCanvas(image, crop, 3000), 3000)
        : createImageOcrCanvas(image, 3000);
      const reportProgress = (progress) => {
        if (progress.status === "recognizing text") {
          statusMessage.textContent =
            `Recognizing image ${index + 1} of ${selectedImages.length} (${Math.round(progress.progress * 100)}%)…`;
        }
      };
      let result = await window.KaiOcr.recognize(canvas, reportProgress, {
        language: imageOcrLanguage.value
      });
      const layoutLines = () => layoutRecognizedImageLines(getRecognizedImageLines(result), {
        imageWidth: canvas.width,
        imageHeight: canvas.height,
        pageWidthTwips: canvas.width > canvas.height ? 16838 : 11906,
        pageHeightTwips: canvas.width > canvas.height ? 11906 : 16838
      });
      let recognizedLines = layoutLines();
      if (recognizedLines.length === 0 && crop?.corners) {
        statusMessage.textContent =
          `No text found in the selected crop for page ${index + 1}; retrying the original image…`;
        canvas = createImageOcrCanvas(image, 3000);
        result = await window.KaiOcr.recognize(canvas, reportProgress, {
          language: imageOcrLanguage.value
        });
        recognizedLines = layoutLines();
      }
      if (recognizedLines.length === 0) {
        statusMessage.textContent =
          `No text found on page ${index + 1}; improving contrast and retrying OCR…`;
        canvas = createEnhancedImageOcrCanvas(image, 3000);
        result = await window.KaiOcr.recognize(canvas, reportProgress, {
          language: imageOcrLanguage.value
        });
        recognizedLines = layoutLines();
      }
      if (recognizedLines.length === 0) {
        throw new Error(
          `OCR could not recognize text in ${entry.file.name}, even after improving image contrast. Check that the page is upright and readable, or select the language used in the image.`
        );
      }

      recognizedPages.push({
        entry,
        lines: recognizedLines,
        landscape: canvas.width > canvas.height,
        width: canvas.width,
        height: canvas.height
      });
    }

    renderImageOcrPreview(recognizedPages);
    statusMessage.classList.add("is-success");
    statusMessage.textContent =
      `OCR finished for ${recognizedPages.length} selected page${recognizedPages.length === 1 ? "" : "s"}. Review and correct the editable text before generating Word.`;
  } catch (error) {
    statusMessage.textContent = error instanceof Error
      ? `Could not create the OCR Word document: ${error.message}`
      : "Could not create the OCR Word document. Please try again.";
  } finally {
    imageExportInProgress = false;
    imageOcrWordButton.innerHTML = 'Create Word (OCR) <span aria-hidden="true">→</span>';
    renderImages();
  }
}

function renderImageOcrPreview(pages) {
  imageOcrSource.replaceChildren();
  imageOcrEditor.replaceChildren();
  pages.forEach(({ entry, lines, landscape, width, height }, pageIndex) => {
    const sourceCard = document.createElement("figure");
    sourceCard.className = "image-ocr-source-page";
    const image = document.createElement("img");
    image.src = entry.previewUrl || entry.url;
    image.alt = `Original page ${pageIndex + 1}: ${entry.file.name}`;
    const caption = document.createElement("figcaption");
    caption.textContent = `Page ${pageIndex + 1} · ${width} × ${height}`;
    sourceCard.append(image, caption);
    imageOcrSource.append(sourceCard);

    const page = document.createElement("section");
    page.className = "document-page";
    page.dataset.pdfLines = "true";
    page.dataset.landscape = String(landscape);
    page.dataset.imageWidth = String(width);
    page.dataset.imageHeight = String(height);
    page.contentEditable = "true";
    page.setAttribute("aria-label", `Editable OCR page ${pageIndex + 1}`);
    const pageWidthTwips = landscape ? 16838 : 11906;
    const contentWidthTwips = pageWidthTwips - 1700;
    lines.forEach((line) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = line.text;
      paragraph.dataset.pdfLine = "true";
      paragraph.dataset.pdfIndent = String(line.leftIndent / 20);
      paragraph.dataset.pdfBefore = String(line.spacingBefore / 20);
      paragraph.dataset.docxSize = String(line.fontSize);
      if (line.leftIndent > 0) {
        paragraph.style.marginLeft = `${Math.min(100, line.leftIndent / contentWidthTwips * 100)}%`;
      }
      if (Number.isFinite(line.confidence) && line.confidence < 60) {
        paragraph.classList.add("image-ocr-low-confidence");
        paragraph.title = `Low OCR confidence (${Math.round(line.confidence)}%). Check this text.`;
      }
      page.append(paragraph);
    });
    imageOcrEditor.append(page);
  });
  imageOcrOriginalHtml = imageOcrEditor.innerHTML;
  imageOcrPreviewWrap.hidden = false;
  syncImageOcrModel();
  imageOcrPreviewWrap.scrollIntoView({ behavior: "smooth", block: "start" });
}

function syncImageOcrModel() {
  imageOcrModel = Array.from(imageOcrEditor.querySelectorAll(":scope > .document-page"))
    .map((page) => ({
      html: page.innerHTML,
      landscape: page.dataset.landscape === "true",
      width: Number(page.dataset.imageWidth) || 0,
      height: Number(page.dataset.imageHeight) || 0
    }));
  invalidateOcrWordPreview();
}

function invalidateOcrWordPreview() {
  imageOcrGeneratedBlob = null;
  imageOcrGeneratedFilename = "";
  imageOcrDownloadButton.disabled = true;
  imageOcrDownloadButton.textContent = "Download reviewed file";
  imageOcrFinalPreview.replaceChildren();
  imageOcrFinalPreview.hidden = true;
  imageOcrFinalNote.hidden = true;
}

function createOcrModelEditor() {
  const modelEditor = document.createElement("div");
  for (const modelPage of imageOcrModel) {
    const page = document.createElement("section");
    page.className = "document-page";
    page.dataset.landscape = String(modelPage.landscape);
    page.dataset.imageWidth = String(modelPage.width);
    page.dataset.imageHeight = String(modelPage.height);
    page.innerHTML = modelPage.html;
    modelEditor.append(page);
  }
  return modelEditor;
}

function sanitizeOcrExportEditor(editor) {
  const safeTags = new Set([
    "A", "B", "BR", "DIV", "EM", "H1", "H2", "H3", "H4", "H5", "H6",
    "IMG", "LI", "OL", "P", "S", "SECTION", "SPAN", "STRIKE", "STRONG",
    "TABLE", "TBODY", "TD", "TH", "THEAD", "TR", "U", "UL"
  ]);
  editor.querySelectorAll("*").forEach((element) => {
    if (!safeTags.has(element.tagName)) {
      element.replaceWith(...element.childNodes);
      return;
    }
    for (const attribute of Array.from(element.attributes)) {
      const name = attribute.name.toLowerCase();
      const allowed = ["style", "href", "src", "alt", "colspan", "rowspan"];
      if (name.startsWith("on") || !allowed.includes(name)) element.removeAttribute(attribute.name);
    }
    if (element.hasAttribute("style") && /url\s*\(|expression\s*\(/i.test(element.getAttribute("style"))) {
      element.removeAttribute("style");
    }
    if (element.tagName === "A" && !/^(https?:|mailto:)/i.test(element.getAttribute("href") ?? "")) {
      element.removeAttribute("href");
    }
    if (element.tagName === "IMG" && !/^(data:image\/(png|jpeg|gif|webp);|blob:)/i.test(element.getAttribute("src") ?? "")) {
      element.remove();
    }
  });
  return editor;
}

function markdownInline(node) {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE) return "";
  const content = Array.from(node.childNodes, markdownInline).join("");
  if (["STRONG", "B"].includes(node.tagName)) return `**${content}**`;
  if (["EM", "I"].includes(node.tagName)) return `*${content}*`;
  if (["S", "STRIKE"].includes(node.tagName)) return `~~${content}~~`;
  if (node.tagName === "BR") return "  \n";
  if (node.tagName === "A") {
    const href = node.getAttribute("href");
    return href && /^(https?:|mailto:)/i.test(href) ? `[${content}](${href})` : content;
  }
  return content;
}

function serializeOcrMarkdown(editor) {
  const pageMarkdown = Array.from(editor.children, (page) => {
    const blocks = [];
    for (const block of page.children) {
      if (/^H[1-6]$/.test(block.tagName)) {
        blocks.push(`${"#".repeat(Number(block.tagName[1]))} ${markdownInline(block).trim()}`);
      } else if (block.tagName === "UL" || block.tagName === "OL") {
        Array.from(block.children).forEach((item, index) => {
          blocks.push(block.tagName === "UL"
            ? `- ${markdownInline(item).trim()}`
            : `${index + 1}. ${markdownInline(item).trim()}`);
        });
      } else if (block.tagName === "TABLE") {
        const rows = Array.from(block.querySelectorAll("tr"), (row) =>
          `| ${Array.from(row.children, (cell) => markdownInline(cell).trim()).join(" | ")} |`);
        if (rows.length) {
          blocks.push(rows[0], `| ${rows[0].split("|").slice(1, -1).map(() => "---").join(" | ")} |`, ...rows.slice(1));
        }
      } else {
        const text = markdownInline(block).trim();
        if (text) blocks.push(text);
      }
    }
    return blocks.join("\n\n");
  });
  return pageMarkdown.filter(Boolean).join("\n\n---\n\n");
}

async function generateOcrOutputPreview() {
  if (!imageOcrEditor.querySelector(".document-page") || imageOcrGenerateButton.disabled) return;
  imageOcrGenerateButton.disabled = true;
  imageOcrGenerateButton.textContent = "Generating and rendering…";
  statusMessage.classList.remove("is-success");
  statusMessage.textContent = "Generating the selected output from your edited preview…";
  try {
    const modelEditor = createOcrModelEditor();
    const outputType = imageOcrOutputType.value;
    let blob;
    let filename;
    let previewNote;
    imageOcrFinalPreview.replaceChildren();
    if (outputType === "docx") {
      const docx = await loadDocumentLibrary("docx");
      const sections = await createWordSectionsFromPreview(modelEditor, false);
      if (sections.length === 0) throw new Error("The edited preview has no exportable text.");
      const documentFile = createDocxDocument(sections);
      blob = await docx.Packer.toBlob(documentFile);
      filename = "kai-images-ocr.docx";
      const [mammoth, JSZip] = await Promise.all([
        loadDocumentLibrary("mammoth"),
        loadDocumentLibrary("JSZip")
      ]);
      const result = await mammoth.convertToHtml({ arrayBuffer: await blob.arrayBuffer() });
      const previewNodes = sanitizeWordPreview(result.value);
      if (previewNodes.length === 0) throw new Error("The generated Word file could not be rendered for preview.");
      const wordPackage = await JSZip.loadAsync(blob);
      const documentXml = await wordPackage.file("word/document.xml")?.async("text");
      if (!documentXml) throw new Error("The generated Word file is missing its document content.");
      const artifactPreviewNodes = applyDocxParagraphIndentation(previewNodes, documentXml);
      imageOcrFinalPreview.replaceChildren(...artifactPreviewNodes);
      previewNote = "Preview parsed from the generated DOCX artifact; pagination may differ from Microsoft Word.";
    } else if (outputType === "txt") {
      const text = Array.from(modelEditor.children, (page) => page.innerText.trim()).join("\n\n");
      blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      filename = "kai-images-ocr.txt";
      const preview = document.createElement("pre");
      preview.textContent = await blob.text();
      imageOcrFinalPreview.append(preview);
      previewNote = "Preview of the generated plain-text file.";
    } else if (outputType === "html") {
      const safeEditor = sanitizeOcrExportEditor(modelEditor);
      const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>OCR document</title><style>body{font:12pt/1.5 Arial,sans-serif;max-width:900px;margin:2rem auto;padding:0 1rem;color:#172f3b}.document-page{margin-bottom:2rem}.document-page+ .document-page{break-before:page}</style></head><body>${safeEditor.innerHTML}</body></html>`;
      blob = new Blob([html], { type: "text/html;charset=utf-8" });
      filename = "kai-images-ocr.html";
      const frame = document.createElement("iframe");
      frame.setAttribute("sandbox", "");
      frame.title = "Generated OCR HTML preview";
      frame.srcdoc = await blob.text();
      imageOcrFinalPreview.append(frame);
      previewNote = "Sandboxed preview of the generated HTML file; active scripts are disabled.";
    } else if (outputType === "markdown") {
      const markdown = serializeOcrMarkdown(modelEditor);
      blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
      filename = "kai-images-ocr.md";
      const preview = document.createElement("pre");
      preview.textContent = await blob.text();
      imageOcrFinalPreview.append(preview);
      previewNote = "Preview of the generated Markdown source.";
    } else {
      throw new Error("Choose a supported OCR output format.");
    }
    imageOcrGeneratedBlob = blob;
    imageOcrGeneratedFilename = filename;
    imageOcrDownloadButton.disabled = false;
    imageOcrFinalPreview.hidden = false;
    imageOcrFinalNote.hidden = false;
    imageOcrFinalNote.textContent = previewNote;
    imageOcrDownloadButton.textContent = `Download ${filename}`;
    statusMessage.classList.add("is-success");
    statusMessage.textContent = `The ${filename} preview is ready. Download the same generated file when it looks right.`;
    imageOcrFinalPreview.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    statusMessage.textContent = error instanceof Error
      ? `Could not generate the selected preview: ${error.message}`
      : "Could not generate the selected preview. Please try again.";
  } finally {
    imageOcrGenerateButton.disabled = false;
    imageOcrGenerateButton.textContent = "Regenerate preview";
  }
}

function applyDocxParagraphIndentation(previewNodes, documentXml) {
  const wordNamespace = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const parsedXml = new DOMParser().parseFromString(documentXml, "application/xml");
  if (parsedXml.querySelector("parsererror")) {
    throw new Error("The generated Word paragraph formatting could not be read.");
  }
  const wordParagraphs = Array.from(parsedXml.getElementsByTagNameNS(wordNamespace, "p"));
  const preview = document.createElement("div");
  preview.append(...previewNodes);
  const previewParagraphs = Array.from(preview.querySelectorAll("p"));
  for (const [index, wordParagraph] of wordParagraphs.entries()) {
    const paragraph = previewParagraphs[index];
    if (!paragraph) break;
    const indent = wordParagraph.getElementsByTagNameNS(wordNamespace, "ind")[0];
    const leftTwips = Number.parseFloat(indent?.getAttributeNS(wordNamespace, "left") ?? "");
    if (Number.isFinite(leftTwips) && leftTwips > 0) {
      paragraph.style.marginLeft = `${leftTwips / 15}px`;
    }
  }
  return Array.from(preview.childNodes);
}

function createImageOcrCanvas(image, maxDimension) {
  const scale = Math.min(2, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Your browser could not prepare the image for OCR.");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function getRecognizedImageLines(result) {
  const lines = Array.isArray(result.data?.lines) ? result.data.lines : [];
  if (lines.some((line) => typeof line.text === "string" && line.text.trim())) return lines;
  const text = typeof result.data?.text === "string" ? result.data.text : "";
  return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => ({ text: line }));
}

function createEnhancedImageOcrCanvas(image, maxDimension) {
  const canvas = createImageOcrCanvas(image, maxDimension);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Your browser could not enhance the image for OCR.");
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = imageData.data;
  const histogram = new Uint32Array(256);
  let luminanceTotal = 0;

  for (let index = 0; index < pixels.length; index += 4) {
    const luminance = Math.round(
      pixels[index] * 0.299 + pixels[index + 1] * 0.587 + pixels[index + 2] * 0.114
    );
    pixels[index] = luminance;
    histogram[luminance] += 1;
    luminanceTotal += luminance;
  }

  const pixelCount = pixels.length / 4;
  let backgroundCutoff = Math.round(pixelCount * 0.01);
  let foregroundCutoff = Math.round(pixelCount * 0.99);
  let low = 0;
  let high = 255;
  let cumulative = 0;
  for (let value = 0; value < histogram.length; value += 1) {
    cumulative += histogram[value];
    if (cumulative >= backgroundCutoff) {
      low = value;
      break;
    }
  }
  cumulative = 0;
  for (let value = 0; value < histogram.length; value += 1) {
    cumulative += histogram[value];
    if (cumulative >= foregroundCutoff) {
      high = value;
      break;
    }
  }

  if (high <= low) return canvas;
  const thresholdHistogram = new Uint32Array(256);
  const range = Math.max(1, high - low);
  let thresholdPixelCount = 0;
  for (let value = low; value <= high; value += 1) {
    const stretched = Math.max(0, Math.min(255, Math.round(((value - low) / range) * 255)));
    thresholdHistogram[stretched] += histogram[value];
    thresholdPixelCount += histogram[value];
  }
  let weightedTotal = 0;
  for (let value = 0; value < thresholdHistogram.length; value += 1) {
    weightedTotal += value * thresholdHistogram[value];
  }
  let backgroundWeight = 0;
  let backgroundTotal = 0;
  let threshold = 127;
  let bestVariance = -1;
  for (let value = 0; value < thresholdHistogram.length; value += 1) {
    backgroundWeight += thresholdHistogram[value];
    if (backgroundWeight === 0) continue;
    const foregroundWeight = thresholdPixelCount - backgroundWeight;
    if (foregroundWeight === 0) break;
    backgroundTotal += value * thresholdHistogram[value];
    const meanDifference = backgroundTotal / backgroundWeight - (weightedTotal - backgroundTotal) / foregroundWeight;
    const variance = backgroundWeight * foregroundWeight * meanDifference * meanDifference;
    if (variance > bestVariance) {
      bestVariance = variance;
      threshold = value;
    }
  }

  const darkBackground = luminanceTotal / pixelCount < 127;
  for (let index = 0; index < pixels.length; index += 4) {
    const stretched = Math.max(0, Math.min(255, Math.round(((pixels[index] - low) / range) * 255)));
    const isForeground = darkBackground ? stretched > threshold : stretched <= threshold;
    const value = isForeground ? 0 : 255;
    pixels[index] = value;
    pixels[index + 1] = value;
    pixels[index + 2] = value;
  }
  context.putImageData(imageData, 0, 0);
  return canvas;
}

function scaleOcrCanvas(source, maxDimension) {
  const scale = Math.min(2, maxDimension / Math.max(source.width, source.height));
  if (scale === 1) return source;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Your browser could not prepare the image for OCR.");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

async function imageToPdfPage(file, shouldAutoCrop, shouldOptimizeSize, useFastCompression = true, preview, selectedCrop, decodedImage) {
  const image = decodedImage
    ?? (file.type === "image/jpeg" && preview?.complete && preview.naturalWidth ? preview : await loadImage(file));
  const crop = shouldAutoCrop ? selectedCrop || await detectPaperCrop(image) : null;
  const sourceWidth = crop?.width ?? image.naturalWidth;
  const sourceHeight = crop?.height ?? image.naturalHeight;

  if (!crop && file.type === "image/jpeg") {
    const original = new Uint8Array(await file.arrayBuffer());
    if (hasNormalJpegOrientation(original)) {
      return {
        width: image.naturalWidth,
        height: image.naturalHeight,
        data: shouldOptimizeSize ? stripJpegMetadata(original) : original,
        filter: "DCTDecode"
      };
    }
  }

  const decodeParameters = `/DecodeParms << /Predictor 15 /Colors 3 /BitsPerComponent 8 /Columns ${sourceWidth} >>`;
  const fastCompression = shouldOptimizeSize && useFastCompression;
  if (!crop && fastCompression && file.type === "image/png") {
    const data = await readPdfCompatiblePng(file, sourceWidth, sourceHeight);
    if (data) return { width: sourceWidth, height: sourceHeight, data, filter: "FlateDecode", decodeParameters };
  }

  const canvas = document.createElement("canvas");
  canvas.width = sourceWidth;
  canvas.height = sourceHeight;

  const context = canvas.getContext("2d", { alpha: false, willReadFrequently: true });
  if (!context) throw new Error("Your browser could not process an image.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  if (crop?.corners) drawRectifiedPaper(context, image, crop, sourceWidth, sourceHeight);
  else context.drawImage(image, 0, 0, sourceWidth, sourceHeight);

  if (fastCompression) {
    const png = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    const data = png && await readPdfCompatiblePng(png, sourceWidth, sourceHeight);
    if (data) return { width: sourceWidth, height: sourceHeight, data, filter: "FlateDecode", decodeParameters };
  }

  if (shouldOptimizeSize && typeof CompressionStream === "undefined") {
    throw new Error("Lossless image compression is not supported by this browser. Update your browser and try again.");
  }

  const data = await encodeCanvasRgb(context, sourceWidth, sourceHeight, shouldOptimizeSize);
  return {
    width: sourceWidth,
    height: sourceHeight,
    data: data.bytes,
    filter: data.compressed ? "FlateDecode" : undefined,
    decodeParameters: data.compressed ? decodeParameters : undefined
  };
}

async function readPdfCompatiblePng(file, width, height) {
  if (file.size < 33) return null;
  const header = await file.slice(0, 29).arrayBuffer();
  const signature = new DataView(header);
  // PDF can reuse the PNG scanlines if they contain standard RGB samples with no alpha or interlacing.
  if (signature.getUint32(0) !== 0x89504e47 || signature.getUint32(4) !== 0x0d0a1a0a || signature.getUint32(8) !== 13
    || signature.getUint32(12) !== 0x49484452 || signature.getUint32(16) !== width || signature.getUint32(20) !== height
    || signature.getUint32(24) !== 0x08020000 || signature.getUint8(28) !== 0) return null;

  const view = new DataView(await file.arrayBuffer());
  const bytes = new Uint8Array(view.buffer);
  const chunks = [];
  let size = 0;
  for (let offset = 33; offset + 12 <= bytes.length;) {
    const length = view.getUint32(offset);
    const start = offset + 8;
    const end = start + length;
    if (end + 4 > bytes.length) return null;
    const type = String.fromCharCode(...bytes.subarray(offset + 4, start));
    if (type === "IDAT") {
      chunks.push(bytes.subarray(start, end));
      size += length;
    } else if (type === "IEND" && length === 0 && size > 0) {
      if (chunks.length === 1) return chunks[0];
      const data = new Uint8Array(size);
      let position = 0;
      for (const chunk of chunks) {
        data.set(chunk, position);
        position += chunk.length;
      }
      return data;
    } else if (["acTL", "tRNS", "iCCP", "gAMA", "cHRM", "cICP", "eXIf"].includes(type)) {
      return null;
    }
    offset = end + 4;
  }
  return null;
}

async function encodeCanvasRgb(context, width, height, shouldCompress) {
  const compression = shouldCompress ? new CompressionStream("deflate") : null;
  const writer = compression?.writable.getWriter();
  const compressed = compression
    ? new Response(compression.readable).arrayBuffer()
    : null;
  const output = shouldCompress ? null : new Uint8Array(width * height * 3);
  const rowsPerChunk = 64;
  const rowLength = width * 3 + (shouldCompress ? 1 : 0);

  for (let y = 0; y < height; y += rowsPerChunk) {
    const rowCount = Math.min(rowsPerChunk, height - y);
    const pixels = context.getImageData(0, y, width, rowCount).data;
    const rgb = output ?? new Uint8Array(rowLength * rowCount);
    let source = 0;
    let target = output ? y * rowLength : 0;
    for (let row = 0; row < rowCount; row += 1) {
      if (shouldCompress) target += 1;
      for (let x = 0; x < width; x += 1) {
        rgb[target++] = pixels[source++];
        rgb[target++] = pixels[source++];
        rgb[target++] = pixels[source++];
        source += 1;
      }
    }
    if (writer) await writer.write(rgb);
  }
  if (writer && compressed) {
    await writer.close();
    return { bytes: new Uint8Array(await compressed), compressed: true };
  }

  return { bytes: output, compressed: false };
}

function hasNormalJpegOrientation(bytes) {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return false;
  let offset = 2;
  while (offset + 4 < bytes.length) {
    if (bytes[offset] !== 0xff) return false;
    const marker = bytes[offset + 1];
    offset += 2;
    if (marker === 0xd9 || marker === 0xda) break;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    const segmentLength = bytes[offset] * 256 + bytes[offset + 1];
    if (segmentLength < 2 || offset + segmentLength > bytes.length) return false;
    if (marker === 0xe1 && segmentLength >= 16
      && String.fromCharCode(...bytes.subarray(offset + 2, offset + 8)) === "Exif\u0000\u0000") {
      const tiff = offset + 8;
      const littleEndian = bytes[tiff] === 0x49 && bytes[tiff + 1] === 0x49;
      if (!littleEndian && !(bytes[tiff] === 0x4d && bytes[tiff + 1] === 0x4d)) return false;
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      if (view.getUint16(tiff + 2, littleEndian) !== 42) return false;
      const directory = tiff + view.getUint32(tiff + 4, littleEndian);
      if (directory + 2 > bytes.length) return false;
      const entries = view.getUint16(directory, littleEndian);
      for (let index = 0; index < entries; index += 1) {
        const entry = directory + 2 + index * 12;
        if (entry + 12 > bytes.length) return false;
        if (view.getUint16(entry, littleEndian) === 0x0112) {
          return view.getUint16(entry + 8, littleEndian) === 1;
        }
      }
      return true;
    }
    offset += segmentLength;
  }
  return true;
}

function stripJpegMetadata(bytes) {
  const segments = [bytes.subarray(0, 2)];
  let offset = 2;

  while (offset + 1 < bytes.length) {
    const segmentStart = offset;
    if (bytes[offset] !== 0xff) return bytes;
    while (offset < bytes.length && bytes[offset] === 0xff) offset += 1;
    if (offset >= bytes.length) return bytes;
    const marker = bytes[offset++];

    if (marker === 0xda || marker === 0xd9) {
      segments.push(bytes.subarray(segmentStart));
      break;
    }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      segments.push(bytes.subarray(segmentStart, offset));
      continue;
    }

    if (offset + 2 > bytes.length) return bytes;
    const segmentLength = bytes[offset] * 256 + bytes[offset + 1];
    const segmentEnd = offset + segmentLength;
    if (segmentLength < 2 || segmentEnd > bytes.length) return bytes;

    if (marker !== 0xe1 && marker !== 0xed && marker !== 0xfe) {
      segments.push(bytes.subarray(segmentStart, segmentEnd));
    }
    offset = segmentEnd;
  }

  const outputLength = segments.reduce((sum, segment) => sum + segment.length, 0);
  const output = new Uint8Array(outputLength);
  let outputOffset = 0;
  for (const segment of segments) {
    output.set(segment, outputOffset);
    outputOffset += segment.length;
  }
  return outputLength > 2 ? output : bytes;
}

async function detectPaperCrop(image) {
  documentCropCore = await import("./document-crop-core.mjs");
  const { createPaperMask, findLargestPaperRegion, fitPaperQuadrilateral } = documentCropCore;
  const maxDimension = 900;
  const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Your browser could not inspect an image for auto-cropping.");
  context.drawImage(image, 0, 0, width, height);
  const pixels = context.getImageData(0, 0, width, height).data;

  const total = width * height;
  const { mask: isPaper, count: paperPixels } = createPaperMask(pixels, width, height);
  if (paperPixels / total > 0.95) return null;

  const region = findLargestPaperRegion(isPaper, width, height);
  if (!region || region.count / total < 0.12) return null;
  const bounds = region;
  const boxWidth = bounds.maxX - bounds.minX + 1;
  const boxHeight = bounds.maxY - bounds.minY + 1;
  if (boxWidth / width < 0.3 || boxHeight / height < 0.3
    || region.count / (boxWidth * boxHeight) < 0.35) {
    return null;
  }

  const orderedCorners = fitPaperQuadrilateral(region.extremePoints, width, height);
  if (!orderedCorners) return null;

  const center = orderedCorners.reduce((point, corner) => ({
    x: point.x + corner.x / 4,
    y: point.y + corner.y / 4
  }), { x: 0, y: 0 });
  const margin = Math.max(1, Math.round(Math.min(width, height) * 0.006));
  const fullResolutionCorners = orderedCorners.map((corner) => {
    const dx = corner.x - center.x;
    const dy = corner.y - center.y;
    const length = Math.hypot(dx, dy) || 1;
    return {
      x: Math.max(0, Math.min(image.naturalWidth - 1, Math.round((corner.x + dx / length * margin) / scale))),
      y: Math.max(0, Math.min(image.naturalHeight - 1, Math.round((corner.y + dy / length * margin) / scale)))
    };
  });
  const [topLeft, topRight, bottomRight, bottomLeft] = fullResolutionCorners;
  const topLength = Math.hypot(topRight.x - topLeft.x, topRight.y - topLeft.y);
  const bottomLength = Math.hypot(bottomRight.x - bottomLeft.x, bottomRight.y - bottomLeft.y);
  const leftLength = Math.hypot(bottomLeft.x - topLeft.x, bottomLeft.y - topLeft.y);
  const rightLength = Math.hypot(bottomRight.x - topRight.x, bottomRight.y - topRight.y);

  return {
    corners: fullResolutionCorners,
    width: Math.max(1, Math.round((topLength + bottomLength) / 2)),
    height: Math.max(1, Math.round((leftLength + rightLength) / 2))
  };
}

function loadImage(file) {
  if (file.type === "image/tiff" || /\.tiff?$/i.test(file.name)) {
    return loadTiffImage(file);
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not open ${file.name}.`));
    };
    image.src = url;
  });
}

async function loadTiffImage(file) {
  const decoder = await loadDocumentLibrary("UTIF");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const ifds = decoder.decode(bytes);
  const firstPage = ifds[0];
  const width = firstPage?.t256?.[0] ?? firstPage?.width;
  const height = firstPage?.t257?.[0] ?? firstPage?.height;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
    throw new Error(`Could not read the TIFF dimensions for ${file.name}.`);
  }
  if (width * height > 50_000_000) {
    throw new Error(`${file.name} exceeds the 50 megapixel browser processing limit.`);
  }
  decoder.decodeImage(bytes, firstPage);
  const pixels = decoder.toRGBA8(firstPage);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error(`Your browser could not decode ${file.name}.`);
  context.putImageData(new ImageData(new Uint8ClampedArray(pixels), width, height), 0, 0);
  const image = new Image();
  image.src = canvas.toDataURL("image/png");
  await image.decode();
  return image;
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Your browser could not prepare the image."));
    }, type, quality);
  });
}

function buildPdf(pages, paperSize) {
  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let length = 0;
  const paperDimensions = {
    A3: [841.89, 1190.55],
    A4: [595.28, 841.89],
    A5: [419.53, 595.28],
    Letter: [612, 792],
    Legal: [612, 1008]
  };
  const [portraitWidth, portraitHeight] = paperDimensions[paperSize] ?? paperDimensions.A4;

  const append = (chunk) => {
    chunks.push(chunk);
    length += chunk.length;
  };
  const appendText = (text) => append(encoder.encode(text));
  const addObject = (id, body) => {
    offsets[id] = length;
    appendText(`${id} 0 obj\n`);
    append(typeof body === "string" ? encoder.encode(body) : body);
    appendText("\nendobj\n");
  };

  appendText("%PDF-1.4\n");
  addObject(1, "<< /Type /Catalog /Pages 2 0 R >>");
  const pageRefs = pages.map((_, index) => `${3 + index * 3} 0 R`).join(" ");
  addObject(2, `<< /Type /Pages /Kids [${pageRefs}] /Count ${pages.length} >>`);

  pages.forEach((page, index) => {
    const pageId = 3 + index * 3;
    const contentId = pageId + 1;
    const imageId = pageId + 2;
    const landscape = page.width > page.height;
    const pageWidth = landscape ? portraitHeight : portraitWidth;
    const pageHeight = landscape ? portraitWidth : portraitHeight;
    const scale = Math.min(pageWidth / page.width, pageHeight / page.height);
    const imageWidth = page.width * scale;
    const imageHeight = page.height * scale;
    const x = (pageWidth - imageWidth) / 2;
    const y = (pageHeight - imageHeight) / 2;
    const content = `q\n${imageWidth.toFixed(3)} 0 0 ${imageHeight.toFixed(3)} ${x.toFixed(3)} ${y.toFixed(3)} cm\n/Im0 Do\nQ\n`;
    const filter = page.filter ? `/Filter /${page.filter}` : "";
    const imageDictionary = `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 ${filter} ${page.decodeParameters ?? ""} /Length ${page.data.length} >>\nstream\n`;

    addObject(pageId, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`);
    const contentBytes = encoder.encode(content);
    addObject(contentId, `<< /Length ${contentBytes.length} >>\nstream\n${content}endstream`);
    offsets[imageId] = length;
    appendText(`${imageId} 0 obj\n${imageDictionary}`);
    append(page.data);
    appendText("\nendstream\nendobj\n");
  });

  const xrefOffset = length;
  appendText(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  for (let id = 1; id < offsets.length; id += 1) {
    appendText(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  }
  appendText(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  return new Blob(chunks, { type: "application/pdf" });
}

async function convertWordToPdf() {
  const file = wordInput.files?.[0];
  if (!file || wordConvertButton.disabled) return;
  wordConvertButton.disabled = true;
  wordConvertButton.textContent = wordPreviewReady ? "Preparing PDF…" : "Loading preview…";
  wordStatus.textContent = "";
  wordStatus.classList.remove("is-success");

  try {
    if (!wordPreviewReady) {
      const [mammoth] = await Promise.all([loadDocumentLibrary("mammoth"), loadDocumentLibrary("JSZip")]);
      const result = await mammoth.convertToHtml({
        arrayBuffer: await file.arrayBuffer()
      });
      const previewNodes = sanitizeWordPreview(result.value);
      wordEditor.replaceChildren(...previewNodes);
      await applyWordParagraphLayout(file, wordEditor);
      await applyWordFontInformation(file, wordEditor);
      removeTrailingEmptyBlocks(wordEditor);
      if (!wordEditor.textContent.trim() && !wordEditor.querySelector("img, table")) {
        throw new Error("No printable content was found in this Word document.");
      }
      wordPreviewReady = true;
      wordPreviewWrap.hidden = false;
      wordConvertButton.innerHTML = 'Convert edited preview to PDF <span aria-hidden="true">→</span>';
      wordStatus.classList.add("is-success");
      wordStatus.textContent = result.messages.length
        ? "Preview ready. Embedded fonts are retained; fonts missing from the file and device may be substituted. Some Word formatting may differ."
        : "Preview ready. Embedded fonts are retained; fonts missing from the file and device may be substituted.";
      wordPreviewWrap.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const printPreview = wordEditor.cloneNode(true);
    printPreview.querySelectorAll(".signature-pad").forEach((pad) => pad.remove());
    printDocument.replaceChildren(printPreview);
    await Promise.all(Array.from(printPreview.querySelectorAll("img"))
      .map((image) => image.decode()));
    document.title = `${file.name.replace(/\.docx$/i, "")}.pdf`;
    document.body.classList.add("printing");
    printDocument.hidden = false;
    window.clearTimeout(printCleanupTimer);
    window.print();
    wordStatus.classList.add("is-success");
    wordStatus.textContent = "Print dialog opened. Choose Save as PDF to download your edited document.";
    printCleanupTimer = window.setTimeout(cleanupPrintDocument, 60000);
  } catch (error) {
    wordStatus.textContent = error instanceof Error
      ? `Could not convert this Word file: ${error.message}`
      : "Could not convert this Word file. Please try another .docx.";
  } finally {
    wordConvertButton.disabled = !wordInput.files?.[0];
    if (wordPreviewReady) {
      wordConvertButton.innerHTML = 'Convert edited preview to PDF <span aria-hidden="true">→</span>';
    } else {
      wordConvertButton.innerHTML = 'Preview Word document <span aria-hidden="true">→</span>';
    }
  }
}

function sanitizeWordPreview(html) {
  const allowedTags = new Set([
    "A", "B", "BLOCKQUOTE", "BR", "CAPTION", "CODE", "DIV", "EM", "H1", "H2",
    "COL", "COLGROUP", "H3", "H4", "HR", "I", "IMG", "LI", "OL", "P", "PRE",
    "S", "SPAN", "STRONG", "SUB", "SUP", "TABLE", "TBODY", "TD", "TH",
    "THEAD", "TR", "U", "UL"
  ]);
  const parsed = new DOMParser().parseFromString(html, "text/html");

  function copySafeNode(node) {
    if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent);
    if (node.nodeType !== Node.ELEMENT_NODE || !allowedTags.has(node.tagName)) {
      const fragment = document.createDocumentFragment();
      node.childNodes.forEach((child) => fragment.append(copySafeNode(child)));
      return fragment;
    }

    const element = document.createElement(node.tagName.toLowerCase());
    if (node.tagName === "A") {
      const href = node.getAttribute("href") ?? "";
      if (/^(https?:|mailto:)/i.test(href)) {
        element.setAttribute("href", href);
        element.setAttribute("rel", "noopener noreferrer");
      }
    } else if (node.tagName === "IMG") {
      const src = node.getAttribute("src") ?? "";
      if (!/^data:image\/(?:png|jpeg|gif|webp);base64,/i.test(src)) return document.createTextNode("");
      element.setAttribute("src", src);
      element.setAttribute("alt", node.getAttribute("alt") ?? "");
    } else if (node.tagName === "TD" || node.tagName === "TH") {
      for (const attribute of ["colspan", "rowspan"]) {
        const value = Number.parseInt(node.getAttribute(attribute) ?? "", 10);
        if (Number.isInteger(value) && value > 0) element.setAttribute(attribute, String(value));
      }
    } else if (node.tagName === "COL") {
      const span = Number.parseInt(node.getAttribute("span") ?? "", 10);
      if (Number.isInteger(span) && span > 0) element.setAttribute("span", String(span));
    }
    node.childNodes.forEach((child) => element.append(copySafeNode(child)));
    return element;
  }

  const safe = [];
  parsed.body.childNodes.forEach((node) => safe.push(copySafeNode(node)));
  return safe;
}

async function applyWordParagraphLayout(file, editor) {
  if (!window.JSZip) throw new Error("The Word layout reader could not load. Check your internet connection and reload.");
  const zip = await window.JSZip.loadAsync(file);
  const documentXml = zip.file("word/document.xml");
  if (!documentXml) throw new Error("This Word file does not contain a readable document.");

  const wordNamespace = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const parser = new DOMParser();
  const wordDocument = parser.parseFromString(await documentXml.async("string"), "application/xml");
  if (wordDocument.querySelector("parsererror")) throw new Error("The Word document XML is invalid.");
  const styles = new Map();
  const stylesFile = zip.file("word/styles.xml");
  if (stylesFile) {
    const stylesXml = parser.parseFromString(await stylesFile.async("string"), "application/xml");
    Array.from(stylesXml.getElementsByTagNameNS(wordNamespace, "style")).forEach((style) => {
      if (style.getAttributeNS(wordNamespace, "type") !== "paragraph") return;
      const styleId = style.getAttributeNS(wordNamespace, "styleId");
      if (styleId) styles.set(styleId, style);
    });
  }

  const paragraphs = Array.from(wordDocument.getElementsByTagNameNS(wordNamespace, "p"));
  const sourceParagraphs = paragraphs.map((paragraph) => ({
    text: normalizeWordText(Array.from(paragraph.getElementsByTagNameNS(wordNamespace, "t"))
      .map((textNode) => textNode.textContent).join("")),
    properties: mergeWordParagraphProperties(
      getWordParagraphStyle(paragraph, wordNamespace, styles, new Set()),
      getWordParagraphProperties(paragraph, wordNamespace)
    )
  }));
  applyWordTableLayout(wordDocument, editor, wordNamespace);
  const blockSelector = "p, h1, h2, h3, h4, h5, h6, li";
  const previewBlocks = Array.from(editor.querySelectorAll(blockSelector))
    .filter((element) => !element.querySelector(blockSelector));
  let sourceIndex = 0;

  for (const block of previewBlocks) {
    const text = normalizeWordText(block.textContent);
    if (!text) continue;

    let matchIndex = sourceParagraphs.findIndex((source, index) =>
      index >= sourceIndex && source.text === text);
    if (matchIndex === -1) {
      matchIndex = sourceParagraphs.findIndex((source, index) =>
        index >= sourceIndex && source.text && (source.text.includes(text) || text.includes(source.text)));
    }
    if (matchIndex === -1) continue;

    sourceIndex = matchIndex + 1;
    applyWordParagraphProperties(block, sourceParagraphs[matchIndex].properties);
  }
}

function clearWordFontFaces(editor) {
  const state = wordFontFaceStates.get(editor);
  if (!state) return;
  state.style.remove();
  state.urls.forEach((url) => URL.revokeObjectURL(url));
  wordFontFaceStates.delete(editor);
}

async function applyWordFontInformation(file, editor) {
  if (!window.JSZip) throw new Error("The Word font reader could not load. Check your internet connection and reload.");
  const zip = await window.JSZip.loadAsync(file);
  const wordNamespace = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const relationshipNamespace = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const packageRelationshipNamespace = "http://schemas.openxmlformats.org/package/2006/relationships";
  const parser = new DOMParser();
  const documentFile = zip.file("word/document.xml");
  if (!documentFile) throw new Error("This Word file does not contain a readable document.");
  const wordDocument = parser.parseFromString(await documentFile.async("string"), "application/xml");
  if (wordDocument.querySelector("parsererror")) throw new Error("The Word document XML is invalid.");
  await loadEmbeddedWordFonts(zip, parser, relationshipNamespace, packageRelationshipNamespace, wordNamespace, editor);
  const fontAliases = wordFontFaceStates.get(editor)?.aliases ?? new Map();
  const stylesFile = zip.file("word/styles.xml");
  const stylesDocument = stylesFile
    ? parser.parseFromString(await stylesFile.async("string"), "application/xml")
    : null;
  const styles = new Map();
  Array.from(stylesDocument?.getElementsByTagNameNS(wordNamespace, "style") ?? [])
    .forEach((style) => styles.set(style.getAttributeNS(wordNamespace, "styleId"), style));
  const defaultRunProperties = stylesDocument?.getElementsByTagNameNS(wordNamespace, "rPrDefault")[0]
    ?.getElementsByTagNameNS(wordNamespace, "rPr")[0];
  const defaultFont = getWordFontFromProperties(defaultRunProperties, wordNamespace);
  const sourceParagraphs = Array.from(wordDocument.getElementsByTagNameNS(wordNamespace, "p"));
  const previewBlocks = Array.from(editor.querySelectorAll("p, h1, h2, h3, h4, h5, h6, li"))
    .filter((element) => !element.querySelector("p, h1, h2, h3, h4, h5, h6, li"));
  let sourceIndex = 0;
  for (const paragraph of sourceParagraphs) {
    const sourceText = normalizeWordText(Array.from(paragraph.getElementsByTagNameNS(wordNamespace, "t"))
      .map((textNode) => textNode.textContent).join(""));
    if (!sourceText) continue;
    let matchIndex = previewBlocks.findIndex((block, index) =>
      index >= sourceIndex && normalizeWordText(block.textContent) === sourceText);
    if (matchIndex === -1) {
      matchIndex = previewBlocks.findIndex((block, index) => {
        const previewText = normalizeWordText(block.textContent);
        return index >= sourceIndex && previewText
          && (sourceText.includes(previewText) || previewText.includes(sourceText));
      });
    }
    if (matchIndex === -1) continue;
    sourceIndex = matchIndex + 1;
    const block = previewBlocks[matchIndex];
    const inheritedFont = getWordParagraphFont(paragraph, wordNamespace, styles, defaultFont);
    if (inheritedFont) setWordPreviewFont(block, inheritedFont, fontAliases);
    applyWordRunFonts(paragraph, block, wordNamespace, inheritedFont, styles, fontAliases);
  }
  await window.KaiFontManager?.loadSourceFonts(editor, [...fontAliases.keys()]);
}

function setWordPreviewFont(element, family, aliases) {
  const resolvedFamily = window.KaiFontManager?.resolveFontFamily(family) ?? family;
  element.dataset.kaiFontFamily = resolvedFamily;
  const previewFamily = aliases.get(family) ?? resolvedFamily;
  element.style.fontFamily = `"${previewFamily.replace(/["\\]/g, "")}"`;
}

function getWordFontFromProperties(properties, wordNamespace) {
  const fonts = properties?.getElementsByTagNameNS(wordNamespace, "rFonts")[0];
  return ["ascii", "hAnsi", "eastAsia", "cs"]
    .map((name) => fonts?.getAttributeNS(wordNamespace, name))
    .find(Boolean);
}

function getWordStyleFont(styleId, styles, wordNamespace, seen = new Set()) {
  if (!styleId || seen.has(styleId)) return undefined;
  seen.add(styleId);
  const style = styles.get(styleId);
  if (!style) return undefined;
  const font = getWordFontFromProperties(
    style.getElementsByTagNameNS(wordNamespace, "rPr")[0],
    wordNamespace
  );
  if (font) return font;
  const basedOn = style.getElementsByTagNameNS(wordNamespace, "basedOn")[0]
    ?.getAttributeNS(wordNamespace, "val");
  return getWordStyleFont(basedOn, styles, wordNamespace, seen);
}

function getWordParagraphFont(paragraph, wordNamespace, styles, defaultFont) {
  const paragraphProperties = paragraph.getElementsByTagNameNS(wordNamespace, "pPr")[0];
  const paragraphStyle = paragraphProperties?.getElementsByTagNameNS(wordNamespace, "pStyle")[0]
    ?.getAttributeNS(wordNamespace, "val");
  const runProperties = paragraphProperties?.getElementsByTagNameNS(wordNamespace, "rPr")[0];
  return getWordFontFromProperties(runProperties, wordNamespace)
    || getWordStyleFont(paragraphStyle, styles, wordNamespace)
    || defaultFont;
}

function getWordRunFont(run, wordNamespace, inheritedFont, styles) {
  const runProperties = Array.from(run.children).find((child) => child.localName === "rPr");
  const characterStyle = runProperties?.getElementsByTagNameNS(wordNamespace, "rStyle")[0]
    ?.getAttributeNS(wordNamespace, "val");
  return getWordFontFromProperties(runProperties, wordNamespace)
    || getWordStyleFont(characterStyle, styles, wordNamespace)
    || inheritedFont;
}

function buildNormalizedTextMap(element) {
  const nodes = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) nodes.push(node);
  const positions = [];
  let text = "";
  let previousWasSpace = true;
  for (const textNode of nodes) {
    for (let offset = 0; offset < textNode.data.length; offset += 1) {
      const character = textNode.data[offset];
      if (/\s/.test(character)) {
        if (previousWasSpace) continue;
        text += " ";
        positions.push({ node: textNode, offset });
        previousWasSpace = true;
      } else {
        text += character;
        positions.push({ node: textNode, offset });
        previousWasSpace = false;
      }
    }
  }
  if (text.endsWith(" ")) {
    text = text.slice(0, -1);
    positions.pop();
  }
  return { text, positions, nodes };
}

function applyWordRunFonts(paragraph, block, wordNamespace, inheritedFont, styles, aliases) {
  const textMap = buildNormalizedTextMap(block);
  const fontAssignments = new Map(textMap.nodes.map((node) => [node, new Array(node.data.length)]));
  let cursor = 0;
  const runs = Array.from(paragraph.getElementsByTagNameNS(wordNamespace, "r"));
  for (const run of runs) {
    if (run.parentElement?.localName === "del" || run.parentElement?.localName === "instrText") continue;
    const runText = normalizeWordText(Array.from(run.getElementsByTagNameNS(wordNamespace, "t"))
      .map((textNode) => textNode.textContent).join(""));
    if (!runText) continue;
    const family = getWordRunFont(run, wordNamespace, inheritedFont, styles);
    const start = textMap.text.indexOf(runText, cursor);
    if (start === -1) continue;
    const end = start + runText.length;
    if (family) {
      for (let index = start; index < end; index += 1) {
        const { node, offset } = textMap.positions[index];
        fontAssignments.get(node)[offset] = family;
      }
    }
    cursor = end;
  }

  for (const [node, assignments] of fontAssignments) {
    let end = assignments.length;
    while (end > 0) {
      const family = assignments[end - 1];
      let start = end - 1;
      while (start > 0 && assignments[start - 1] === family) start -= 1;
      if (family && node.isConnected) {
        const suffix = node.splitText(end);
        const text = node.splitText(start);
        const span = document.createElement("span");
        setWordPreviewFont(span, family, aliases);
        text.replaceWith(span);
        span.append(text);
        node.parentNode.insertBefore(suffix, span.nextSibling);
      }
      end = start;
    }
  }
}

function wordRelationshipTarget(path) {
  const segments = [];
  for (const segment of path.split("/")) {
    if (!segment || segment === ".") continue;
    if (segment === "..") segments.pop();
    else segments.push(segment);
  }
  return segments.join("/");
}

function deobfuscateWordFont(bytes, keyValue) {
  const hex = keyValue.replace(/[{}-]/g, "");
  if (!/^[\da-f]{32}$/i.test(hex)) return bytes;
  const key = hex.match(/../g).map((part) => Number.parseInt(part, 16));
  [key[0], key[3]] = [key[3], key[0]];
  [key[1], key[2]] = [key[2], key[1]];
  [key[4], key[5]] = [key[5], key[4]];
  [key[6], key[7]] = [key[7], key[6]];
  const output = new Uint8Array(bytes);
  for (let index = 0; index < Math.min(32, output.length); index += 1) {
    output[index] ^= key[index % key.length];
  }
  return output;
}

function bytesToBase64(bytes) {
  let binary = "";
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return btoa(binary);
}

async function loadEmbeddedWordFonts(zip, parser, relationshipNamespace, packageRelationshipNamespace, wordNamespace, editor) {
  const fontTableFile = zip.file("word/fontTable.xml");
  if (!fontTableFile) return;
  const fontTable = parser.parseFromString(await fontTableFile.async("string"), "application/xml");
  if (fontTable.querySelector("parsererror")) return;
  const relationshipsFile = zip.file("word/_rels/fontTable.xml.rels");
  if (!relationshipsFile) return;
  const relationships = parser.parseFromString(await relationshipsFile.async("string"), "application/xml");
  const targets = new Map(Array.from(relationships.getElementsByTagNameNS(packageRelationshipNamespace, "Relationship"))
    .map((relationship) => [
      relationship.getAttribute("Id"),
      wordRelationshipTarget(`word/${relationship.getAttribute("Target")}`)
    ]));
  const rules = [];
  const aliases = new Map();
  const urls = [];
  for (const font of Array.from(fontTable.getElementsByTagNameNS(wordNamespace, "font"))) {
    const family = font.getAttributeNS(wordNamespace, "name");
    if (!family) continue;
    let alias = aliases.get(family);
    if (!alias) {
      alias = `KaiEmbeddedFont${++wordFontAliasSequence}`;
      aliases.set(family, alias);
    }
    for (const [elementName, weight, style] of [
      ["embedRegular", "normal", "normal"],
      ["embedBold", "bold", "normal"],
      ["embedItalic", "normal", "italic"],
      ["embedBoldItalic", "bold", "italic"]
    ]) {
      const embedded = font.getElementsByTagNameNS(wordNamespace, elementName)[0];
      const target = targets.get(embedded?.getAttributeNS(relationshipNamespace, "id"));
      if (!embedded || !target) continue;
      const file = zip.file(target);
      if (!file) continue;
      const bytes = deobfuscateWordFont(await file.async("uint8array"),
        embedded.getAttributeNS(wordNamespace, "fontKey") ?? "");
      const format = bytes[0] === 0x4f && bytes[1] === 0x54 ? "opentype" : "truetype";
      const url = URL.createObjectURL(new Blob([bytes], { type: format === "opentype" ? "font/otf" : "font/ttf" }));
      urls.push(url);
      rules.push(`@font-face{font-family:${JSON.stringify(alias)};src:url("${url}") format("${format}");font-weight:${weight};font-style:${style};}`);
    }
  }
  if (rules.length) {
    const styleElement = document.createElement("style");
    styleElement.textContent = rules.join("\n");
    document.head.append(styleElement);
    wordFontFaceStates.set(editor, { style: styleElement, urls, aliases });
    await Promise.all(Array.from(fontTable.getElementsByTagNameNS(wordNamespace, "font"))
      .map((font) => font.getAttributeNS(wordNamespace, "name"))
      .filter(Boolean)
      .map((family) => document.fonts.load(`16px ${JSON.stringify(aliases.get(family) ?? family)}`)));
  }
}

async function preserveEmbeddedWordFonts(outputBlob, sourceFile) {
  const source = await window.JSZip.loadAsync(sourceFile);
  const fontTable = source.file("word/fontTable.xml");
  const relationships = source.file("word/_rels/fontTable.xml.rels");
  const embeddedFiles = Object.keys(source.files)
    .filter((path) => path.startsWith("word/fonts/") && !source.files[path].dir);
  if (!fontTable || !relationships || embeddedFiles.length === 0) return outputBlob;

  const output = await window.JSZip.loadAsync(outputBlob);
  output.file("word/fontTable.xml", await fontTable.async("uint8array"));
  output.file("word/_rels/fontTable.xml.rels", await relationships.async("uint8array"));
  for (const path of embeddedFiles) {
    output.file(path, await source.file(path).async("uint8array"));
  }
  const parser = new DOMParser();
  const sourceTypes = parser.parseFromString(await source.file("[Content_Types].xml").async("string"), "application/xml");
  const outputTypesFile = output.file("[Content_Types].xml");
  if (!outputTypesFile) throw new Error("The generated Word document has no content type definitions.");
  const outputTypes = parser.parseFromString(await outputTypesFile.async("string"), "application/xml");
  const contentTypes = outputTypes.documentElement;
  const namespace = "http://schemas.openxmlformats.org/package/2006/content-types";
  const existingDefaults = new Set(Array.from(contentTypes.children)
    .filter((child) => child.localName === "Default")
    .map((child) => child.getAttribute("Extension").toLowerCase()));
  Array.from(sourceTypes.documentElement.children)
    .filter((child) => child.localName === "Default"
      && !existingDefaults.has(child.getAttribute("Extension").toLowerCase()))
    .forEach((sourceDefault) => {
      const definition = outputTypes.createElementNS(namespace, "Default");
      definition.setAttribute("Extension", sourceDefault.getAttribute("Extension"));
      definition.setAttribute("ContentType", sourceDefault.getAttribute("ContentType"));
      contentTypes.append(definition);
    });
  if (!Array.from(contentTypes.children).some((child) =>
    child.localName === "Override" && child.getAttribute("PartName") === "/word/fontTable.xml")) {
    const override = outputTypes.createElementNS(namespace, "Override");
    override.setAttribute("PartName", "/word/fontTable.xml");
    override.setAttribute("ContentType", "application/vnd.openxmlformats-officedocument.wordprocessingml.fontTable+xml");
    contentTypes.append(override);
  }
  output.file("[Content_Types].xml", new XMLSerializer().serializeToString(outputTypes));
  const settingsFile = output.file("word/settings.xml");
  if (settingsFile) {
    const settings = parser.parseFromString(await settingsFile.async("string"), "application/xml");
    const settingsNamespace = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
    if (!settings.getElementsByTagNameNS(settingsNamespace, "embedTrueTypeFonts").length) {
      settings.documentElement.append(settings.createElementNS(settingsNamespace, "w:embedTrueTypeFonts"));
    }
    output.file("word/settings.xml", new XMLSerializer().serializeToString(settings));
  }
  return output.generateAsync({ type: "blob" });
}

function getWordParagraphStyle(paragraph, wordNamespace, styles, seen) {
  const properties = paragraph.getElementsByTagNameNS(wordNamespace, "pPr")[0];
  const style = properties?.getElementsByTagNameNS(wordNamespace, "pStyle")[0];
  if (!style) return null;
  const styleId = style.getAttributeNS(wordNamespace, "val");
  if (!styleId || seen.has(styleId)) return null;
  seen.add(styleId);

  const definition = styles.get(styleId);
  if (!definition) return null;
  const parentStyle = definition.getElementsByTagNameNS(wordNamespace, "basedOn")[0];
  const inherited = parentStyle
    ? getWordStyleProperties(styles.get(parentStyle.getAttributeNS(wordNamespace, "val")), wordNamespace, styles, seen)
    : null;
  return mergeWordParagraphProperties(
    inherited,
    getWordParagraphProperties(definition, wordNamespace)
  );
}

function getWordStyleProperties(style, wordNamespace, styles, seen) {
  if (!style) return null;
  const styleId = style.getAttributeNS(wordNamespace, "styleId");
  if (styleId && seen.has(styleId)) return null;
  if (styleId) seen.add(styleId);
  const parentStyle = style.getElementsByTagNameNS(wordNamespace, "basedOn")[0];
  const inherited = parentStyle
    ? getWordStyleProperties(styles.get(parentStyle.getAttributeNS(wordNamespace, "val")), wordNamespace, styles, seen)
    : null;
  return mergeWordParagraphProperties(inherited, getWordParagraphProperties(style, wordNamespace));
}

function getWordParagraphProperties(element, wordNamespace) {
  const paragraphProperties = element.getElementsByTagNameNS(wordNamespace, "pPr")[0];
  if (!paragraphProperties) return null;

  const indents = paragraphProperties.getElementsByTagNameNS(wordNamespace, "ind")[0];
  const spacing = paragraphProperties.getElementsByTagNameNS(wordNamespace, "spacing")[0];
  const alignment = paragraphProperties.getElementsByTagNameNS(wordNamespace, "jc")[0];
  const readNumber = (node, ...names) => {
    for (const name of names) {
      const value = Number.parseFloat(node?.getAttributeNS(wordNamespace, name) ?? "");
      if (Number.isFinite(value)) return value;
    }
    return undefined;
  };
  const properties = {};
  const left = readNumber(indents, "left", "start");
  const right = readNumber(indents, "right", "end");
  const firstLine = readNumber(indents, "firstLine");
  const hanging = readNumber(indents, "hanging");
  if (left !== undefined) properties.marginLeft = left / 15;
  if (right !== undefined) properties.marginRight = right / 15;
  if (firstLine !== undefined) properties.textIndent = firstLine / 15;
  else if (hanging !== undefined) properties.textIndent = -hanging / 15;
  if (spacing) {
    const before = readNumber(spacing, "before");
    const after = readNumber(spacing, "after");
    if (before !== undefined) properties.marginTop = before / 15;
    if (after !== undefined) properties.marginBottom = after / 15;
  }
  const alignmentValue = alignment?.getAttributeNS(wordNamespace, "val");
  if (alignmentValue === "center") properties.textAlign = "center";
  else if (alignmentValue === "right" || alignmentValue === "end") properties.textAlign = "right";
  else if (alignmentValue === "both" || alignmentValue === "distribute") properties.textAlign = "justify";
  else if (alignmentValue === "left" || alignmentValue === "start") properties.textAlign = "left";
  return properties;
}

function mergeWordParagraphProperties(base, override) {
  return base || override ? { ...base, ...override } : {};
}

function applyWordParagraphProperties(element, properties) {
  for (const name of ["marginLeft", "marginRight", "textIndent", "marginTop", "marginBottom"]) {
    if (Number.isFinite(properties[name])) element.style[name] = `${properties[name]}px`;
  }
  if (properties.textAlign) element.style.textAlign = properties.textAlign;
}

function applyWordTableLayout(wordDocument, editor, wordNamespace) {
  const wordTables = Array.from(wordDocument.getElementsByTagNameNS(wordNamespace, "tbl"));
  const previewTables = Array.from(editor.querySelectorAll("table"));

  previewTables.forEach((table, index) => {
    const wordTable = wordTables[index];
    if (!wordTable) return;
    const grid = Array.from(wordTable.children)
      .find((child) => child.localName === "tblGrid");
    const columnWidths = grid
      ? Array.from(grid.children)
        .filter((column) => column.localName === "gridCol")
        .map((column) => Number.parseFloat(column.getAttributeNS(wordNamespace, "w")))
      : [];
    const totalWidth = columnWidths.reduce((sum, width) => sum + (Number.isFinite(width) ? width : 0), 0);
    if (totalWidth <= 0) return;

    let columns = table.querySelector(":scope > colgroup");
    if (!columns) {
      columns = document.createElement("colgroup");
      table.insertBefore(columns, table.firstChild);
    }
    columns.replaceChildren(...columnWidths.map((width) => {
      const column = document.createElement("col");
      if (Number.isFinite(width) && width > 0) {
        column.style.width = `${(width / totalWidth) * 100}%`;
      }
      return column;
    }));
  });
}

function normalizeWordText(value) {
  return value.replace(/\s+/g, " ").trim();
}

function cleanupPrintDocument() {
  window.clearTimeout(printCleanupTimer);
  document.body.classList.remove("printing");
  printDocument.hidden = true;
  printDocument.replaceChildren();
  document.title = "KAI Studio — Document Tools";
}

function removeTrailingEmptyBlocks(container) {
  while (container.lastElementChild) {
    const last = container.lastElementChild;
    if (last.textContent.trim() || last.querySelector("img, table")) break;
    if (!["P", "DIV", "BR"].includes(last.tagName)) break;
    last.remove();
  }
}

function createDocxDocument(sections) {
  return new window.docx.Document({
    sections,
    numbering: {
      config: [{
        reference: "kai-numbered-list",
        levels: [{
          level: 0,
          format: window.docx.LevelFormat.DECIMAL,
          text: "%1.",
          alignment: window.docx.AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 260 } } }
        }]
      }]
    }
  });
}

async function convertWordToWord() {
  const file = wordWordInput.files?.[0];
  if (!file || wordWordConvertButton.disabled) return;
  wordWordConvertButton.disabled = true;
  wordWordConvertButton.textContent = wordWordPreviewReady ? "Creating Word file…" : "Loading preview…";
  wordWordStatus.textContent = "";
  wordWordStatus.classList.remove("is-success");

  try {
    if (!wordWordPreviewReady) {
      const [mammoth] = await Promise.all([loadDocumentLibrary("mammoth"), loadDocumentLibrary("JSZip")]);
      const result = await mammoth.convertToHtml({
        arrayBuffer: await file.arrayBuffer()
      });
      const previewNodes = sanitizeWordPreview(result.value);
      wordWordEditor.replaceChildren(...previewNodes);
      await applyWordParagraphLayout(file, wordWordEditor);
      await applyWordFontInformation(file, wordWordEditor);
      removeTrailingEmptyBlocks(wordWordEditor);
      if (!wordWordEditor.textContent.trim() && !wordWordEditor.querySelector("img, table")) {
        throw new Error("No editable content was found in this Word document.");
      }

      wordWordPreviewReady = true;
      wordEditStatus.textContent = "";
      wordWordPreviewWrap.hidden = false;
      wordWordConvertButton.innerHTML = 'Download edited Word file <span aria-hidden="true">→</span>';
      wordWordStatus.classList.add("is-success");
      wordWordStatus.textContent = result.messages.length
        ? "Preview ready. Embedded fonts are retained; fonts missing from the file and device may be substituted. Some original Word formatting may differ."
        : "Preview ready. Embedded fonts are retained; fonts missing from the file and device may be substituted.";
      wordWordPreviewWrap.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const docx = await loadDocumentLibrary("docx");
    const sections = await createWordSectionsFromPreview(wordWordEditor, false);
    if (sections.length === 0) throw new Error("The preview is empty. Add content before creating a Word file.");
    const documentFile = createDocxDocument(sections);
    const blob = await docx.Packer.toBlob(documentFile);
    const fontPreservedBlob = await preserveEmbeddedWordFonts(blob, file);
    const JSZip = await loadDocumentLibrary("JSZip");
    const packageContents = await JSZip.loadAsync(fontPreservedBlob);
    if (!packageContents.file("word/document.xml")) {
      throw new Error("The generated file is not a valid Word document. Please try again.");
    }
    const outputName = `${file.name.replace(/\.docx$/i, "")}-edited.docx`;
    downloadBlob(new Blob([fontPreservedBlob], {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    }), outputName, wordWordStatus);
    wordWordStatus.classList.add("is-success");
    wordWordStatus.textContent = `Downloaded ${outputName} with your edits.`;
  } catch (error) {
    wordWordStatus.textContent = error instanceof Error
      ? `Could not create the Word document: ${error.message}`
      : "Could not create the Word document. Please check the file and try again.";
  } finally {
    wordWordConvertButton.disabled = !wordWordInput.files?.[0];
    wordWordConvertButton.innerHTML = wordWordPreviewReady
      ? 'Download edited Word file <span aria-hidden="true">→</span>'
      : 'Preview Word document <span aria-hidden="true">→</span>';
  }
}

function rememberWordSelection() {
  const selection = window.getSelection();
  if (!selection?.rangeCount || !wordWordEditor.contains(selection.anchorNode)) return;
  savedWordSelection = selection.getRangeAt(0).cloneRange();
}

function restoreWordSelection() {
  wordWordEditor.focus();
  if (!savedWordSelection || !wordWordEditor.contains(savedWordSelection.commonAncestorContainer)) return;
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(savedWordSelection);
}

function applyWordFormatting(command, value) {
  if (!wordWordPreviewReady) return;
  restoreWordSelection();
  if (command === "fontName") {
    applyWordInlineStyle("fontFamily", value);
  } else if (command === "foreColor") {
    applyWordInlineStyle("color", value);
  } else {
    document.execCommand(command, false, value || null);
  }
  rememberWordSelection();
  wordEditStatus.textContent = "Formatting applied.";
}

function applyWordInlineStyle(property, value) {
  const selection = window.getSelection();
  if (!selection?.rangeCount || selection.isCollapsed) return;
  const range = selection.getRangeAt(0);
  const wrapper = document.createElement("span");
  wrapper.style[property] = value;
  try {
    range.surroundContents(wrapper);
  } catch {
    wrapper.append(range.extractContents());
    range.insertNode(wrapper);
  }
  selection.removeAllRanges();
  const selected = document.createRange();
  selected.selectNodeContents(wrapper);
  selection.addRange(selected);
}

function applyManagedFontSettings(root, editor, settings) {
  if (!settings.customized) return;
  const modified = new Set(settings.modified);
  const styles = {};
  if (modified.has("family")) styles.fontFamily = JSON.stringify(settings.family);
  if (modified.has("size")) styles.fontSize = `${settings.size * 4 / 3}px`;
  if (modified.has("weight") || modified.has("bold")) styles.fontWeight = String(settings.weight);
  if (modified.has("italic")) styles.fontStyle = settings.italic ? "italic" : "normal";
  if (modified.has("color")) styles.color = settings.color;
  if (modified.has("highlight")) styles.backgroundColor = settings.highlight;
  if (modified.has("letterSpacing")) styles.letterSpacing = `${settings.letterSpacing}px`;
  if (modified.has("lineSpacing")) styles.lineHeight = String(settings.lineSpacing);
  if (modified.has("underline") || modified.has("strike")) {
    styles.textDecoration = [
      settings.underline && "underline",
      settings.strike && "line-through"
    ].filter(Boolean).join(" ") || "none";
  }
  if (modified.has("superscript") || modified.has("subscript")) {
    const scriptScale = settings.superscript || settings.subscript ? 0.65 : 1;
    styles.verticalAlign = settings.superscript ? "super" : settings.subscript ? "sub" : "baseline";
    styles.fontSize = modified.has("size")
      ? `${settings.size * scriptScale * 4 / 3}px`
      : `${scriptScale * 100}%`;
  }
  if (!Object.keys(styles).length) return;
  if (!window.KaiFontManager.restoreSelection(root)) {
    Object.assign(editor.style, styles);
    return;
  }
  const selection = window.getSelection();
  if (!selection?.rangeCount || selection.isCollapsed) {
    Object.assign(editor.style, styles);
    return;
  }
  const range = selection.getRangeAt(0);
  if (!editor.contains(range.commonAncestorContainer)) return;
  const wrapper = document.createElement("span");
  Object.assign(wrapper.style, styles);
  try {
    range.surroundContents(wrapper);
  } catch {
    wrapper.append(range.extractContents());
    range.insertNode(wrapper);
  }
  selection.removeAllRanges();
  const selected = document.createRange();
  selected.selectNodeContents(wrapper);
  selection.addRange(selected);
}

function applyWordFontSize(value) {
  if (!wordWordPreviewReady) return;
  restoreWordSelection();
  document.execCommand("fontSize", false, "7");
  wordWordEditor.querySelectorAll('font[size="7"]').forEach((font) => {
    const span = document.createElement("span");
    span.style.fontSize = `${Number(value)}px`;
    span.append(...font.childNodes);
    font.replaceWith(span);
  });
  rememberWordSelection();
  wordEditStatus.textContent = `Text size set to ${value} px.`;
}

function replaceWordText() {
  if (!wordWordPreviewReady) return;
  const find = document.querySelector("#word-find-text").value;
  const replacement = document.querySelector("#word-replace-text").value;
  if (!find) {
    wordEditStatus.textContent = "Enter text to find.";
    return;
  }
  const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matcher = new RegExp(escaped, "gi");
  const textNodes = document.createTreeWalker(wordWordEditor, NodeFilter.SHOW_TEXT);
  let count = 0;
  let node;
  while ((node = textNodes.nextNode())) {
    if (node.parentElement?.closest(".signature-pad")) continue;
    node.nodeValue = node.nodeValue.replace(matcher, () => {
      count += 1;
      return replacement;
    });
  }
  wordEditStatus.textContent = count
    ? `Replaced ${count} occurrence${count === 1 ? "" : "s"}.`
    : "No matching text was found.";
}

async function convertPdfToWord() {
  const file = pdfInput.files?.[0];
  if (!file || pdfConvertButton.disabled) return;
  pdfConvertButton.disabled = true;
  pdfInput.disabled = true;
  pdfOutputOptions.forEach((input) => { input.disabled = true; });
  pdfConvertButton.textContent = pdfPreviewReady ? "Creating Word file…" : "Preparing preview…";
  pdfStatus.textContent = "";
  pdfStatus.classList.remove("is-success");

  try {
    if (!pdfPreviewReady) {
      resetPdfPreview();
      pdfPreviewMode = document.querySelector('input[name="pdf-output"]:checked').value;
      if (pdfPreviewMode === "ocr") preparePdfOcr();
      const [pdfjs, bytes] = await Promise.all([loadPdfJs(), file.arrayBuffer()]);
      const pdfDocument = await pdfjs.getDocument({
        data: new Uint8Array(bytes)
      }).promise;
      try {
        const result = await buildPdfPreview(pdfDocument, pdfPreviewMode);
        if (result.pages === 0) {
          throw new Error("No nonblank pages could be previewed in this PDF.");
        }
        pdfPreviewReady = true;
        pdfPreviewWrap.hidden = false;
        pdfPreviewNote.textContent = pdfPreviewMode === "visual"
          ? "Page images preserve the original look. Edit text around them or remove a page; text inside an image is not editable."
          : pdfPreviewMode === "ocr"
            ? "OCR text is editable. Check names, numbers, and formatting against the original scan before exporting."
            : "Edit the extracted text. Scanned pages require OCR and are not included in this mode.";
        pdfConvertButton.innerHTML = 'Download edited Word file <span aria-hidden="true">→</span>';
        pdfStatus.classList.add("is-success");
        const skipped = result.skipped ? ` ${result.skipped} blank or text-free page(s) were skipped.` : "";
        pdfStatus.textContent = pdfPreviewMode === "visual"
          ? `Preview ready with ${result.pages} page(s). Images preserve appearance; you can edit surrounding text or remove pages.${skipped}`
          : pdfPreviewMode === "ocr"
            ? `OCR complete: recognized text on ${result.pages} page(s). Review the result before downloading.${skipped}`
          : `Preview ready with ${result.pages} editable page(s). Edit the text above before downloading.${result.scanned ? ` ${result.scanned} scanned or text-free page(s) were skipped.` : ""}`;
        pdfPreviewWrap.scrollIntoView({ behavior: "smooth", block: "center" });
      } finally {
        await pdfDocument.destroy();
      }
      return;
    }

    const docx = await loadDocumentLibrary("docx");
    const sections = await createWordSectionsFromPreview(pdfEditor, pdfPreviewMode === "visual");
    if (sections.length === 0) throw new Error("The preview is empty. Add content before creating a Word file.");
    const documentFile = createDocxDocument(sections);
    const blob = await docx.Packer.toBlob(documentFile);
    const outputName = `${file.name.replace(/\.pdf$/i, "")}.docx`;
    downloadBlob(blob, outputName, pdfStatus);
    pdfStatus.classList.add("is-success");
    pdfStatus.textContent = `Downloaded ${outputName} with your preview edits.`;
  } catch (error) {
    if (!pdfPreviewReady) resetPdfPreview();
    pdfStatus.textContent = error instanceof Error
      ? `Could not convert this PDF: ${error.message}`
      : "Could not convert this PDF. Please check the file and try again.";
  } finally {
    pdfInput.disabled = false;
    pdfOutputOptions.forEach((input) => { input.disabled = false; });
    pdfConvertButton.disabled = !pdfInput.files?.[0];
    pdfConvertButton.innerHTML = pdfPreviewReady
      ? 'Download edited Word file <span aria-hidden="true">→</span>'
      : 'Preview PDF conversion <span aria-hidden="true">→</span>';
  }
}

function preparePdfOcr() {
  window.KaiOcr?.prepare().catch(() => {});
}

function resetPdfPreview() {
  pdfPreviewUrls.forEach((url) => URL.revokeObjectURL(url));
  pdfPreviewUrls = [];
  pdfPreviewReady = false;
  resetSignatureOptions(pdfEditor);
  pdfEditor.replaceChildren();
  pdfPreviewWrap.hidden = true;
}

async function loadPdfJs() {
  if (!pdfJsPromise) {
    pdfJsPromise = import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs")
      .then((pdfjs) => {
        pdfjs.GlobalWorkerOptions.workerSrc =
          "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";
        return pdfjs;
      });
  }
  return pdfJsPromise;
}

async function buildPdfPreview(pdfDocument, mode) {
  const { extractPdfLines, fitPdfPageToWord, scalePdfFontSize } = await import("./pdf-to-word-core.mjs");
  let pages = 0;
  let skipped = 0;
  let scanned = 0;
  for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
    pdfStatus.textContent = `${mode === "editable" ? "Extracting" : "Rendering"} page ${pageNumber} of ${pdfDocument.numPages}…`;
    const page = await pdfDocument.getPage(pageNumber);
    const pageWidth = page.view[2] - page.view[0];
    const pageHeight = page.view[3] - page.view[1];
    const pageLayout = fitPdfPageToWord(pageWidth, pageHeight);
    const landscape = pageLayout.landscape;
    const pageElement = document.createElement("div");
    pageElement.className = "document-page";
    pageElement.contentEditable = "true";
    pageElement.dataset.landscape = String(landscape);
    pageElement.setAttribute("aria-label", `Editable page ${pageNumber}`);

    if (mode === "visual") {
      const baseViewport = page.getViewport({ scale: 1 });
      const scale = Math.min(2, 1800 / Math.max(baseViewport.width, baseViewport.height));
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const context = canvas.getContext("2d", { alpha: false });
      if (!context) throw new Error(`Could not render PDF page ${pageNumber}.`);
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: context, viewport }).promise;
      const png = await new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error(`Could not prepare PDF page ${pageNumber}.`));
        }, "image/png");
      });
      const image = document.createElement("img");
      image.src = URL.createObjectURL(png);
      image.alt = `Page ${pageNumber} from ${pdfInput.files?.[0]?.name ?? "PDF"}`;
      image.draggable = false;
      pdfPreviewUrls.push(image.src);
      pdfPreviewImageData.set(image, new Uint8Array(await png.arrayBuffer()));
      pageElement.append(image);
      canvas.width = 0;
      canvas.height = 0;
    } else if (mode === "ocr") {
      const baseViewport = page.getViewport({ scale: 1 });
      const scale = Math.min(2.5, 2200 / Math.max(baseViewport.width, baseViewport.height));
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const context = canvas.getContext("2d", { alpha: false });
      if (!context) throw new Error(`Could not render PDF page ${pageNumber} for OCR.`);
      if (!window.KaiOcr) throw new Error("The OCR module could not load. Reload the page and try again.");
      let recognizedText;
      try {
        await page.render({ canvasContext: context, viewport, background: "#fff" }).promise;
        pdfStatus.textContent = `Preparing OCR for page ${pageNumber} of ${pdfDocument.numPages}…`;
        const result = await window.KaiOcr.recognize(canvas, (progress) => {
          if (progress.status === "recognizing text") {
            const percent = Math.round(progress.progress * 100);
            pdfStatus.textContent = `Recognizing page ${pageNumber} of ${pdfDocument.numPages} (${percent}%)…`;
          }
        });
        recognizedText = result.data.text.trim();
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
      if (!recognizedText) {
        skipped += 1;
        scanned += 1;
        continue;
      }
      recognizedText.split(/\n+/).map((line) => line.trim()).filter(Boolean).forEach((line) => {
        const paragraph = document.createElement("p");
        paragraph.textContent = line;
        pageElement.append(paragraph);
      });
    } else {
      const content = await page.getTextContent();
      const sourceStyles = await resolvePdfSourceStyles(pdfDocument, content);
      const lines = extractPdfLines(content.items, sourceStyles);
      if (lines.length === 0) {
        skipped += 1;
        scanned += 1;
        continue;
      }
      pageElement.dataset.pdfLines = "true";
      lines.forEach((line, index) => {
        const paragraph = document.createElement("p");
        paragraph.textContent = line.text;
        const fontSize = scalePdfFontSize(line.fontSize, pageLayout.scale);
        const lineWidth = Math.max(0, line.endX - line.x) * pageLayout.scale;
        const maxIndent = Math.max(0, pageLayout.contentWidth - lineWidth);
        const leftIndent = Math.min(maxIndent, Math.max(0, line.x - page.view[0]) * pageLayout.scale);
        const lineGap = index === 0
          ? 0
          : Math.max(0, lines[index - 1].y - line.y - lines[index - 1].fontSize * 1.2)
            * pageLayout.scale;
        paragraph.dataset.pdfLine = "true";
        paragraph.dataset.docxSize = String(fontSize.docxHalfPoints);
        paragraph.dataset.pdfIndent = String(leftIndent);
        paragraph.dataset.pdfBefore = String(lineGap);
        paragraph.style.fontSize = `${fontSize.cssPixels}px`;
        paragraph.style.marginLeft = `${Math.min(100, leftIndent / pageLayout.contentWidth * 100)}%`;
        if (lineGap) paragraph.style.marginTop = `${lineGap * 4 / 3}px`;
        if (line.fontFamily) {
          const fontFamily = window.KaiFontManager?.resolveFontFamily(line.fontFamily) ?? line.fontFamily;
          paragraph.dataset.kaiFontFamily = fontFamily;
          paragraph.style.fontFamily = `"${fontFamily.replace(/["\\]/g, "")}"`;
        }
        pageElement.append(paragraph);
      });
    }

    if (!pageElement.textContent.trim() && !pageElement.querySelector("img")) {
      skipped += 1;
      continue;
    }
    pages += 1;
    pdfEditor.append(pageElement);
  }
  if (mode === "editable") await window.KaiFontManager?.loadSourceFonts(pdfEditor);
  return { pages, skipped, scanned };
}

async function resolvePdfSourceStyles(pdfDocument, content) {
  const styles = { ...content.styles };
  const commonObjects = pdfDocument._transport?.commonObjs;
  if (!commonObjects) return styles;
  const fontIds = [...new Set(content.items
    .filter((item) => typeof item.fontName === "string")
    .map((item) => item.fontName))];
  await Promise.all(fontIds.map((fontId) => new Promise((resolve) => {
    if (!commonObjects.has(fontId)) {
      resolve();
      return;
    }
    commonObjects.get(fontId, (font) => {
      if (font?.name) styles[fontId] = { ...styles[fontId], fontFamily: font.name };
      resolve();
    });
  })));
  return styles;
}

async function createWordSectionsFromPreview(editor, fullPageImages) {
  const pages = Array.from(editor.querySelectorAll(":scope > .document-page"));
  if (pages.length === 0 && (editor.textContent.trim() || editor.querySelector("img, table"))) {
    pages.push(editor);
  }
  const sections = [];

  for (const [pageIndex, page] of pages.entries()) {
    const landscape = page.dataset.landscape === "true";
    const children = await createDocxBlocks(page, landscape, fullPageImages);
    if (children.length === 0) continue;
    sections.push({
      properties: { page: a4PageProperties(landscape, fullPageImages) },
      children
    });
  }
  return sections;
}

async function createDocxBlocks(container, landscape = container.dataset.landscape === "true", fullPageImages = false) {
  const blocks = [];
  for (const node of container.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent.trim()) {
        blocks.push(new window.docx.Paragraph({
          children: [new window.docx.TextRun({ text: node.textContent.trim() })]
        }));
      }
      continue;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) continue;
    const tag = node.tagName;
    if (node.classList.contains("signature-pad")) continue;
    if (tag === "DIV" && node.style.textAlign) {
      node.querySelectorAll("p, h1, h2, h3, h4, h5, h6").forEach((paragraph) => {
        if (!paragraph.style.textAlign) paragraph.style.textAlign = node.style.textAlign;
      });
    }
    if (tag === "TABLE") {
      const table = await createDocxTable(node, landscape);
      if (table) blocks.push(table);
      continue;
    }
    if (tag === "IMG") {
      const image = await createDocxImage(node, container.dataset.landscape === "true", fullPageImages);
      if (image) blocks.push(new window.docx.Paragraph({
        children: [image],
        alignment: window.docx.AlignmentType.CENTER,
        spacing: { before: 0, after: 0 }
      }));
      continue;
    }
    if (["DIV", "UL", "OL", "COLGROUP", "TBODY", "THEAD", "TR"].includes(tag)) {
      if (tag === "DIV" && !node.textContent.trim() && !node.querySelector("img")) continue;
      blocks.push(...await createDocxBlocks(node, landscape, fullPageImages));
      continue;
    }

    const isHeading = /^H[1-6]$/.test(tag);
    const pdfDocxSize = Number.parseFloat(node.dataset?.docxSize ?? "");
    const importedFontSize = Number.parseFloat(node.style?.fontSize ?? "");
    const fontSize = isHeading
      ? Math.max(26, 40 - Number(tag[1]) * 3)
      : Number.isFinite(pdfDocxSize)
        ? Math.max(2, Math.min(144, Math.round(pdfDocxSize)))
        : Number.isFinite(importedFontSize)
          ? Math.max(12, Math.min(72, Math.round(importedFontSize * 1.5)))
          : undefined;
    const runs = await createDocxRuns(node.childNodes, {
      fontSize,
      font: docxFontFamily(node),
      color: docxTextColor(node)
    }, landscape, fullPageImages);
    if (runs.length === 0) continue;
    const lineSpacing = Number.parseFloat(node.style?.lineHeight ?? "");
    const paragraphOptions = {
      children: runs,
      spacing: {
        after: node.dataset?.pdfLine === "true" ? 0 : isHeading ? 120 : 80,
        ...(node.dataset?.pdfLine === "true" ? { before: Math.round(Number(node.dataset.pdfBefore) * 20) } : {}),
        ...(Number.isFinite(lineSpacing) ? { line: Math.round(lineSpacing * 240), lineRule: window.docx.LineRuleType.AUTO } : {})
      },
      ...(tag === "LI" && node.closest("ol")
        ? { numbering: { reference: "kai-numbered-list", level: 0 } }
        : tag === "LI" ? { bullet: { indent: 360 } } : {})
    };
    const indent = {};
    const pdfIndent = Number.parseFloat(node.dataset?.pdfIndent ?? "");
    if (Number.isFinite(pdfIndent)) {
      indent.left = Math.round(pdfIndent * 20);
    } else {
      for (const [cssProperty, docxProperty] of [
        ["marginLeft", "left"],
        ["marginRight", "right"]
      ]) {
        const value = Number.parseFloat(node.style?.[cssProperty] ?? "");
        if (Number.isFinite(value)) indent[docxProperty] = Math.round(value * 15);
      }
    }
    const firstLineIndent = Number.parseFloat(node.style?.textIndent ?? "");
    if (Number.isFinite(firstLineIndent)) {
      if (firstLineIndent < 0) indent.hanging = Math.round(Math.abs(firstLineIndent) * 15);
      else indent.firstLine = Math.round(firstLineIndent * 15);
    }
    if (Object.keys(indent).length) paragraphOptions.indent = indent;
    const alignment = {
      left: window.docx.AlignmentType.LEFT,
      right: window.docx.AlignmentType.RIGHT,
      center: window.docx.AlignmentType.CENTER,
      justify: window.docx.AlignmentType.JUSTIFIED
    }[node.style?.textAlign];
    if (alignment) paragraphOptions.alignment = alignment;
    const paragraph = new window.docx.Paragraph(paragraphOptions);
    blocks.push(paragraph);
  }
  return blocks;
}

async function createDocxTable(element, landscape) {
  const rows = Array.from(element.querySelectorAll("tr"))
    .filter((row) => row.closest("table") === element);
  if (rows.length === 0) return null;
  const columnPercentages = Array.from(element.querySelectorAll(":scope > colgroup > col"))
    .map((column) => Number.parseFloat(column.style.width ?? ""));
  const contentWidth = landscape ? 16838 : 10206;
  const tableRows = [];
  for (const row of rows) {
    const cells = Array.from(row.children).filter((cell) =>
      cell.tagName === "TD" || cell.tagName === "TH");
    const tableCells = [];
    let columnIndex = 0;
    for (const cell of cells) {
      const children = await createDocxBlocks(cell, landscape);
      const columnSpan = Math.max(1, Number.parseInt(cell.getAttribute("colspan") ?? "", 10) || 1);
      const rowSpan = Math.max(1, Number.parseInt(cell.getAttribute("rowspan") ?? "", 10) || 1);
      const widthPercentage = columnPercentages
        .slice(columnIndex, columnIndex + columnSpan)
        .reduce((sum, percentage) => sum + (Number.isFinite(percentage) ? percentage : 0), 0);
      tableCells.push(new window.docx.TableCell({
        children: children.length ? children : [new window.docx.Paragraph({ children: [] })],
        ...(cell.tagName === "TH" ? { shading: { fill: "EAF3F1" } } : {}),
        ...(columnSpan > 1 ? { columnSpan } : {}),
        ...(rowSpan > 1 ? { rowSpan } : {}),
        ...(widthPercentage > 0
          ? {
            width: {
              size: Math.round(contentWidth * widthPercentage / 100),
              type: window.docx.WidthType.DXA
            }
          }
          : {})
      }));
      columnIndex += columnSpan;
    }
    if (tableCells.length) tableRows.push(new window.docx.TableRow({ children: tableCells }));
  }
  if (tableRows.length === 0) return null;

  const border = {
    style: window.docx.BorderStyle.SINGLE,
    size: 4,
    color: "BDCFCC"
  };
  return new window.docx.Table({
    rows: tableRows,
    width: { size: 100, type: window.docx.WidthType.PERCENTAGE },
    borders: {
      top: border,
      bottom: border,
      left: border,
      right: border,
      insideHorizontal: border,
      insideVertical: border
    }
  });
}

async function createDocxRuns(nodes, formatting = {}, landscape = false, fullPageImages = false) {
  const runs = [];
  for (const node of nodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent) {
        runs.push(new window.docx.TextRun({
          text: node.textContent,
          font: formatting.font ?? "Arial",
          ...(formatting.bold ? { bold: true } : {}),
          ...(formatting.italics ? { italics: true } : {}),
          ...(formatting.underline ? { underline: {} } : {}),
          ...(formatting.strike ? { strike: true } : {}),
          ...(formatting.fontSize ? { size: formatting.fontSize } : {}),
          ...(formatting.color ? { color: formatting.color } : {}),
          ...(formatting.characterSpacing ? { characterSpacing: formatting.characterSpacing } : {}),
          ...(formatting.backgroundColor ? { shading: { fill: formatting.backgroundColor } } : {}),
          ...(formatting.superScript ? { superScript: true } : {}),
          ...(formatting.subScript ? { subScript: true } : {})
        }));
      }
      continue;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) continue;
    if (node.tagName === "IMG") {
      const image = await createDocxImage(node, landscape, fullPageImages);
      if (image) runs.push(image);
      continue;
    }
    if (node.tagName === "BR") {
      runs.push(new window.docx.TextRun({ break: 1 }));
      continue;
    }
    const nextFormatting = {
      ...formatting,
      font: formatting.font || docxFontFamily(node),
      bold: formatting.bold || node.tagName === "B" || node.tagName === "STRONG"
        || Number.parseInt(node.style?.fontWeight ?? "", 10) >= 600,
      italics: formatting.italics || node.tagName === "I" || node.tagName === "EM"
        || node.style?.fontStyle === "italic",
      underline: formatting.underline || node.tagName === "U" || /underline/.test(node.style?.textDecoration ?? ""),
      strike: formatting.strike || node.tagName === "S" || node.tagName === "DEL"
        || /line-through/.test(node.style?.textDecoration ?? ""),
      fontSize: formatting.fontSize || docxFontSize(node),
      color: formatting.color || docxTextColor(node),
      characterSpacing: formatting.characterSpacing || docxCharacterSpacing(node),
      backgroundColor: formatting.backgroundColor || docxBackgroundColor(node),
      superScript: formatting.superScript || node.style?.verticalAlign === "super",
      subScript: formatting.subScript || node.style?.verticalAlign === "sub"
    };
    runs.push(...await createDocxRuns(node.childNodes, nextFormatting, landscape, fullPageImages));
  }
  return runs;
}

function docxFontSize(element) {
  const pixels = Number.parseFloat(element.style?.fontSize ?? "");
  return Number.isFinite(pixels) ? Math.max(12, Math.min(108, Math.round(pixels * 1.5))) : undefined;
}

function docxFontFamily(element) {
  const family = (element.dataset?.kaiFontFamily || element.style?.fontFamily || element.getAttribute?.("face") || "")
    .split(",")[0].replace(/["']/g, "").trim();
  return family || undefined;
}

function docxTextColor(element) {
  const color = element.style?.color || element.getAttribute?.("color");
  if (!color) return undefined;
  const hex = color.match(/^#([0-9a-f]{6})$/i);
  if (hex) return hex[1].toUpperCase();
  const rgb = color.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (!rgb) return undefined;
  return rgb.slice(1, 4).map((part) => Number(part).toString(16).padStart(2, "0")).join("").toUpperCase();
}

function docxCharacterSpacing(element) {
  const pixels = Number.parseFloat(element.style?.letterSpacing ?? "");
  return Number.isFinite(pixels) && pixels !== 0 ? Math.round(pixels * 15) : undefined;
}

function docxBackgroundColor(element) {
  const background = element.style?.backgroundColor;
  if (!background || background === "transparent") return undefined;
  const hex = background.match(/^#([0-9a-f]{6})$/i);
  if (hex) return hex[1].toUpperCase();
  const rgb = background.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (!rgb) return undefined;
  return rgb.slice(1, 4).map((part) => Number(part).toString(16).padStart(2, "0")).join("").toUpperCase();
}

async function createDocxImage(element, landscape, fullPageImages = false) {
  const { fitImageToPage } = await import("./pdf-to-word-core.mjs");
  if (!element.naturalWidth) await element.decode();
  const data = pdfPreviewImageData.get(element)
    ?? new Uint8Array(await (await fetch(element.src)).arrayBuffer());
  if (data.length === 0) return null;
  const isSignature = element.classList.contains("document-signature");
  const maxWidth = isSignature ? 270 : fullPageImages ? (landscape ? 1123 : 794) : landscape ? 1050 : 720;
  const maxHeight = isSignature ? 78 : fullPageImages ? (landscape ? 794 : 1123) : landscape ? 720 : 1050;
  const dimensions = fitImageToPage(element.naturalWidth, element.naturalHeight, maxWidth, maxHeight);
  const width = Math.max(1, isSignature
    ? Number.parseFloat(element.style.width) || dimensions.width
    : dimensions.width);
  const height = Math.max(1, isSignature
    ? Number.parseFloat(element.style.height) || dimensions.height
    : dimensions.height);
  const floating = isSignature
    ? {
      horizontalPosition: {
        relative: window.docx.HorizontalPositionRelativeFrom.PAGE,
        offset: Math.round(
          (a4PageProperties(landscape).size.width * 635 - width * 9525)
          * Number(element.dataset.signatureX)
        )
      },
      verticalPosition: {
        relative: window.docx.VerticalPositionRelativeFrom.PAGE,
        offset: Math.round(
          (a4PageProperties(landscape).size.height * 635 - height * 9525)
          * Number(element.dataset.signatureY)
        )
      },
      wrap: { type: window.docx.TextWrappingType.NONE },
      allowOverlap: true
    }
    : fullPageImages
      ? fullPageImagePosition()
    : undefined;
  return new window.docx.ImageRun({
    data,
    ...(floating ? { floating } : {}),
    transformation: {
      width,
      height
    }
  });
}

function a4PageProperties(landscape, noMargins = false) {
  return {
    size: landscape
      ? { width: 16838, height: 11906 }
      : { width: 11906, height: 16838 },
    margin: noMargins
      ? { top: 0, right: 0, bottom: 0, left: 0 }
      : { top: 850, right: 850, bottom: 850, left: 850 }
  };
}

function fullPageImagePosition() {
  return {
    horizontalPosition: {
      relative: window.docx.HorizontalPositionRelativeFrom.PAGE,
      offset: 0
    },
    verticalPosition: {
      relative: window.docx.VerticalPositionRelativeFrom.PAGE,
      offset: 0
    },
    wrap: { type: window.docx.TextWrappingType.NONE },
    allowOverlap: true
  };
}

function downloadBlob(blob, filename) {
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

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

"use strict";

const imageInput = document.querySelector("#image-input");
const chooseButton = document.querySelector("#choose-button");
const addMoreButton = document.querySelector("#add-more-button");
const imageList = document.querySelector("#image-list");
const emptyState = document.querySelector("#empty-state");
const addMoreWrap = document.querySelector("#add-more-wrap");
const imageCount = document.querySelector("#image-count");
const clearButton = document.querySelector("#clear-button");
const createButton = document.querySelector("#create-button");
const statusMessage = document.querySelector("#status-message");
const autoCrop = document.querySelector("#auto-crop");

/** @type {{file: File, url: string}[]} */
let images = [];

chooseButton.addEventListener("click", openImagePicker);
addMoreButton.addEventListener("click", openImagePicker);
imageInput.addEventListener("change", () => {
  const selected = Array.from(imageInput.files ?? [])
    .filter((file) => file.type.startsWith("image/"));
  images.push(...selected.map((file) => ({ file, url: URL.createObjectURL(file) })));
  imageInput.value = "";
  statusMessage.textContent = "";
  renderImages();
});
clearButton.addEventListener("click", () => {
  images.forEach(({ url }) => URL.revokeObjectURL(url));
  images = [];
  statusMessage.textContent = "";
  renderImages();
});
createButton.addEventListener("click", createPdf);

function openImagePicker() {
  imageInput.click();
}

function renderImages() {
  const hasImages = images.length > 0;
  emptyState.hidden = hasImages;
  imageList.hidden = !hasImages;
  addMoreWrap.hidden = !hasImages;
  clearButton.hidden = !hasImages;
  createButton.disabled = !hasImages;
  imageCount.textContent = hasImages
    ? `${images.length} ${images.length === 1 ? "image" : "images"} selected`
    : "No images added yet";
  imageList.replaceChildren();

  images.forEach(({ file, url }, index) => {
    const card = document.createElement("article");
    card.className = "image-card";

    const preview = document.createElement("img");
    preview.src = url;
    preview.alt = file.name;

    const pageNumber = document.createElement("span");
    pageNumber.className = "image-index";
    pageNumber.textContent = String(index + 1);

    const removeButton = document.createElement("button");
    removeButton.className = "remove-image";
    removeButton.type = "button";
    removeButton.textContent = "×";
    removeButton.setAttribute("aria-label", `Remove ${file.name}`);
    removeButton.addEventListener("click", () => {
      URL.revokeObjectURL(images[index].url);
      images.splice(index, 1);
      renderImages();
    });

    const fileName = document.createElement("div");
    fileName.className = "image-name";
    fileName.textContent = file.name;
    fileName.title = file.name;

    card.append(preview, pageNumber, removeButton, fileName);
    imageList.append(card);
  });
}

async function createPdf() {
  if (images.length === 0 || createButton.disabled) return;

  createButton.disabled = true;
  createButton.textContent = "Creating…";
  statusMessage.textContent = "";

  try {
    const pages = [];
    for (const { file } of images) {
      pages.push(await imageToPdfPage(file, autoCrop.checked));
    }

    const pdf = buildPdf(pages);
    const blob = new Blob([pdf], { type: "application/pdf" });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = "kai-images.pdf";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
  } catch (error) {
    statusMessage.textContent = error instanceof Error
      ? `Could not create the PDF: ${error.message}`
      : "Could not create the PDF. Please try again.";
  } finally {
    createButton.disabled = images.length === 0;
    createButton.innerHTML = 'Create PDF <span aria-hidden="true">→</span>';
  }
}

async function imageToPdfPage(file, shouldAutoCrop) {
  const image = await loadImage(file);
  const crop = shouldAutoCrop ? detectPaperCrop(image) : null;
  const sourceX = crop?.x ?? 0;
  const sourceY = crop?.y ?? 0;
  const sourceWidth = crop?.width ?? image.naturalWidth;
  const sourceHeight = crop?.height ?? image.naturalHeight;
  const pageAspect = 210 / 297;
  const canvas = document.createElement("canvas");
  canvas.width = sourceWidth > sourceHeight * pageAspect
    ? sourceWidth
    : Math.ceil(sourceHeight * pageAspect);
  canvas.height = sourceHeight > sourceWidth / pageAspect
    ? sourceHeight
    : Math.ceil(sourceWidth / pageAspect);

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not process an image.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  const offsetX = Math.floor((canvas.width - sourceWidth) / 2);
  const offsetY = Math.floor((canvas.height - sourceHeight) / 2);
  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight,
    offsetX, offsetY, sourceWidth, sourceHeight);

  const jpeg = await new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error(`Could not process ${file.name}.`));
    }, "image/jpeg", 0.92);
  });
  return {
    width: canvas.width,
    height: canvas.height,
    data: new Uint8Array(await jpeg.arrayBuffer())
  };
}

function detectPaperCrop(image) {
  const maxDimension = 640;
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
  const isPaper = new Uint8Array(total);
  const cornerWidth = Math.max(1, Math.floor(width * 0.08));
  const cornerHeight = Math.max(1, Math.floor(height * 0.08));
  const cornerPaper = [0, 0, 0, 0];
  let paperPixels = 0;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x;
      const pixel = index * 4;
      const red = pixels[pixel];
      const green = pixels[pixel + 1];
      const blue = pixels[pixel + 2];
      const brightness = (red * 299 + green * 587 + blue * 114) / 1000;
      const saturation = Math.max(red, green, blue) === 0
        ? 0
        : (Math.max(red, green, blue) - Math.min(red, green, blue))
          / Math.max(red, green, blue);
      const paper = pixels[pixel + 3] > 0 && brightness >= 155 && saturation <= 0.36;

      if (!paper) continue;
      isPaper[index] = 1;
      paperPixels += 1;

      if (y < cornerHeight) {
        if (x < cornerWidth) cornerPaper[0] += 1;
        if (x >= width - cornerWidth) cornerPaper[1] += 1;
      } else if (y >= height - cornerHeight) {
        if (x < cornerWidth) cornerPaper[2] += 1;
        if (x >= width - cornerWidth) cornerPaper[3] += 1;
      }
    }
  }

  if (paperPixels / total > 0.95) return null;
  const paperCorners = cornerPaper.filter((count) =>
    count / (cornerWidth * cornerHeight) > 0.55).length;
  if (paperCorners >= 3) return null;

  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let largestCount = 0;
  const components = [];

  for (let start = 0; start < total; start += 1) {
    if (!isPaper[start] || visited[start]) continue;

    let head = 0;
    let tail = 0;
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    queue[tail++] = start;
    visited[start] = 1;

    while (head < tail) {
      const point = queue[head++];
      const x = point % width;
      const y = Math.floor(point / width);
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);

      if (x > 0 && isPaper[point - 1] && !visited[point - 1]) {
        visited[point - 1] = 1;
        queue[tail++] = point - 1;
      }
      if (x + 1 < width && isPaper[point + 1] && !visited[point + 1]) {
        visited[point + 1] = 1;
        queue[tail++] = point + 1;
      }
      if (y > 0 && isPaper[point - width] && !visited[point - width]) {
        visited[point - width] = 1;
        queue[tail++] = point - width;
      }
      if (y + 1 < height && isPaper[point + width] && !visited[point + width]) {
        visited[point + width] = 1;
        queue[tail++] = point + width;
      }
    }

    if (tail > largestCount) largestCount = tail;
    components.push({ count: tail, minX, minY, maxX, maxY });
  }

  if (largestCount / total < 0.12) return null;
  const minimumComponent = Math.max(64, largestCount * 0.03, total * 0.002);
  const bounds = { minX: width, minY: height, maxX: 0, maxY: 0 };
  let paperArea = 0;
  for (const component of components) {
    if (component.count < minimumComponent) continue;
    bounds.minX = Math.min(bounds.minX, component.minX);
    bounds.minY = Math.min(bounds.minY, component.minY);
    bounds.maxX = Math.max(bounds.maxX, component.maxX);
    bounds.maxY = Math.max(bounds.maxY, component.maxY);
    paperArea += component.count;
  }
  const boxWidth = bounds.maxX - bounds.minX + 1;
  const boxHeight = bounds.maxY - bounds.minY + 1;
  if (boxWidth / width < 0.3 || boxHeight / height < 0.3
    || paperArea / (boxWidth * boxHeight) < 0.35) {
    return null;
  }

  const margin = Math.max(2, Math.round(Math.min(width, height) * 0.012));
  const left = Math.max(0, bounds.minX - margin);
  const top = Math.max(0, bounds.minY - margin);
  const right = Math.min(width, bounds.maxX + margin + 1);
  const bottom = Math.min(height, bounds.maxY + margin + 1);

  return {
    x: Math.round(left / scale),
    y: Math.round(top / scale),
    width: Math.min(image.naturalWidth - Math.round(left / scale),
      Math.round((right - left) / scale)),
    height: Math.min(image.naturalHeight - Math.round(top / scale),
      Math.round((bottom - top) / scale))
  };
}

function loadImage(file) {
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

function buildPdf(pages) {
  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let length = 0;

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
    const pageWidth = 595.28;
    const pageHeight = 841.89;
    const scale = Math.min(pageWidth / page.width, pageHeight / page.height);
    const imageWidth = page.width * scale;
    const imageHeight = page.height * scale;
    const x = (pageWidth - imageWidth) / 2;
    const y = (pageHeight - imageHeight) / 2;
    const content = `q\n${imageWidth.toFixed(3)} 0 0 ${imageHeight.toFixed(3)} ${x.toFixed(3)} ${y.toFixed(3)} cm\n/Im0 Do\nQ\n`;
    const imageDictionary = `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.data.length} >>\nstream\n`;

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

  const pdf = new Uint8Array(length);
  let position = 0;
  for (const chunk of chunks) {
    pdf.set(chunk, position);
    position += chunk.length;
  }
  return pdf;
}

export const MAX_TARGET_BYTES = 100 * 1024 * 1024;
export const SIZE_UNITS = Object.freeze({KB: 1024, MB: 1024 * 1024});

export function parseSizeRequest({enabled, mode, amount, unit}) {
  if (!enabled) return {enabled: false};
  if (!["maximum", "minimum", "approximate", "exact"].includes(mode)) {
    throw new Error("Choose a supported file-size adjustment mode.");
  }
  const multiplier = SIZE_UNITS[unit];
  const numericAmount = Number(amount);
  if (!multiplier || !Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error("Enter a positive target size and select KB or MB.");
  }
  const targetBytes = Math.round(numericAmount * multiplier);
  if (targetBytes > MAX_TARGET_BYTES) {
    throw new Error("Target file size cannot exceed 100 MB.");
  }
  return {enabled: true, mode, targetBytes};
}

export function evaluateTargetSize(actualBytes, request, tolerance = 0.02) {
  if (!request?.enabled) return {achieved: true, differenceBytes: 0};
  const differenceBytes = actualBytes - request.targetBytes;
  const achieved = request.mode === "maximum" ? differenceBytes <= 0
    : request.mode === "minimum" ? differenceBytes >= 0
      : request.mode === "exact" ? differenceBytes === 0
        : Math.abs(differenceBytes) <= Math.max(1, request.targetBytes * tolerance);
  return {achieved, differenceBytes};
}

export async function optimizeDocumentBlob(originalBlob, {
  filename = "document",
  request = {enabled: false},
  JSZip
} = {}) {
  if (!(originalBlob instanceof Blob)) throw new TypeError("A document Blob is required.");
  const originalBytes = originalBlob.size;
  const original = {
    blob: originalBlob,
    originalBytes,
    finalBytes: originalBytes,
    validation: {packageContents: "not checked", visualLayout: "not checked"},
    reason: "No size optimization was requested."
  };
  if (!request.enabled) return {...original, ...evaluateTargetSize(originalBytes, request)};

  const isDocx = /\.docx$/iu.test(filename)
    || originalBlob.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if (!isDocx) {
    return {
      ...original,
      ...evaluateTargetSize(originalBytes, request),
      reason: "No safe lossless optimizer is available for this format; the original generated file was retained."
    };
  }
  if (!JSZip) {
    return {
      ...original,
      ...evaluateTargetSize(originalBytes, request),
      reason: "The Word package optimizer is unavailable; the original generated file was retained."
    };
  }
  if (originalBytes > MAX_TARGET_BYTES) {
    return {
      ...original,
      ...evaluateTargetSize(originalBytes, request),
      reason: "The document exceeds the safe in-browser optimization limit; the original generated file was retained."
    };
  }

  try {
    const source = await JSZip.loadAsync(originalBlob, {checkCRC32: true});
    const sourceNames = Object.keys(source.files).sort();
    const fileNames = sourceNames.filter((name) => !source.files[name].dir);
    if (sourceNames.length > 5000 || !source.file("[Content_Types].xml") || !source.file("word/document.xml")) {
      throw new Error("This is not a supported, bounded DOCX package.");
    }

    const contents = new Map();
    let expandedBytes = 0;
    for (const name of fileNames) {
      const entry = source.files[name];
      const declaredSize = entry._data?.uncompressedSize;
      if (Number.isFinite(declaredSize)) expandedBytes += declaredSize;
      if (expandedBytes > MAX_TARGET_BYTES) throw new Error("The uncompressed package exceeds the safe processing limit.");
      contents.set(name, await entry.async("uint8array"));
    }

    const archive = new JSZip();
    for (const name of sourceNames) {
      const entry = source.files[name];
      if (entry.dir) {
        archive.folder(name);
      } else {
        archive.file(name, contents.get(name), {
          date: entry.date,
          comment: entry.comment,
          unixPermissions: entry.unixPermissions,
          dosPermissions: entry.dosPermissions
        });
      }
    }
    const candidate = await archive.generateAsync({
      type: "blob",
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      compression: "DEFLATE",
      compressionOptions: {level: 9}
    });
    const verified = await JSZip.loadAsync(candidate, {checkCRC32: true});
    const verifiedNames = Object.keys(verified.files).sort();
    if (verifiedNames.length !== sourceNames.length || verifiedNames.some((name, index) => name !== sourceNames[index])) {
      throw new Error("The regenerated Word package changed its file structure.");
    }
    for (const name of fileNames) {
      const bytes = await verified.file(name).async("uint8array");
      if (!bytesEqual(bytes, contents.get(name))) throw new Error(`The Word package changed content at ${name}.`);
    }

    const selectCandidate = selectByTarget(originalBlob, candidate, request);
    const selected = selectCandidate ? candidate : originalBlob;
    const finalBytes = selected.size;
    const size = evaluateTargetSize(finalBytes, request);
    return {
      blob: selected,
      originalBytes,
      finalBytes,
      ...size,
      validation: {packageContents: "passed", visualLayout: "not independently rendered"},
      reason: candidate.size < originalBytes
        ? selectCandidate
          ? "DOCX ZIP compression reduced package size; every uncompressed package entry was byte-verified. Visual rendering was not independently compared."
          : "The validated DOCX compression candidate was not closer to the requested target; the original was retained."
        : "Lossless DOCX recompression did not reduce file size; the original was retained."
    };
  } catch (error) {
    return {
      ...original,
      ...evaluateTargetSize(originalBytes, request),
      validation: {packageContents: "failed", visualLayout: "not checked"},
      reason: `DOCX optimization was rejected and the original was retained: ${error instanceof Error ? error.message : String(error)}`
    };
  }
}

function selectByTarget(original, candidate, request) {
  if (candidate.size >= original.size) return false;
  if (request.mode === "minimum") return evaluateTargetSize(original.size, request).achieved;
  if (request.mode === "approximate" || request.mode === "exact") {
    return Math.abs(candidate.size - request.targetBytes) < Math.abs(original.size - request.targetBytes);
  }
  return true;
}

function bytesEqual(left, right) {
  if (left.length !== right.length) return false;
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) return false;
  }
  return true;
}

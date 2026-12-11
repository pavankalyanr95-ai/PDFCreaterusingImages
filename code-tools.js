import { analyzeSource, applyJsonCopy, compareJson, formatJsonDifference, parseJson } from "./code-tools-core.mjs";

const sourceInput = document.querySelector("#code-source");
const sourceFile = document.querySelector("#code-source-file");
const analysisOutput = document.querySelector("#code-analysis");
const codeStatus = document.querySelector("#code-tools-status");
const jsonA = document.querySelector("#json-source-a");
const jsonB = document.querySelector("#json-source-b");
const jsonFileA = document.querySelector("#json-file-a");
const jsonFileB = document.querySelector("#json-file-b");
const jsonValidation = document.querySelector("#json-validation");
const jsonDiff = document.querySelector("#json-diff");
const jsonCopyArrows = document.querySelector("#json-copy-arrows");
const jsonCopyArrowTrack = document.querySelector("#json-copy-arrow-track");
let currentJsonDifferences = [];

function updateJsonLineNumbers(textarea, gutter) {
  const lineCount = textarea.value ? textarea.value.split(/\r\n|\n|\r/).length : 1;
  gutter.textContent = Array.from({ length: lineCount }, (_, index) => String(index + 1)).join("\n");
}

function syncJsonGutter(textarea, gutter) {
  gutter.scrollTop = textarea.scrollTop;
}

function clearJsonHighlights(textarea) {
  const wrapper = textarea.closest(".json-editor-with-lines");
  wrapper?.querySelectorAll(".json-highlight-line").forEach((element) => element.remove());
  wrapper?.classList.remove("has-json-highlights");
}

function clearJsonComparison() {
  currentJsonDifferences = [];
  jsonDiff.replaceChildren();
  jsonDiff.className = "json-diff";
  jsonCopyArrowTrack.replaceChildren();
  jsonCopyArrows.hidden = true;
  clearJsonHighlights(jsonA);
  clearJsonHighlights(jsonB);
}

function parseJsonPath(path) {
  if (!path || path === "$") return [];
  const segments = [];
  let index = path.startsWith("$") ? 1 : 0;
  while (index < path.length) {
    if (path[index] === ".") {
      const start = ++index;
      while (index < path.length && path[index] !== "." && path[index] !== "[") index += 1;
      segments.push({ type: "key", value: path.slice(start, index) });
      continue;
    }
    if (path[index] === "[") {
      const start = ++index;
      if (path[index] === '"') {
        index += 1;
        let escaped = false;
        while (index < path.length) {
          if (escaped) escaped = false;
          else if (path[index] === "\\") escaped = true;
          else if (path[index] === '"') {
            index += 1;
            break;
          }
          index += 1;
        }
        segments.push({ type: "key", value: JSON.parse(path.slice(start, index)) });
      } else {
        while (index < path.length && path[index] !== "]") index += 1;
        segments.push({ type: "index", value: Number(path.slice(start, index)) });
      }
      index += 1;
      continue;
    }
    return [];
  }
  return segments;
}

function escapedJsonKey(key) {
  return JSON.stringify(String(key));
}

function findArrayItemRange(lines, openingLine, index) {
  const opening = lines[openingLine] || "";
  const indent = opening.match(/^\s*/)?.[0].length || 0;
  const itemIndent = indent + 2;
  const itemLines = [];
  let bracketDepth = 0;
  let inString = false;
  let escaped = false;

  for (let lineIndex = openingLine; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex];
    if (lineIndex === openingLine) {
      const afterBracket = line.slice(line.indexOf("[") + 1);
      if (afterBracket.includes("]")) return [lineIndex, lineIndex];
      if (afterBracket.trim()) itemLines.push(lineIndex);
    }
    for (let charIndex = lineIndex === openingLine ? line.indexOf("[") + 1 : 0; charIndex < line.length; charIndex += 1) {
      const char = line[charIndex];
      if (inString) {
        if (escaped) escaped = false;
        else if (char === "\\") escaped = true;
        else if (char === '"') inString = false;
        continue;
      }
      if (char === '"') inString = true;
      else if (char === "[") bracketDepth += 1;
      else if (char === "]") {
        if (bracketDepth === 0) return itemLines[index] !== undefined ? [itemLines[index], itemLines[Math.min(index + 1, itemLines.length) - 1] || itemLines[index]] : [openingLine, lineIndex];
        bracketDepth -= 1;
      } else if (char === "{" || char === "}") {
        // Top-level array items are identified by indentation below.
      }
    }
    if (lineIndex > openingLine) {
      const currentIndent = line.match(/^\s*/)?.[0].length || 0;
      const trimmed = line.trim();
      if (currentIndent === itemIndent && trimmed && !trimmed.startsWith("]")) itemLines.push(lineIndex);
    }
  }
  return [openingLine, lines.length - 1];
}

function findJsonLine(source, path) {
  let formatted;
  try {
    formatted = JSON.stringify(parseJson(source), null, 2);
  } catch {
    return null;
  }
  const lines = formatted.split(/\r?\n/);
  const segments = parseJsonPath(path);
  let searchStart = 0;
  let rangeEnd = lines.length - 1;

  for (let segmentIndex = 0; segmentIndex < segments.length; segmentIndex += 1) {
    const segment = segments[segmentIndex];
    if (segment.type === "key") {
      const keyText = escapedJsonKey(segment.value) + ":";
      let found = -1;
      for (let lineIndex = searchStart; lineIndex <= rangeEnd; lineIndex += 1) {
        if (lines[lineIndex].trimStart().startsWith(keyText) || lines[lineIndex].includes(keyText)) {
          found = lineIndex;
          break;
        }
      }
      if (found < 0) return null;
      searchStart = found;
      const sameLine = lines[found];
      const colon = sameLine.indexOf(":");
      if (colon >= 0) {
        const value = sameLine.slice(colon + 1).trim();
        if (value.includes("[") && segments[segmentIndex + 1]?.type === "index") {
          searchStart = found;
        } else if (!value) {
          searchStart = found + 1;
        }
      }
    } else {
      let openingLine = -1;
      for (let lineIndex = searchStart; lineIndex <= rangeEnd; lineIndex += 1) {
        if (lines[lineIndex].includes("[") && !lines[lineIndex].trimStart().startsWith('"')) {
          openingLine = lineIndex;
          break;
        }
        if (lineIndex > searchStart && lines[lineIndex].trim() === "[") {
          openingLine = lineIndex;
          break;
        }
      }
      if (openingLine < 0) return searchStart;
      const [itemStart, itemEnd] = findArrayItemRange(lines, openingLine, segment.value);
      if (itemStart === itemEnd && itemStart === openingLine) return null;
      searchStart = itemStart;
      rangeEnd = itemEnd;
    }
  }
  return searchStart >= 0 ? searchStart + 1 : null;
}

function highlightJsonLines(textarea, lineNumbers) {
  clearJsonHighlights(textarea);
  if (!lineNumbers.length) return;
  const uniqueLines = [...new Set(lineNumbers)].filter((line) => line > 0);
  if (!uniqueLines.length) return;
  const wrapper = textarea.closest(".json-editor-with-lines");
  if (!wrapper) return;
  wrapper.classList.add("has-json-highlights");
  const lineHeight = 18.6;
  for (const lineNumber of uniqueLines) {
    const highlight = document.createElement("div");
    highlight.className = "json-highlight-line";
    highlight.dataset.lineNumber = String(lineNumber);
    highlight.style.top = `${14 + (lineNumber - 1) * lineHeight}px`;
    highlight.style.transform = `translateY(${-textarea.scrollTop}px)`;
    wrapper.append(highlight);
  }
  if (!textarea.dataset.jsonHighlightScrollBound) {
    textarea.dataset.jsonHighlightScrollBound = "true";
    textarea.addEventListener("scroll", () => {
      wrapper.querySelectorAll(".json-highlight-line").forEach((highlight) => {
        highlight.style.transform = `translateY(${-textarea.scrollTop}px)`;
      });
    });
  }
}

function renderJsonCopyArrows(differences, linePairs) {
  jsonCopyArrowTrack.replaceChildren();
  differences.slice(0, 500).forEach((difference, index) => {
    const [lineA, lineB] = linePairs[index] || [];
    const sourceLine = lineA || lineB || 1;
    const destinationLine = lineB || lineA || sourceLine;
    const top = 14 + ((sourceLine + destinationLine) / 2 - 1) * 18.6 + 9.3;
    const group = document.createElement("div");
    group.className = "json-copy-arrow-pair";
    group.dataset.baseTop = String(top);
    group.style.top = `${top}px`;
    group.title = difference.path;
    for (const [side, arrow] of [["b", "←"], ["a", "→"]]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "json-copy-arrow";
      button.dataset.diffIndex = String(index);
      button.dataset.sourceSide = side;
      const sourceName = side.toUpperCase();
      const targetName = side === "a" ? "B" : "A";
      button.setAttribute("aria-label", `Copy ${difference.path} from JSON ${sourceName} to JSON ${targetName}`);
      button.title = `Copy JSON ${sourceName} to JSON ${targetName}`;
      button.textContent = arrow;
      group.append(button);
    }
    jsonCopyArrowTrack.append(group);
  });
  jsonCopyArrows.hidden = !differences.length;
  syncJsonCopyArrows();
}

function syncJsonCopyArrows() {
  const scrollOffset = (jsonA.scrollTop + jsonB.scrollTop) / 2;
  jsonCopyArrowTrack.querySelectorAll(".json-copy-arrow-pair").forEach((group) => {
    group.style.transform = `translate(-50%, calc(-50% - ${scrollOffset}px))`;
  });
}

for (const [textarea, gutter] of [
  [jsonA, document.querySelector("#json-lines-a")],
  [jsonB, document.querySelector("#json-lines-b")]
]) {
  updateJsonLineNumbers(textarea, gutter);
  textarea.addEventListener("input", () => {
    updateJsonLineNumbers(textarea, gutter);
    clearJsonHighlights(textarea);
    clearJsonComparison();
  });
  textarea.addEventListener("scroll", () => {
    syncJsonGutter(textarea, gutter);
    syncJsonCopyArrows();
  });
}

function report(message = "", error = false) {
  codeStatus.textContent = message;
  codeStatus.classList.toggle("error", error);
}

function renderAnalysis() {
  const analysis = analyzeSource(sourceInput.value, sourceFile.files?.[0]?.name || "");
  const items = [
    ["Language", analysis.language],
    ["Lines", analysis.lines.toLocaleString()],
    ["Words", analysis.words.toLocaleString()],
    ["Characters", analysis.characters.toLocaleString()],
    ["Size", formatBytes(analysis.bytes)],
    ["Blank lines", analysis.blankLines.toLocaleString()],
    ["Longest line", `${analysis.longestLine} chars`],
    ["Unmatched brackets", analysis.unmatchedBrackets.toLocaleString()],
    ["Mismatched brackets", analysis.mismatchedBrackets.toLocaleString()]
  ];
  analysisOutput.replaceChildren(...items.map(([label, value]) => {
    const wrapper = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = label;
    dd.textContent = value;
    wrapper.append(dt, dd);
    return wrapper;
  }));
  report("Source analysis complete.");
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function readSourceFile(input, target) {
  const file = input.files?.[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    report("Choose a source file smaller than 2 MB.", true);
    input.value = "";
    return;
  }
  target.value = await file.text();
  renderAnalysis();
}

sourceFile.addEventListener("change", () => readSourceFile(sourceFile, sourceInput));
document.querySelector("#code-analyze-button").addEventListener("click", renderAnalysis);
document.querySelector("#code-copy-button").addEventListener("click", async () => {
  if (!sourceInput.value) return report("There is no source text to copy.", true);
  try {
    await navigator.clipboard.writeText(sourceInput.value);
    report("Source copied to the clipboard.");
  } catch {
    report("Clipboard access is unavailable. Select the text and copy it manually.", true);
  }
});
document.querySelector("#code-download-button").addEventListener("click", () => {
  if (!sourceInput.value) return report("There is no source text to download.", true);
  const name = sourceFile.files?.[0]?.name || "source.txt";
  downloadText(name, sourceInput.value);
  report(`Downloaded ${name}.`);
});

function downloadText(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}

async function readJsonFile(input, target) {
  const file = input.files?.[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    jsonValidation.textContent = "Choose a JSON file smaller than 5 MB.";
    jsonValidation.className = "json-validation error";
    input.value = "";
    return;
  }
  target.value = await file.text();
  clearJsonHighlights(target);
  clearJsonComparison();
  updateJsonLineNumbers(target, document.querySelector(target === jsonA ? "#json-lines-a" : "#json-lines-b"));
  jsonValidation.textContent = `${file.name} loaded.`;
  jsonValidation.className = "json-validation";
}

jsonFileA.addEventListener("change", () => readJsonFile(jsonFileA, jsonA));
jsonFileB.addEventListener("change", () => readJsonFile(jsonFileB, jsonB));

function formatJsonField(field, buttonName) {
  try {
    const value = parseJson(field.value);
    field.value = JSON.stringify(value, null, 2);
    const gutter = document.querySelector(field === jsonA ? "#json-lines-a" : "#json-lines-b");
    updateJsonLineNumbers(field, gutter);
    clearJsonHighlights(field);
    clearJsonComparison();
    jsonValidation.textContent = `${buttonName} is valid JSON.`;
    jsonValidation.className = "json-validation success";
  } catch (error) {
    jsonValidation.textContent = error.message;
    jsonValidation.className = "json-validation error";
    clearJsonComparison();
  }
}

document.querySelector("#json-parse-a-button").addEventListener("click", () => formatJsonField(jsonA, "JSON A"));
document.querySelector("#json-parse-b-button").addEventListener("click", () => formatJsonField(jsonB, "JSON B"));
document.querySelector("#json-minify-button").addEventListener("click", () => {
  try {
    jsonA.value = JSON.stringify(parseJson(jsonA.value));
    jsonB.value = JSON.stringify(parseJson(jsonB.value));
    updateJsonLineNumbers(jsonA, document.querySelector("#json-lines-a"));
    updateJsonLineNumbers(jsonB, document.querySelector("#json-lines-b"));
    clearJsonHighlights(jsonA);
    clearJsonHighlights(jsonB);
    clearJsonComparison();
    jsonValidation.textContent = "Both JSON documents are valid and minified.";
    jsonValidation.className = "json-validation success";
  } catch (error) {
    jsonValidation.textContent = error.message;
    jsonValidation.className = "json-validation error";
  }
});
function compareJsonDocuments(message = "") {
  try {
    jsonA.value = JSON.stringify(parseJson(jsonA.value), null, 2);
    jsonB.value = JSON.stringify(parseJson(jsonB.value), null, 2);
    updateJsonLineNumbers(jsonA, document.querySelector("#json-lines-a"));
    updateJsonLineNumbers(jsonB, document.querySelector("#json-lines-b"));
    clearJsonHighlights(jsonA);
    clearJsonHighlights(jsonB);
    const left = parseJson(jsonA.value);
    const right = parseJson(jsonB.value);
    const differences = compareJson(left, right);
    currentJsonDifferences = differences;
    jsonValidation.textContent = (differences.length
      ? `${differences.length} difference${differences.length === 1 ? "" : "s"} found.`
      : "Both JSON documents are valid and identical.") + (message ? ` ${message}` : "");
    jsonValidation.className = differences.length ? "json-validation warning" : "json-validation success";
    jsonDiff.replaceChildren();
    const linePairs = [];
    if (differences.length) {
      const leftLines = [];
      const rightLines = [];
      for (const difference of differences) {
        let lineA = null;
        let lineB = null;
        if (difference.type !== "added") {
          lineA = findJsonLine(jsonA.value, difference.path);
          if (lineA) leftLines.push(lineA);
        }
        if (difference.type !== "removed") {
          lineB = findJsonLine(jsonB.value, difference.path);
          if (lineB) rightLines.push(lineB);
        }
        linePairs.push([lineA, lineB]);
      }
      highlightJsonLines(jsonA, leftLines);
      highlightJsonLines(jsonB, rightLines);
    }
    renderJsonCopyArrows(differences, linePairs);
    if (!differences.length) {
      jsonDiff.className = "json-diff";
      return;
    }
    jsonDiff.className = "json-diff has-differences";
    for (const [index, difference] of differences.slice(0, 500).entries()) {
      const line = document.createElement("div");
      line.className = `json-diff-line ${difference.type}`;
      const number = document.createElement("span");
      number.className = "json-diff-number";
      number.textContent = String(index + 1);
      const text = document.createElement("span");
      text.textContent = formatJsonDifference(difference);
      line.append(number, text);
      jsonDiff.append(line);
    }
    if (differences.length > 500) {
      const line = document.createElement("div");
      line.className = "json-diff-line";
      const number = document.createElement("span");
      number.className = "json-diff-number";
      number.textContent = "501";
      const text = document.createElement("span");
      text.textContent = `… ${differences.length - 500} additional differences not shown`;
      line.append(number, text);
      jsonDiff.append(line);
    }
  } catch (error) {
    jsonValidation.textContent = error.message;
    jsonValidation.className = "json-validation error";
    clearJsonComparison();
  }
}

document.querySelector("#json-compare-button").addEventListener("click", () => compareJsonDocuments());
jsonCopyArrows.addEventListener("click", (event) => {
  const button = event.target.closest(".json-copy-arrow");
  if (!button) return;
  const difference = currentJsonDifferences[Number(button.dataset.diffIndex)];
  if (!difference) return;
  try {
    const updated = applyJsonCopy(
      parseJson(jsonA.value),
      parseJson(jsonB.value),
      difference.path,
      button.dataset.sourceSide
    );
    jsonA.value = JSON.stringify(updated.left, null, 2);
    jsonB.value = JSON.stringify(updated.right, null, 2);
    updateJsonLineNumbers(jsonA, document.querySelector("#json-lines-a"));
    updateJsonLineNumbers(jsonB, document.querySelector("#json-lines-b"));
    compareJsonDocuments(`Copied ${difference.path} from JSON ${button.dataset.sourceSide.toUpperCase()} to JSON ${button.dataset.sourceSide === "a" ? "B" : "A"}.`);
  } catch (error) {
    jsonValidation.textContent = error.message;
    jsonValidation.className = "json-validation error";
  }
});

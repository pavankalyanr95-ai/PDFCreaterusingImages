import { applyJsonCopy, compareJson, formatJson, formatJsonDifference, mapJsonLines, parseJson } from "./code-tools-core.mjs";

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
  jsonCopyArrows.classList.add("is-empty");
  jsonCopyArrows.setAttribute("aria-hidden", "true");
  clearJsonHighlights(jsonA);
  clearJsonHighlights(jsonB);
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
  const hasDifferences = differences.length > 0;
  jsonCopyArrows.classList.toggle("is-empty", !hasDifferences);
  jsonCopyArrows.setAttribute("aria-hidden", String(!hasDifferences));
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

async function readJsonFile(input, target) {
  const file = input.files?.[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    jsonValidation.textContent = "Choose a JSON file smaller than 5 MB.";
    jsonValidation.className = "json-validation error";
    input.value = "";
    return;
  }
  let contents;
  try {
    contents = await file.text();
  } catch (error) {
    jsonValidation.textContent = `Could not read ${file.name}: ${error.message}`;
    jsonValidation.className = "json-validation error";
    return;
  }
  target.value = contents;
  let formatted = false;
  try {
    target.value = formatJson(contents);
    formatted = true;
  } catch (error) {
    jsonValidation.textContent = `${file.name} loaded, but could not be formatted: ${error.message}`;
    jsonValidation.className = "json-validation error";
  }
  clearJsonHighlights(target);
  clearJsonComparison();
  updateJsonLineNumbers(target, document.querySelector(target === jsonA ? "#json-lines-a" : "#json-lines-b"));
  if (formatted) {
    jsonValidation.textContent = `${file.name} loaded and formatted for reading.`;
    jsonValidation.className = "json-validation success";
  }
}

jsonFileA.addEventListener("change", () => readJsonFile(jsonFileA, jsonA));
jsonFileB.addEventListener("change", () => readJsonFile(jsonFileB, jsonB));

function compareJsonDocuments(message = "") {
  try {
    const left = parseJson(jsonA.value);
    const right = parseJson(jsonB.value);
    jsonA.value = JSON.stringify(left, null, 2);
    jsonB.value = JSON.stringify(right, null, 2);
    updateJsonLineNumbers(jsonA, document.querySelector("#json-lines-a"));
    updateJsonLineNumbers(jsonB, document.querySelector("#json-lines-b"));
    clearJsonHighlights(jsonA);
    clearJsonHighlights(jsonB);
    const differences = compareJson(left, right);
    currentJsonDifferences = differences;
    jsonValidation.textContent = (differences.length
      ? `${differences.length} difference${differences.length === 1 ? "" : "s"} found.`
      : "Both JSON documents are valid and identical.") + (message ? ` ${message}` : "");
    jsonValidation.className = differences.length ? "json-validation warning" : "json-validation success";
    jsonDiff.replaceChildren();
    const linePairs = [];
    if (differences.length) {
      const linesA = mapJsonLines(jsonA.value);
      const linesB = mapJsonLines(jsonB.value);
      const leftLines = [];
      const rightLines = [];
      for (const difference of differences) {
        let lineA = null;
        let lineB = null;
        if (difference.type !== "added") {
          lineA = linesA.get(difference.path) || null;
          if (lineA) leftLines.push(lineA);
        }
        if (difference.type !== "removed") {
          lineB = linesB.get(difference.path) || null;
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

import {
  detectFontFormat,
  COMPLETE_FONT_CATALOG,
  FONT_CATEGORIES,
  FONT_LANGUAGES,
  getFontWeight,
  findFontMatch,
  findGoogleFont,
  nearestGoogleFontWeight,
  matchesUnicodeRange,
  normalizeFontFamilyName,
  MAX_FONT_FILE_BYTES,
  MAX_FONT_STORAGE_BYTES,
  requiresComplexShaping
} from "./font-manager-core.mjs";

const DATABASE_NAME = "kai-studio-fonts";
const DATABASE_VERSION = 2;
const FONT_STORE = "fonts";
const GOOGLE_CSS = "https://fonts.googleapis.com/css2";
const FONTKIT_URL = "/pdf-runtime/fontkit.umd.min.js";
const GOOGLE_FONT_COUNT = COMPLETE_FONT_CATALOG.filter((font) => font.source === "google").length;
const STANDARD_FONTS = new Map([
  ["Arial", "Helvetica"],
  ["Times New Roman", "TimesRoman"],
  ["Courier New", "Courier"]
]);
const ROOTS = [...document.querySelectorAll("[data-font-manager]")];
const databasePromise = openDatabase();
const fontkitPromise = { current: undefined };
const googleRequests = new Map();
const fontFaceLoads = new Map();
const localFontFiles = new Map();

for (const root of ROOTS) renderFontManager(root);
// Refreshing the catalogue populates every manager, including the PDF inspector.
void refreshFontOptions().catch(error => {
  for (const root of ROOTS) setNotice(root, error.message, "warning");
});

window.KaiFontManager = Object.freeze({
  getSettings,
  loadFontForText,
  loadSourceFonts,
  preparePdfFont,
  preparePdfFontFromBytes,
  resolvePdfFont,
  inspectFontBytes,
  setSourceFont,
  restoreSelection,
  getFontWeight,
  resolveFontFamily: (family) => findFontMatch(family, [
    ...COMPLETE_FONT_CATALOG,
    ...(window.__kaiUploadedFonts ?? []),
    ...(window.__kaiLocalFonts ?? [])
  ])?.family,
  fontCatalog: COMPLETE_FONT_CATALOG,
  googleFontCatalogCount: COMPLETE_FONT_CATALOG.filter((font) => font.source === "google").length
});
window.dispatchEvent(new Event("kai:font-manager-ready"));

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("This browser does not support local font storage."));
      return;
    }
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(FONT_STORE)) {
        request.result.createObjectStore(FONT_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open local font storage."));
  });
}

function storeRequest(mode, operation) {
  return databasePromise.then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(FONT_STORE, mode);
    const request = operation(transaction.objectStore(FONT_STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not access locally stored fonts."));
    transaction.onabort = () => reject(transaction.error ?? new Error("Font storage transaction was aborted."));
  }));
}

function listStoredFonts() {
  return storeRequest("readonly", (store) => store.getAll());
}

function renderFontManager(root) {
  root.classList.add("kai-font-manager");
  root.innerHTML = `
    <details class="kai-font-manager-details"${root.dataset.fontTarget === "pdf-preview-edit-pages" ? " open" : ""}>
      <summary>Font manager · ${GOOGLE_FONT_COUNT.toLocaleString()} Google Fonts <span data-font-summary></span><span data-font-source-summary></span></summary>
      <div class="kai-font-manager-body">
        <p data-font-source class="kai-font-source" hidden></p>
        <div class="kai-font-manager-grid">
          <label>Search fonts
            <input type="search" data-font-search placeholder="Search Google, system or uploaded fonts" autocomplete="off">
          </label>
          <label>Category
            <select data-font-category><option value="">All categories</option></select>
          </label>
          <label>Language
            <select data-font-language><option value="">All languages</option></select>
          </label>
          <label>Font family
            <select data-font-family><option value="system:Arial">Arial</option></select>
          </label>
          <label>Recent fonts
            <select data-font-recent><option value="">Choose a recent font</option></select>
          </label>
          <label>Weight
            <select data-font-weight>${[100,200,300,400,500,600,700,800,900]
              .map((weight) => `<option value="${weight}"${weight === 400 ? " selected" : ""}>${weight}</option>`).join("")}</select>
          </label>
          <label>Size (pt)
            <input data-font-size type="number" min="6" max="200" value="12" step="1">
          </label>
          <label>Text color
            <input data-font-color type="color" value="#000000">
          </label>
          <label>Highlight
            <input data-font-highlight type="color" value="#fff29a">
          </label>
          <label>Letter spacing (px)
            <input data-font-letter-spacing type="number" min="-5" max="20" value="0" step="0.1">
          </label>
          <label>Line spacing
            <input data-font-line-spacing type="number" min="0.8" max="3" value="1.4" step="0.05">
          </label>
        </div>
        <div class="kai-font-style-row" role="group" aria-label="Text style">
          <label><input data-font-bold type="checkbox"> Bold</label>
          <label><input data-font-italic type="checkbox"> Italic</label>
          <label><input data-font-underline type="checkbox"> Underline</label>
          <label><input data-font-strike type="checkbox"> Strikethrough</label>
          <label><input data-font-superscript type="checkbox"> Superscript</label>
          <label><input data-font-subscript type="checkbox"> Subscript</label>
          <button type="button" class="signature-button" data-font-favorite aria-pressed="false">☆ Favorite</button>
        </div>
        <label class="kai-font-sample-label">Preview text
          <input data-font-sample value="The quick brown fox jumps over the lazy dog">
        </label>
        <div data-font-preview class="kai-font-preview" aria-live="polite"></div>
        <div class="kai-font-upload-row">
          <label class="kai-font-upload">Add a licensed font
            <input data-font-upload type="file" accept=".ttf,.otf,.woff,.woff2">
          </label>
          <button type="button" class="signature-button" data-font-local hidden>Access installed fonts</button>
          <button type="button" class="signature-button" data-font-cache>Cache selected font offline</button>
          <button type="button" class="signature-delete" data-font-remove disabled>Remove uploaded font</button>
        </div>
        <p data-font-notice class="kai-font-notice" role="status" aria-live="polite">
          Google Fonts load on demand. You may upload authorized Fontsource, Font Library, SIL, Open Foundry or trusted repository font files. Commercial fonts require a valid license.
        </p>
        <p class="kai-font-license-note">Some document formats reference fonts by name rather than embedding them. PDF embedding depends on the selected face and script support; browser preview may differ on other devices.</p>
      </div>
    </details>`;

  if (root.dataset.fontTarget === "pdf-preview-edit-pages") {
    const quick = document.createElement("div");
    quick.className = "kai-font-manager-grid pdf-font-quick";
    for (const field of ["family", "search", "bold", "italic", "underline", "strike"]) {
      const control = root.querySelector(`[data-font-${field}]`);
      const label = control.closest("label");
      if (control.type === "checkbox") {
        const title = label.textContent.trim();
        control.setAttribute("aria-label", title);
        label.title = title;
        label.replaceChildren(control, title[0]);
      }
      quick.append(label);
    }
    root.prepend(quick);
    const bold = quick.querySelector("[data-font-bold]");
    const weight = root.querySelector("[data-font-weight]");
    bold.addEventListener("input", () => {
      weight.value = bold.checked ? "700" : "400";
    });
    weight.addEventListener("input", () => { bold.checked = Number(weight.value) >= 700; });
  }
  const category = root.querySelector("[data-font-category]");
  const language = root.querySelector("[data-font-language]");
  for (const value of FONT_CATEGORIES) category.add(new Option(value, value));
  for (const value of FONT_LANGUAGES) language.add(new Option(value, value));

  const controls = [...root.querySelectorAll("input, select, button")];
  const localFontButton = root.querySelector("[data-font-local]");
  localFontButton.hidden = typeof window.queryLocalFonts !== "function";
  const superscript = root.querySelector("[data-font-superscript]");
  const subscript = root.querySelector("[data-font-subscript]");
  const clearSubscript = () => {
    if (superscript.checked) subscript.checked = false;
  };
  const clearSuperscript = () => {
    if (subscript.checked) superscript.checked = false;
  };
  superscript.addEventListener("input", clearSubscript);
  superscript.addEventListener("change", clearSubscript);
  subscript.addEventListener("input", clearSuperscript);
  subscript.addEventListener("change", clearSuperscript);
  for (const control of controls) {
    control.addEventListener("pointerdown", () => rememberSelection(root));
    control.addEventListener("focus", () => rememberSelection(root));
    control.addEventListener("input", () => recordFontChange(root, control));
    control.addEventListener("change", () => recordFontChange(root, control));
  }
  root.addEventListener("input", (event) => recordFontChange(root, event.target));
  root.addEventListener("change", (event) => recordFontChange(root, event.target));
  root.querySelector("[data-font-search]").addEventListener("input", refreshFontOptions);
  category.addEventListener("change", () => void refreshFontOptions());
  language.addEventListener("change", () => void refreshFontOptions());
  root.querySelector("[data-font-family]").addEventListener("change", () => {
    const familySelect = root.querySelector("[data-font-family]");
    root.__kaiLastFontValue = familySelect.value;
    root.__kaiFontCleared = false;
    const entry = getCatalogEntry(familySelect.value);
    if (["upload", "local"].includes(entry?.source)) {
      root.querySelector("[data-font-italic]").checked = entry.style === "italic" || entry.italic === true;
    }
    updateWeightOptions(root, entry);
    if (["upload", "local"].includes(entry?.source)) {
      root.querySelector("[data-font-weight]").value = String(entry.weight);
    }
    updateFontSummary(root);
    void announceSettings(root);
  });
  root.querySelector("[data-font-recent]").addEventListener("change", (event) => {
    if (!event.currentTarget.value) return;
    const family = root.querySelector("[data-font-family]");
    family.value = event.currentTarget.value;
    recordFontChange(root, family);
    updateWeightOptions(root, getCatalogEntry(family.value));
    updateFontSummary(root);
    void announceSettings(root);
  });
  root.querySelector("[data-font-favorite]").addEventListener("click", () => toggleFavorite(root));
  root.querySelector("[data-font-cache]").addEventListener("click", () => cacheSelectedFont(root));
  root.querySelector("[data-font-remove]").addEventListener("click", () => removeSelectedFont(root));
  root.querySelector("[data-font-upload]").addEventListener("change", (event) => addUploadedFont(root, event.currentTarget));
  localFontButton.addEventListener("click", () => void addLocalFonts(root));
  root.querySelector("[data-font-sample]").addEventListener("input", () => void announceSettings(root));
  root.querySelector("[data-font-italic]").addEventListener("change", () => {
    const family = root.querySelector("[data-font-family]");
    updateWeightOptions(root, getCatalogEntry(family.value));
  });
  for (const control of root.querySelectorAll("[data-font-weight], [data-font-size], [data-font-color], [data-font-highlight], [data-font-letter-spacing], [data-font-line-spacing], [data-font-bold], [data-font-italic], [data-font-underline], [data-font-strike], [data-font-superscript], [data-font-subscript]")) {
    control.addEventListener("input", () => void announceSettings(root));
    control.addEventListener("change", () => void announceSettings(root));
  }
}

function getCatalogEntry(value) {
  const [source, ...parts] = value.split(":");
  const family = parts.join(":");
  return [...COMPLETE_FONT_CATALOG, ...(window.__kaiUploadedFonts ?? []), ...(window.__kaiLocalFonts ?? [])]
    .find((entry) => entry.source === source && (entry.id ? entry.id === family : entry.family === family));
}

async function refreshFontOptions() {
  let uploaded;
  try {
    uploaded = (await listStoredFonts()).filter((font) => font.source === "upload");
  } catch (error) {
    for (const root of ROOTS) setNotice(root, `Local font storage is unavailable. ${error.message}`, "warning");
    return;
  }
  window.__kaiUploadedFonts = uploaded.map((font) => ({
    family: font.family,
    fullName: font.fullName,
    postScriptName: font.postScriptName,
    aliases: font.aliases ?? [],
    identityVerified: font.identityVerified !== false,
    licenseNote: font.licenseNote,
    category: font.category ?? "Sans Serif",
    languages: font.languages ?? ["English"],
    source: "upload",
    weight: font.weight,
    italic: font.italic,
    style: font.style,
    id: font.id
  }));
  for (const root of ROOTS) {
    const select = root.querySelector("[data-font-family]");
    if (!select) continue;
    const priorValue = select.value || root.__kaiLastFontValue || root.dataset.fontFamily
      || (root.__kaiFontCleared ? "" : "system:Arial");
    const search = root.querySelector("[data-font-search]").value.trim().toLowerCase();
    const selectedCategory = root.querySelector("[data-font-category]").value;
    const selectedLanguage = root.querySelector("[data-font-language]").value;
    let favorites = [];
    try {
      favorites = readStoredList("kai-font-favorites");
    } catch (error) {
      setNotice(root, error.message, "warning");
    }
    const pdfSource = root.__kaiPdfSourceFont;
    window.__kaiLocalFonts ??= [];
    const families = [...COMPLETE_FONT_CATALOG, ...window.__kaiUploadedFonts, ...window.__kaiLocalFonts]
      .filter((font) => (!selectedCategory || font.category === selectedCategory)
        && (!selectedLanguage || font.languages.includes(selectedLanguage))
        && (!search || [
          font.family, font.fullName, font.postScriptName, font.source,
          font.weight, font.italic ? "italic" : "regular", ...(font.aliases ?? [])
        ].some((value) => String(value ?? "").toLowerCase().includes(search))))
      .sort((a, b) => a.family.localeCompare(b.family));
    const options = families.map((font) => {
      const variant = ["upload", "local"].includes(font.source) ? ` · ${font.weight}${font.italic ? " italic" : ""}` : "";
      const option = new Option(`${font.family}${variant}${favorites.includes(fontKey(font)) ? " ★" : ""}`, fontKey(font));
      option.style.fontFamily = JSON.stringify(font.family);
      return option;
    });
    if (pdfSource && (!search || [
      pdfSource.family, pdfSource.fullName, pdfSource.postScriptName, "embedded PDF",
      ...(pdfSource.aliases ?? [])
    ].some((value) => String(value ?? "").toLowerCase().includes(search)))) {
      const option = new Option(`Original PDF · ${pdfSource.fullName || pdfSource.family}`, pdfSource.key);
      option.dataset.pdfSource = "true";
      option.style.fontFamily = JSON.stringify(pdfSource.cssFamily);
      options.unshift(option);
    }
    if (priorValue && !options.some((option) => option.value === priorValue)) {
      if (priorValue === pdfSource?.key) {
        const option = new Option(`Original PDF · ${pdfSource.fullName || pdfSource.family}`, pdfSource.key);
        option.dataset.pdfSource = "true";
        option.style.fontFamily = JSON.stringify(pdfSource.cssFamily);
        options.unshift(option);
      } else {
        const entry = getCatalogEntry(priorValue);
        if (entry) {
          const option = new Option(entry.family, priorValue);
          option.style.fontFamily = JSON.stringify(entry.family);
          options.push(option);
        }
      }
    }
    select.replaceChildren(...options);
    if ([...select.options].some((option) => option.value === priorValue)) select.value = priorValue;
    else select.selectedIndex = -1;
    if (select.value) root.__kaiLastFontValue = select.value;
    updateWeightOptions(root, getCatalogEntry(select.value));
    const recent = root.querySelector("[data-font-recent]");
    const recentOptions = readStoredList("kai-font-recent")
      .filter((value) => [...COMPLETE_FONT_CATALOG, ...window.__kaiUploadedFonts, ...window.__kaiLocalFonts]
        .some((font) => fontKey(font) === value));
    recent.replaceChildren(new Option("Choose a recent font", ""), ...recentOptions.map((value) => {
      const entry = getCatalogEntry(value);
      return new Option(entry?.family ?? value, value);
    }));
    updateFontSummary(root);
    const googleCount = window.KaiFontManager?.googleFontCatalogCount ?? 1961;
    setNotice(root, `${googleCount.toLocaleString()} Google Font families available. Fonts load on demand; document text is never sent to Google.`, "success");
  }
}

function fontKey(font) {
  return `${font.source}:${font.id ? font.id : font.family}`;
}

function updateWeightOptions(root, entry) {
  const select = root.querySelector("[data-font-weight]");
  const italic = root.querySelector("[data-font-italic]").checked;
  const pdfSourceWeight = root.querySelector("[data-font-family]").value === root.__kaiPdfSourceFont?.key
    ? root.__kaiPdfSourceFont.weight : undefined;
  const supported = pdfSourceWeight !== undefined
    ? [...new Set([100, 200, 300, 400, 500, 600, 700, 800, 900, pdfSourceWeight])].sort((a, b) => a - b)
    : italic && entry?.italicWeights?.length
    ? entry.italicWeights
    : entry?.weights?.length ? entry.weights : [100, 200, 300, 400, 500, 600, 700, 800, 900];
  const priorWeight = Number(select.value) || 400;
  select.replaceChildren(...supported.map((weight) => new Option(String(weight), String(weight))));
  select.value = String(nearestGoogleFontWeight(entry, priorWeight, italic));
}

function recordFontChange(root, target) {
  const field = {
    "data-font-family": "family",
    "data-font-weight": "weight",
    "data-font-size": "size",
    "data-font-color": "color",
    "data-font-highlight": "highlight",
    "data-font-letter-spacing": "letterSpacing",
    "data-font-line-spacing": "lineSpacing",
    "data-font-bold": "bold",
    "data-font-italic": "italic",
    "data-font-underline": "underline",
    "data-font-strike": "strike",
    "data-font-superscript": "superscript",
    "data-font-subscript": "subscript"
  };
  const key = Object.keys(field).find((attribute) => target.hasAttribute(attribute));
  if (!key) return;
  root.__kaiFontModified ??= new Set();
  root.__kaiFontModified.add(field[key]);
  root.dataset.fontChanged = "true";
}

function getSettings(root) {
  if (!root) throw new Error("This font control is not connected to a document.");
  const selected = root.querySelector("[data-font-family]").value;
  if (!selected) throw new Error("Select an available font before applying formatting.");
  const entry = selected === root.__kaiPdfSourceFont?.key
    ? root.__kaiPdfSourceFont
    : getCatalogEntry(selected);
  if (!entry) throw new Error(`The selected font "${selected}" is no longer available.`);
  const size = Number(root.querySelector("[data-font-size]").value);
  const weight = Number(root.querySelector("[data-font-weight]").value);
  const letterSpacing = Number(root.querySelector("[data-font-letter-spacing]").value);
  const lineSpacing = Number(root.querySelector("[data-font-line-spacing]").value);
  return {
    key: selected,
    family: entry.family,
    source: entry.source,
    fontId: entry.id,
    fontEntry: entry,
    standardFont: STANDARD_FONTS.get(entry.family),
    customized: Boolean(root.__kaiFontModified?.size),
    modified: [...(root.__kaiFontModified ?? [])],
    size: Number.isFinite(size) ? Math.min(200, Math.max(6, size)) : 12,
    bold: root.querySelector("[data-font-bold]").checked,
    italic: root.querySelector("[data-font-italic]").checked,
    underline: root.querySelector("[data-font-underline]").checked,
    strike: root.querySelector("[data-font-strike]").checked,
    superscript: root.querySelector("[data-font-superscript]").checked,
    subscript: root.querySelector("[data-font-subscript]").checked,
    weight: root.querySelector("[data-font-bold]").checked ? Math.max(weight, 700) : Number.isFinite(weight) ? weight : 400,
    color: root.querySelector("[data-font-color]").value,
    highlight: root.querySelector("[data-font-highlight]").value,
    letterSpacing: Number.isFinite(letterSpacing) ? letterSpacing : 0,
    lineSpacing: Number.isFinite(lineSpacing) ? Math.min(3, Math.max(0.8, lineSpacing)) : 1.25,
    sample: root.querySelector("[data-font-sample]").value
  };
}

function updateFontSummary(root) {
  const settings = getSettings(root);
  if (root.dataset.fontTarget === "pdf-preview-edit-pages" && settings.source === "system"
      && STANDARD_FONTS.has(settings.family) && settings.family !== settings.standardFont) {
    setNotice(root, `PDF export uses the metric-compatible built-in ${settings.standardFont} face for ${settings.family}. Upload the exact licensed font to avoid this substitution.`, "warning");
  }
  const sourceFont = root.dataset.sourceFontName;
  const preview = root.querySelector("[data-font-preview]");
  const scriptScale = settings.superscript || settings.subscript ? 0.65 : 1;
  root.querySelector("[data-font-summary]").textContent = ` · ${settings.family}, ${settings.size} pt`;
  root.querySelector("[data-font-source-summary]").textContent = sourceFont
    ? ` · PDF text: ${sourceFont}`
    : "";
  const sourceLabel = root.querySelector("[data-font-source]");
  sourceLabel.hidden = !sourceFont;
  sourceLabel.textContent = sourceFont ? `Selected PDF text font: ${sourceFont}` : "";
  preview.textContent = settings.sample;
  preview.style.fontFamily = JSON.stringify(settings.family);
  preview.style.fontSize = `${settings.size * scriptScale * 4 / 3}px`;
  preview.style.fontWeight = String(settings.weight);
  preview.style.fontStyle = settings.italic ? "italic" : "normal";
  preview.style.textDecoration =
    [settings.underline && "underline", settings.strike && "line-through"].filter(Boolean).join(" ") || "none";
  preview.style.color = settings.color;
  preview.style.backgroundColor = settings.modified.includes("highlight") ? settings.highlight : "transparent";
  preview.style.letterSpacing = `${settings.letterSpacing}px`;
  preview.style.lineHeight = String(settings.lineSpacing);
  preview.style.transform = settings.superscript ? "translateY(-0.2em)"
    : settings.subscript ? "translateY(0.12em)" : "";
  let favorite = false;
  try {
    favorite = readStoredList("kai-font-favorites").includes(settings.key);
  } catch (error) {
    setNotice(root, error.message, "warning");
  }
  const button = root.querySelector("[data-font-favorite]");
  button.textContent = favorite ? "★ Favorited" : "☆ Favorite";
  button.setAttribute("aria-pressed", String(favorite));
  root.querySelector("[data-font-remove]").disabled = settings.source !== "upload";
  clearTimeout(root.__kaiFontLoadTimer);
  root.__kaiFontLoadTimer = setTimeout(() => {
    void loadFontForText(settings, settings.sample).catch((error) => setNotice(root, error.message, "warning"));
  }, 180);
}

function setSourceFont(root, fontName, family, weight, italic, source = {}) {
  if (!root) return;
  const cleanName = typeof fontName === "string" ? fontName.trim() : "";
  const familySelect = root.querySelector("[data-font-family]");
  const previousOption = familySelect.querySelector("[data-pdf-source]");
  const applied = source.replacement;
  for (const name of ["underline", "strike", "superscript", "subscript"]) {
    root.querySelector(`[data-font-${name}]`).checked = Boolean(applied?.[name]);
  }
  root.querySelector("[data-font-letter-spacing]").value = applied?.letterSpacing ?? 0;
  if (!cleanName && !family && !source.resourceId) {
    previousOption?.remove();
    root.__kaiPdfSourceFont = undefined;
    if (![...familySelect.options].some(option => option.value === "system:Arial")) {
      familySelect.add(new Option("Arial", "system:Arial"));
    }
    familySelect.value = "system:Arial";
    root.querySelector("[data-font-bold]").checked = false;
    root.querySelector("[data-font-italic]").checked = false;
    updateWeightOptions(root, getCatalogEntry(familySelect.value));
    root.querySelector("[data-font-weight]").value = "400";
    root.__kaiLastFontValue = familySelect.value;
    root.__kaiFontCleared = true;
    root.__kaiFontModified = new Set();
    delete root.dataset.fontChanged;
    delete root.dataset.sourceFontName;
    updateFontSummary(root);
    return;
  }
  previousOption?.remove();
  const familyName = String(source.familyName || family || cleanName || "Unknown PDF font");
  const resourceId = String(source.resourceId || cleanName || familyName);
  const key = `pdf:${encodeURIComponent(resourceId)}`;
  const cssFamily = String(source.cssFamily || familyName);
  root.__kaiPdfSourceFont = {
    key,
    family: familyName,
    source: "pdf",
    fullName: source.fullName || familyName,
    postScriptName: source.postScriptName || cleanName,
    aliases: source.aliases ?? [],
    cssFamily,
    weight: Number.isFinite(Number(weight)) ? Number(weight) : 400,
    italic: italic === true || italic === "italic"
  };
  let sourceOption = [...familySelect.options].find((option) => option.value === key);
  if (!sourceOption) {
    sourceOption = new Option(`Original PDF · ${root.__kaiPdfSourceFont.fullName}`, key);
    sourceOption.dataset.pdfSource = "true";
    sourceOption.style.fontFamily = JSON.stringify(cssFamily);
    familySelect.add(sourceOption, 0);
  }
  const override = applied?.fontSettings;
  if (override && ![...familySelect.options].some(option => option.value === override.key)) {
    familySelect.add(new Option(override.family, override.key));
  }
  familySelect.value = override?.key ?? key;
  root.__kaiLastFontValue = familySelect.value;
  root.__kaiFontCleared = false;
  root.__kaiFontModified = new Set();
  delete root.dataset.fontChanged;
  const numericWeight = Number(applied?.fontWeight ?? weight);
  const isBold = Number.isFinite(numericWeight)
    ? numericWeight >= 700
    : weight === "bold";
  const isItalic = applied ? applied.fontStyle === "italic" : italic === true || italic === "italic";
  root.querySelector("[data-font-bold]").checked = isBold;
  root.querySelector("[data-font-italic]").checked = isItalic;
  const weightSelect = root.querySelector("[data-font-weight]");
  const resolvedWeight = Number.isFinite(numericWeight) ? Math.min(900, Math.max(100, numericWeight)) : isBold ? 700 : 400;
  if (![...weightSelect.options].some((option) => Number(option.value) === resolvedWeight)) {
    weightSelect.add(new Option(String(resolvedWeight), String(resolvedWeight)));
  }
  weightSelect.value = String(resolvedWeight);
  updateWeightOptions(root, getCatalogEntry(familySelect.value));
  weightSelect.value = String(resolvedWeight);
  root.dataset.sourceFontName = [
    root.__kaiPdfSourceFont.fullName,
    root.__kaiPdfSourceFont.postScriptName && root.__kaiPdfSourceFont.postScriptName !== familyName
      ? root.__kaiPdfSourceFont.postScriptName : ""
  ].filter(Boolean).join(" · ");
  updateFontSummary(root);
}

function announceSettings(root) {
  const settings = getSettings(root);
  updateFontSummary(root);
  root.dispatchEvent(new CustomEvent("kai:font-settings-change", { bubbles: true, detail: settings }));
  try {
    addStoredListValue("kai-font-recent", settings.key, 8);
  } catch (error) {
    setNotice(root, error.message, "warning");
  }
  return loadFontForText(settings, settings.sample);
}

function rememberSelection(root) {
  const editor = document.getElementById(root.dataset.fontTarget);
  const selection = document.getSelection();
  if (!editor || !selection?.rangeCount || !editor.contains(selection.anchorNode)) return;
  root.__kaiFontSelection = selection.getRangeAt(0).cloneRange();
}

function restoreSelection(root) {
  const editor = document.getElementById(root.dataset.fontTarget);
  const range = root.__kaiFontSelection;
  if (!editor || !range || !editor.contains(range.commonAncestorContainer)) return false;
  const selection = document.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  editor.focus();
  return true;
}

function readStoredList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
  } catch (error) {
    throw new Error(`Could not read local font preferences. ${error.message}`);
  }
}

function addStoredListValue(key, value, limit) {
  const next = [value, ...readStoredList(key).filter((entry) => entry !== value)].slice(0, limit);
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch (error) {
    throw new Error(`Could not save local font preferences. ${error.message}`);
  }
}

function toggleFavorite(root) {
  const settings = getSettings(root);
  try {
    const favorites = readStoredList("kai-font-favorites");
    const next = favorites.includes(settings.key)
      ? favorites.filter((value) => value !== settings.key)
      : [...favorites, settings.key];
    localStorage.setItem("kai-font-favorites", JSON.stringify(next));
  } catch (error) {
    setNotice(root, `Could not save this favorite. ${error.message}`, "warning");
    return;
  }
  void refreshFontOptions();
}

async function addUploadedFont(root, input) {
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  if (file.size > MAX_FONT_FILE_BYTES) {
    setNotice(root, "Font files must be 5 MB or smaller.", "warning");
    return;
  }
  try {
    const bytes = await file.arrayBuffer();
    const format = detectFontFormat(bytes);
    if (!format) throw new Error("The file is not a supported TTF, OTF, WOFF or WOFF2 font.");
    let metadata;
    try {
      const fontkit = await loadFontkit();
      metadata = readFontMetadata(fontkit.create(new Uint8Array(bytes)));
    } catch (error) {
      if (!["woff", "woff2"].includes(format)) throw error;
      const familyName = file.name.replace(/\.(?:woff2?)$/i, "").trim();
      metadata = {
        familyName,
        fullName: familyName,
        postScriptName: "",
        subfamilyName: "",
        weight: 400,
        italic: false,
        aliases: [familyName],
        identityVerified: false
      };
    }
    const family = String(metadata.familyName || file.name.replace(/\.(ttf|otf|woff2?)$/i, "")).trim();
    if (!family || family.length > 100) throw new Error("The font family name is invalid.");
    const existing = await listStoredFonts();
    const totalBytes = existing.reduce((sum, font) => sum + font.bytes.byteLength, 0);
    if (totalBytes + bytes.byteLength > MAX_FONT_STORAGE_BYTES) {
      throw new Error("Local font storage is full (20 MB maximum). Remove an uploaded font first.");
    }
    const weight = metadata.weight;
    const italic = metadata.italic;
    const id = `upload:${normalizeFontFamilyName(metadata.postScriptName || family)}:${weight}:${italic ? "italic" : "normal"}`;
    await storeRequest("readwrite", (store) => store.put({
      id, ...metadata, family, source: "upload", format, weight, italic, category: "Sans Serif",
      languages: ["English"], bytes,
      pdfEmbeddingCompatible: format === "ttf" || format === "otf",
      licenseNote: "User-supplied; license and embedding permissions must be verified"
    }));
    await refreshFontOptions();
    const select = root.querySelector("[data-font-family]");
    select.value = `upload:${id}`;
    root.__kaiLastFontValue = select.value;
    root.__kaiFontCleared = false;
    root.querySelector("[data-font-weight]").value = String(weight);
    root.querySelector("[data-font-italic]").checked = italic;
    root.__kaiFontModified ??= new Set();
    root.__kaiFontModified.add("family");
    root.dataset.fontChanged = "true";
    updateFontSummary(root);
    const compatibility = format === "ttf" || format === "otf"
      ? "PDF embedding compatibility detected."
      : `${format.toUpperCase()} is registered for browser preview only; PDF embedding requires a licensed TTF or OTF file.`;
    setNotice(root, `${family} was saved in this browser. ${compatibility} Verify its license before embedding.`, "success");
    await announceSettings(root);
  } catch (error) {
    setNotice(root, `Could not add this font. ${error.message}`, "warning");
  }
}

async function addLocalFonts(root) {
  if (typeof window.queryLocalFonts !== "function") {
    setNotice(root, "This browser does not support authorized local-font access. Upload a licensed font file instead.", "warning");
    return;
  }
  try {
    const discovered = await window.queryLocalFonts();
    const localFonts = [];
    for (const local of discovered) {
      if (!local.postscriptName || !local.family) continue;
      const style = String(local.style ?? "");
      const weight = getFontWeight(style);
      const italic = /italic|oblique/iu.test(style);
      const id = `local:${local.postscriptName}:${weight}:${italic ? "italic" : "normal"}`;
      const entry = {
        id,
        family: String(local.family),
        fullName: String(local.fullName || local.family),
        postScriptName: String(local.postscriptName),
        aliases: [...new Set([local.family, local.fullName, local.postscriptName].filter(Boolean))],
        category: "Sans Serif",
        languages: ["English"],
        source: "local",
        weight,
        italic,
        style,
        format: "local"
      };
      localFontFiles.set(id, local);
      localFonts.push(entry);
    }
    window.__kaiLocalFonts = localFonts;
    await refreshFontOptions();
    setNotice(root, `Found ${localFonts.length} local font face${localFonts.length === 1 ? "" : "s"}. Font files load only after selection; access depends on browser permission and support.`, "success");
  } catch (error) {
    setNotice(root, `Could not access local fonts. ${error.message}`, "warning");
  }
}

async function removeSelectedFont(root) {
  const settings = getSettings(root);
  if (settings.source !== "upload") return;
  const confirmed = window.confirm(`Remove "${settings.family}" from this browser?`);
  if (!confirmed) return;
  try {
    await storeRequest("readwrite", (store) => store.delete(settings.fontId));
    await refreshFontOptions();
    root.querySelector("[data-font-family]").value = "system:Arial";
    root.__kaiLastFontValue = "system:Arial";
    root.__kaiFontCleared = false;
    updateFontSummary(root);
    setNotice(root, `${settings.family} was removed from local font storage.`, "success");
  } catch (error) {
    setNotice(root, `Could not remove this font. ${error.message}`, "warning");
  }
}

async function cacheSelectedFont(root) {
  const settings = getSettings(root);
  try {
    await loadFontForText(settings, settings.sample);
    if (settings.source === "system") {
      throw new Error("System fonts are managed by your operating system and cannot be cached here.");
    }
    setNotice(root, `${settings.family} is cached locally for the displayed sample text and weight.`, "success");
  } catch (error) {
    setNotice(root, `Could not cache this font. ${error.message}`, "warning");
  }
}

async function loadFontForText(settings, text) {
  if (!text.trim()) return;
  if (settings.source === "pdf") return;
  if (settings.source === "system") return;
  if (settings.source === "local") {
    const local = localFontFiles.get(settings.fontId);
    if (!local) throw new Error("Local font access has expired. Use Access installed fonts again or upload an authorized font file.");
    const font = await loadLocalFontFile(local, settings.fontEntry);
    await installFontFace(font, font.unicodeRange);
    return;
  }
  if (settings.source === "upload") {
    const font = await storeRequest("readonly", (store) => store.get(settings.fontId));
    if (!font) throw new Error("This uploaded font is no longer available.");
    if (font.weight !== settings.weight || font.italic !== settings.italic) {
      throw new Error(`The uploaded face is ${font.weight}${font.italic ? " italic" : ""}; upload the requested weight/style to use it.`);
    }
    await installFontFace(font, font.unicodeRange);
    return;
  }
  const cached = await listStoredFonts();
  const matching = cached.filter((font) => font.source === "google" && font.family === settings.family
    && font.weight === settings.weight && font.italic === settings.italic);
  if (matching.length && [...text].every((character) => !/\S/u.test(character)
      || matching.some((font) => matchesUnicodeRange(font.unicodeRange, character)))) {
    await Promise.all(matching.map((font) => installFontFace(font, font.unicodeRange)));
    return;
  }
  const cacheKey = `${settings.family}:${settings.weight}:${settings.italic}:${text}`;
  if (googleRequests.has(cacheKey)) return googleRequests.get(cacheKey);
  const request = fetchGoogleFontFaces(settings, text).finally(() => googleRequests.delete(cacheKey));
  googleRequests.set(cacheKey, request);
  return request;
}

async function loadSourceFonts(editor, embeddedFamilies = []) {
  if (!editor) return { loaded: [], unmatched: [], failed: [] };
  const excluded = new Set(embeddedFamilies.map(normalizeFontFamilyName));
  const sources = new Map();
  for (const element of editor.querySelectorAll("[data-kai-font-family], [style*='font-family']")) {
    const familyName = element.dataset.kaiFontFamily || element.style.fontFamily;
    const entry = findGoogleFont(familyName);
    if (!entry || excluded.has(normalizeFontFamilyName(entry.family))) continue;
    const text = element.textContent?.trim();
    if (!text) continue;
    const existing = sources.get(entry.family);
    const computed = getComputedStyle(element);
    const weight = Math.min(1000, Math.max(100, Number.parseInt(computed.fontWeight, 10) || 400));
    const italic = computed.fontStyle === "italic" || computed.fontStyle === "oblique";
    const variant = { weight, italic };
    const variants = existing?.variants ?? new Map();
    variants.set(`${weight}:${italic}`, variant);
    sources.set(entry.family, {
      entry,
      text: `${existing?.text ?? ""}\n${text}`.slice(0, 20000),
      variants
    });
  }
  const matched = [...sources.values()];
  const loaded = [];
  const failed = [];
  for (const source of matched.slice(0, 16)) {
    let familyLoaded = false;
    for (const variant of [...source.variants.values()].slice(0, 8)) {
      const italic = variant.italic && source.entry.italicWeights?.length > 0;
      const settings = {
        source: "google",
        family: source.entry.family,
        weight: nearestGoogleFontWeight(source.entry, variant.weight, italic),
        italic
      };
      try {
        await loadFontForText(settings, source.text);
        familyLoaded = true;
      } catch (error) {
        failed.push({ family: source.entry.family, message: error.message });
      }
    }
    if (familyLoaded) loaded.push(source.entry.family);
  }
  const notice = editor.closest("[data-font-manager]")?.querySelector("[data-font-notice]");
  if (notice && (loaded.length || failed.length || matched.length > 16)) {
    const summary = loaded.length
      ? `Automatically recognized and loaded ${loaded.length} Google Font${loaded.length === 1 ? "" : "s"}: ${loaded.join(", ")}.`
      : "No matching Google Fonts could be loaded; source family names were retained.";
    const skipped = matched.length > 16 ? ` ${matched.length - 16} additional font families were left as document fallbacks.` : "";
    const errors = failed.length ? ` ${failed.length} font download${failed.length === 1 ? " failed" : "s"}; check your connection.` : "";
    notice.textContent = `${summary}${skipped}${errors}`;
    notice.dataset.state = failed.length || matched.length > 16 ? "warning" : "success";
  }
  return {
    loaded,
    unmatched: [...new Set([...editor.querySelectorAll("[data-kai-font-family], [style*='font-family']")]
      .map((element) => element.dataset.kaiFontFamily || element.style.fontFamily)
      .filter((family) => family && !findGoogleFont(family)))],
    failed
  };
}

async function fetchGoogleFontFaces(settings, text) {
  const family = encodeURIComponent(settings.family).replace(/%20/g, "+");
  const axis = settings.italic ? "ital,wght" : "wght";
  const values = settings.italic
    ? `0,${settings.weight};1,${settings.weight}`
    : String(settings.weight);
  const cssUrl = `${GOOGLE_CSS}?family=${family}:${axis}@${values}&display=swap`;
  const response = await fetch(cssUrl, { mode: "cors", credentials: "omit" });
  if (!response.ok) throw new Error(`Google Fonts returned HTTP ${response.status}.`);
  const css = await response.text();
  const faces = css.split("}").map((block) => {
    const range = block.match(/unicode-range:\s*([^;]+)/i)?.[1]?.trim();
    const url = block.match(/url\(["']?(https:[^"')]+)["']?\)/i)?.[1];
    const italic = /font-style:\s*italic/i.test(block);
    return range && url && italic === settings.italic ? { range, url } : undefined;
  }).filter(Boolean);
  const required = [...new Set([...text].filter((character) => /\S/u.test(character)))];
  if (!faces.length) throw new Error("Google Fonts did not provide a usable font face.");
  const selected = faces.filter((face) => required.some((character) => matchesUnicodeRange(face.range, character)));
  if (!selected.length) throw new Error("No Google Fonts subset covers the preview text.");
  const loaded = await Promise.all(selected.map(async (face) => {
    const fontResponse = await fetch(face.url, { mode: "cors", credentials: "omit" });
    if (!fontResponse.ok) throw new Error(`Could not download a font subset (HTTP ${fontResponse.status}).`);
    const bytes = await fontResponse.arrayBuffer();
    if (!detectFontFormat(bytes)) throw new Error("Google Fonts returned an unsupported font file.");
    const id = `google:${settings.family}:${settings.weight}:${settings.italic ? "italic" : "normal"}:${face.range}`;
    const font = {
      id, family: settings.family, source: "google", format: detectFontFormat(bytes),
      weight: settings.weight, italic: settings.italic, unicodeRange: face.range, bytes,
      licenseNote: "Google Fonts family; verify its license before redistribution"
    };
    await storeRequest("readwrite", (store) => store.put(font));
    await installFontFace(font, face.range);
    return font;
  }));
  return loaded;
}

async function installFontFace(font, unicodeRange = "") {
  const key = `${font.id ?? font.family}:${font.weight}:${font.italic}:${unicodeRange}`;
  if (fontFaceLoads.has(key)) return fontFaceLoads.get(key);
  const face = new FontFace(font.family, font.bytes, {
    style: font.italic ? "italic" : "normal",
    weight: String(font.weight),
    ...(unicodeRange ? { unicodeRange } : {})
  });
  const loading = face.load().then((loadedFace) => {
    document.fonts.add(loadedFace);
    return loadedFace;
  }).catch((error) => {
    fontFaceLoads.delete(key);
    throw error;
  });
  fontFaceLoads.set(key, loading);
  return loading;
}

async function preparePdfFont(pdf, settings, text) {
  const { StandardFonts } = await loadPdfLib();
  if (!text.trim()) return pdf.embedFont(StandardFonts.Helvetica);
  if (requiresComplexShaping(text)) {
    throw new Error("PDF text export cannot shape right-to-left, Indic, or other complex scripts. Use Word export to preserve text shaping.");
  }
  if (settings.source === "pdf") {
    throw new Error("The original PDF font is selected. Its embedded resource is used for the selected PDF text; choose a registered font only to replace it.");
  }
  if (settings.source === "system" && settings.standardFont) {
    if (![400, 700].includes(settings.weight)) {
      throw new Error(`The exact ${settings.weight} weight of "${settings.family}" is unavailable for PDF embedding.`);
    }
    const family = settings.standardFont;
    const suffix = settings.bold || settings.weight >= 700
      ? family === "TimesRoman" ? "Bold" : "Bold"
      : "";
    const slant = settings.italic ? family === "TimesRoman" ? "Italic" : "Oblique" : "";
    const name = `${family}${suffix}${slant}`;
    if (settings.family !== family) {
      const root = ROOTS.find((entry) => entry.dataset.fontTarget === "pdf-preview-edit-pages");
      if (root) setNotice(root, `PDF export uses the metric-compatible built-in ${family} face for ${settings.family}. Upload the exact licensed font to avoid this substitution.`, "warning");
    }
    if (StandardFonts[name]) return pdf.embedFont(StandardFonts[name]);
  }
  if (settings.source === "google") await loadFontForText(settings, text);
  const cachedFonts = settings.source === "google" ? await listStoredFonts() : [];
  if (settings.source === "local") await loadFontForText(settings, text);
  const font = settings.source === "upload"
    ? await storeRequest("readonly", (store) => store.get(settings.fontId))
    : settings.source === "local"
      ? settings.fontEntry
      : cachedFonts.find((face) => face.source === "google" && face.family === settings.family
      && face.weight === settings.weight && face.italic === settings.italic
      && [...text].filter((character) => /\S/u.test(character))
        .every((character) => matchesUnicodeRange(face.unicodeRange, character)));
  if (!font) throw new Error("The selected font file is unavailable for PDF embedding.");
  if (font.pdfEmbeddingCompatible === false || !["ttf", "otf"].includes(font.format)) {
    throw new Error(`${font.family} can be used for browser preview, but PDF embedding requires an authorized TTF or OTF font file.`);
  }
  // Older cached records predate Fontkit bitfield decoding.
  const inspected = await inspectFontBytes(font.bytes);
  assertFontEmbeddingAllowed(inspected);
  if (font.source === "google" && new Set([...text].filter((character) => /\S/u.test(character))
    .map((character) => [...font.unicodeRange.split(",")].find((range) => matchesUnicodeRange(range, character)))).size > 1) {
    throw new Error("PDF export cannot combine multiple script subsets into one font. Use a licensed font file covering the text or export as Word.");
  }
  const fontkit = await loadFontkit();
  pdf.registerFontkit(fontkit);
  return pdf.embedFont(font.bytes, { subset: !inspected.embeddingPermissions?.noSubsetting });
}

async function resolvePdfFont(family, weight, italic, text) {
  const fonts = [...COMPLETE_FONT_CATALOG, ...(window.__kaiUploadedFonts ?? []), ...(window.__kaiLocalFonts ?? [])];
  const requestedWeight = Math.min(900, Math.max(100, Number(weight) || 400));
  const requestedItalic = Boolean(italic);
  const normalized = normalizeFontFamilyName(family);
  const matches = fonts.filter((font) => [
    font.family, font.fullName, font.postScriptName, ...(font.aliases ?? [])
  ].some((name) => normalizeFontFamilyName(name) === normalized));
  const entry = matches.find((font) => ["upload", "local"].includes(font.source)
      && font.weight === requestedWeight && font.italic === requestedItalic)
    ?? matches.find((font) => font.source === "system")
    ?? matches.find((font) => font.source === "google");
  if (!entry) throw new Error(`The exact font "${family}" is not registered. Upload or locate its licensed font file.`);
  if (entry.source === "system") {
    const base = STANDARD_FONTS.get(entry.family);
    if (!base) throw new Error(`The exact system font "${entry.family}" is not available for PDF embedding.`);
    if (![400, 700].includes(requestedWeight)) {
      throw new Error(`The exact ${requestedWeight} weight of "${entry.family}" is unavailable for PDF embedding.`);
    }
    const suffix = requestedWeight >= 700 ? "Bold" : "";
    const slant = requestedItalic ? (base === "TimesRoman" ? "Italic" : "Oblique") : "";
    return {
      family: entry.family,
      editorFamily: entry.family,
      weight: requestedWeight,
      italic: requestedItalic,
      standardFont: `${base}${suffix}${slant}`,
      ...(entry.family !== base ? {
        fallbackNotice: `PDF export uses the metric-compatible built-in ${base} face for ${entry.family}. Upload the exact licensed font to avoid this substitution.`
      } : {})
    };
  }

  let font;
  if (entry.source === "upload") {
    font = await storeRequest("readonly", (store) => store.get(entry.id));
  } else if (entry.source === "local") {
    const local = localFontFiles.get(entry.id);
    if (!local) throw new Error(`Local access to "${entry.family}" has expired. Use Access installed fonts again.`);
    font = await loadLocalFontFile(local, entry);
  } else if (entry.source === "google") {
    const weights = requestedItalic ? entry.italicWeights : entry.weights;
    if (!weights?.includes(requestedWeight)) {
      throw new Error(`Google Fonts does not provide the exact ${requestedWeight}${requestedItalic ? " italic" : ""} weight for "${entry.family}".`);
    }
    const settings = { source: "google", family: entry.family, weight: requestedWeight, italic: requestedItalic };
    await loadFontForText(settings, text);
    font = (await listStoredFonts()).find((face) => face.source === "google"
      && face.family === entry.family && face.weight === requestedWeight && face.italic === requestedItalic
      && [...text].every((character) => !/\S/u.test(character) || matchesUnicodeRange(face.unicodeRange, character)));
  }
  if (!font) throw new Error(`The exact ${requestedWeight}${requestedItalic ? " italic" : ""} font face "${entry.family}" could not be loaded.`);
  if (font.weight !== requestedWeight || font.italic !== requestedItalic) {
    throw new Error(`The available "${entry.family}" face does not match the requested ${requestedWeight}${requestedItalic ? " italic" : ""} style.`);
  }
  if (font.pdfEmbeddingCompatible === false || !["ttf", "otf"].includes(font.format)) {
    throw new Error(`The selected "${entry.family}" face can be previewed, but PDF embedding requires an authorized TTF or OTF file.`);
  }
  // Older cached records predate Fontkit bitfield decoding.
  const inspected = await inspectFontBytes(font.bytes);
  assertFontEmbeddingAllowed(inspected);
  const missing = await findMissingGlyph(font.bytes, text);
  if (missing) throw new Error(`The exact font "${entry.family}" does not contain “${missing}”. Upload a full licensed face with the required characters.`);
  return {
    family: font.family,
    editorFamily: font.family,
    fullName: font.fullName,
    postScriptName: font.postScriptName,
    weight: font.weight,
    italic: font.italic,
    bytes: new Uint8Array(font.bytes),
    embeddingPermissions: inspected.embeddingPermissions
  };
}

async function preparePdfFontFromBytes(pdf, bytes, text) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength === 0) {
    throw new Error("The PDF's embedded font data is unavailable.");
  }
  if (requiresComplexShaping(text)) {
    throw new Error("The embedded PDF font cannot shape this script. Choose a compatible font or use Word export.");
  }
  const metadata = await inspectFontBytes(bytes);
  assertFontEmbeddingAllowed(metadata);
  const fontkit = await loadFontkit();
  pdf.registerFontkit(fontkit);
  return pdf.embedFont(bytes, { subset: !metadata.embeddingPermissions?.noSubsetting });
}

async function loadLocalFontFile(local, entry) {
  if (entry.bytes) return entry;
  if (typeof local.blob !== "function") {
    throw new Error("This browser does not expose local font bytes. Upload an authorized font file to embed it.");
  }
  const bytes = new Uint8Array(await local.blob().then((blob) => blob.arrayBuffer()));
  const format = detectFontFormat(bytes);
  if (!format) throw new Error("The selected local font has an unsupported file format.");
  const metadata = await inspectFontBytes(bytes);
  if (normalizeFontFamilyName(metadata.postScriptName) !== normalizeFontFamilyName(entry.postScriptName)) {
    throw new Error("The selected local font file does not match its discovered PostScript name.");
  }
  Object.assign(entry, metadata, {
    format,
    bytes,
    pdfEmbeddingCompatible: format === "ttf" || format === "otf"
  });
  return entry;
}

async function findMissingGlyph(bytes, text) {
  const parsed = (await loadFontkit()).create(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  for (const character of text) {
    if (/\s/u.test(character)) continue;
    const glyph = parsed.glyphForCodePoint(character.codePointAt(0));
    if (!glyph || glyph.id === 0) return character;
  }
  return undefined;
}

async function inspectFontBytes(bytes) {
  const fontkit = await loadFontkit();
  const parsed = fontkit.create(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  return readFontMetadata(parsed);
}

function readFontMetadata(parsed) {
  const subfamilyName = String(parsed.subfamilyName ?? "");
  const os2 = parsed["OS/2"] ?? parsed.tables?.os2;
  const numericWeight = Number(os2?.usWeightClass || parsed.weight);
  const weight = Number.isFinite(numericWeight)
    ? Math.min(900, Math.max(100, numericWeight))
    : getFontWeight(subfamilyName);
  const flags = os2?.fsType;
  const fsType = Number.isInteger(flags) ? flags : flags && (
    (flags.noEmbedding ? 2 : 0) | (flags.viewOnly ? 4 : 0) | (flags.editable ? 8 : 0)
    | (flags.noSubsetting ? 256 : 0) | (flags.bitmapOnly ? 512 : 0)
  );
  const characterSet = Array.isArray(parsed.characterSet)
    ? [...new Set(parsed.characterSet.filter((codePoint) => Number.isInteger(codePoint)
      && codePoint >= 0 && codePoint <= 0x10ffff))].sort((a, b) => a - b)
    : [];
  const unicodeRanges = [];
  for (const codePoint of characterSet) {
    const previous = unicodeRanges.at(-1);
    if (previous && codePoint === previous.end + 1) previous.end = codePoint;
    else unicodeRanges.push({ start: codePoint, end: codePoint });
  }
  return {
    familyName: String(parsed.familyName ?? "").trim(),
    fullName: String(parsed.fullName ?? "").trim(),
    postScriptName: String(parsed.postscriptName ?? "").trim(),
    subfamilyName,
    weight,
    italic: /italic|oblique/iu.test(subfamilyName) || Boolean(Number(parsed.italicAngle)),
    unitsPerEm: Number(parsed.unitsPerEm) || undefined,
    ascent: Number(parsed.ascent) || undefined,
    descent: Number(parsed.descent) || undefined,
    lineGap: Number(parsed.lineGap) || undefined,
    stretch: Number.isInteger(os2?.usWidthClass) ? os2.usWidthClass : undefined,
    glyphCount: characterSet.length || undefined,
    unicodeRanges: unicodeRanges.map(({ start, end }) => start === end
      ? `U+${start.toString(16).toUpperCase()}`
      : `U+${start.toString(16).toUpperCase()}-${end.toString(16).toUpperCase()}`),
    variationAxes: parsed.variationAxes && typeof parsed.variationAxes === "object"
      ? Object.entries(parsed.variationAxes).map(([tag, axis]) => ({ tag, ...axis }))
      : [],
    identityVerified: true,
    aliases: [...new Set([parsed.familyName, parsed.fullName, parsed.postscriptName]
      .filter((name) => typeof name === "string" && name.trim()))],
    embeddingPermissions: fsType === undefined ? undefined : {
      fsType,
      restricted: Boolean(fsType & 0x0002),
      previewAndPrint: Boolean(fsType & 0x0004),
      editable: Boolean(fsType & 0x0008),
      noSubsetting: Boolean(fsType & 0x0100),
      bitmapOnly: Boolean(fsType & 0x0200)
    }
  };
}

function assertFontEmbeddingAllowed(font) {
  const permissions = font.embeddingPermissions;
  if (permissions?.restricted || permissions?.bitmapOnly || (permissions?.previewAndPrint && !permissions.editable)) {
    throw new Error("The font license restricts PDF embedding. Choose a font with embedding permission or use the PDF's original embedded face.");
  }
}

function loadFontkit() {
  if (window.fontkit) return Promise.resolve(window.fontkit);
  if (fontkitPromise.current) return fontkitPromise.current;
  fontkitPromise.current = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = FONTKIT_URL;
    script.onload = () => window.fontkit ? resolve(window.fontkit) : reject(new Error("The font parser did not initialize."));
    script.onerror = () => reject(new Error("Could not load the font parser. Check your connection and retry."));
    document.head.append(script);
  }).catch((error) => {
    fontkitPromise.current = undefined;
    throw error;
  });
  return fontkitPromise.current;
}

async function loadPdfLib() {
  if (window.PDFLib) return window.PDFLib;
  throw new Error("The local PDF engine did not load. Reload the page and try again.");
}

function setNotice(root, message, state = "") {
  const notice = root.querySelector("[data-font-notice]");
  notice.textContent = message;
  notice.dataset.state = state;
}

import { GOOGLE_FONT_CATALOG } from "./google-font-catalog.mjs";

export const MAX_FONT_FILE_BYTES = 5 * 1024 * 1024;
export const MAX_FONT_STORAGE_BYTES = 20 * 1024 * 1024;

export const FONT_CATALOG = [
  { family: "Arial", category: "Sans Serif", languages: ["English"], source: "system" },
  { family: "Calibri", category: "Sans Serif", languages: ["English"], source: "system" },
  { family: "Georgia", category: "Serif", languages: ["English"], source: "system" },
  { family: "Times New Roman", category: "Serif", languages: ["English"], source: "system" },
  { family: "Courier New", category: "Monospace", languages: ["English"], source: "system" },
  { family: "Inter", category: "Sans Serif", languages: ["English"], source: "google" },
  { family: "Roboto", category: "Sans Serif", languages: ["English"], source: "google" },
  { family: "Open Sans", category: "Sans Serif", languages: ["English"], source: "google" },
  { family: "Lato", category: "Sans Serif", languages: ["English"], source: "google" },
  { family: "Source Sans 3", category: "Sans Serif", languages: ["English"], source: "google" },
  { family: "Noto Sans", category: "Sans Serif", languages: ["English"], source: "google" },
  { family: "Noto Sans Telugu", category: "Sans Serif", languages: ["Telugu"], source: "google" },
  { family: "Noto Serif Telugu", category: "Serif", languages: ["Telugu"], source: "google" },
  { family: "Noto Sans Devanagari", category: "Sans Serif", languages: ["Hindi"], source: "google" },
  { family: "Noto Sans Tamil", category: "Sans Serif", languages: ["Tamil"], source: "google" },
  { family: "Noto Sans Kannada", category: "Sans Serif", languages: ["Kannada"], source: "google" },
  { family: "Noto Sans Malayalam", category: "Sans Serif", languages: ["Malayalam"], source: "google" },
  { family: "Noto Sans Bengali", category: "Sans Serif", languages: ["Bengali"], source: "google" },
  { family: "Noto Sans Gujarati", category: "Sans Serif", languages: ["Gujarati"], source: "google" },
  { family: "Noto Sans Gurmukhi", category: "Sans Serif", languages: ["Punjabi"], source: "google" },
  { family: "Noto Sans Oriya", category: "Sans Serif", languages: ["Odia"], source: "google" },
  { family: "Noto Sans Thai", category: "Sans Serif", languages: ["Thai"], source: "google" },
  { family: "Noto Sans Hebrew", category: "Sans Serif", languages: ["Hebrew"], source: "google" },
  { family: "Noto Sans Armenian", category: "Sans Serif", languages: ["Armenian"], source: "google" },
  { family: "Noto Sans Georgian", category: "Sans Serif", languages: ["Georgian"], source: "google" },
  { family: "Noto Sans Sinhala", category: "Sans Serif", languages: ["Sinhala"], source: "google" },
  { family: "Noto Sans Khmer", category: "Sans Serif", languages: ["Khmer"], source: "google" },
  { family: "Noto Sans Lao", category: "Sans Serif", languages: ["Lao"], source: "google" },
  { family: "Noto Sans Arabic", category: "Sans Serif", languages: ["Arabic", "Urdu"], source: "google" },
  { family: "Noto Sans SC", category: "Sans Serif", languages: ["Chinese"], source: "google" },
  { family: "Noto Sans JP", category: "Sans Serif", languages: ["Japanese"], source: "google" },
  { family: "Noto Sans KR", category: "Sans Serif", languages: ["Korean"], source: "google" },
  { family: "Merriweather", category: "Serif", languages: ["English"], source: "google" },
  { family: "Playfair Display", category: "Display", languages: ["English"], source: "google" },
  { family: "Roboto Slab", category: "Slab Serif", languages: ["English"], source: "google" },
  { family: "Source Code Pro", category: "Monospace", languages: ["English"], source: "google" },
  { family: "Dancing Script", category: "Handwriting", languages: ["English"], source: "google" },
  { family: "Caveat", category: "Handwriting", languages: ["English"], source: "google" },
  { family: "Great Vibes", category: "Calligraphy", languages: ["English"], source: "google" },
  { family: "Oswald", category: "Display", languages: ["English"], source: "google" },
  { family: "Nunito", category: "Sans Serif", languages: ["English"], source: "google" }
];

const PDF_POSTSCRIPT_ALIASES = new Map([
  ["arialmt", "arial"],
  ["arialboldmt", "arial"],
  ["arialitalicmt", "arial"],
  ["arialbolditalicmt", "arial"],
  ["timesnewromanpsmt", "timesnewroman"],
  ["timesnewromanpsboldmt", "timesnewroman"],
  ["timesnewromanpsitalicmt", "timesnewroman"],
  ["timesnewromanpsbolditalicmt", "timesnewroman"],
  ["couriernewpsmt", "couriernew"],
  ["couriernewpsboldmt", "couriernew"],
  ["couriernewpsitalicmt", "couriernew"],
  ["couriernewpsbolditalicmt", "couriernew"]
]);

const knownGoogleFontFamilies = new Map(
  GOOGLE_FONT_CATALOG.map((font) => [normalizeFontFamilyName(font.family), font])
);

export function normalizeFontFamilyName(value = "") {
  const firstFamily = String(value).split(",")[0].trim().replace(/^["']|["']$/g, "");
  const withoutSubset = firstFamily.replace(/^[A-Z]{6}\+/i, "");
  const withoutStyle = withoutSubset.replace(/[-\s](?:regular|normal|book|medium|semibold|demibold|bold|extrabold|black|heavy|thin|light|italic|oblique)$/i, "");
  const normalized = withoutStyle.normalize("NFKC").toLowerCase().replace(/[\s_-]+/g, "");
  return PDF_POSTSCRIPT_ALIASES.get(normalized) ?? normalized;
}

export function findGoogleFont(familyName) {
  return knownGoogleFontFamilies.get(normalizeFontFamilyName(familyName));
}

export function findFontMatch(familyName, fonts = COMPLETE_FONT_CATALOG) {
  const normalized = normalizeFontFamilyName(familyName);
  if (!normalized) return undefined;
  return fonts.find((font) => [
    font.family,
    font.fullName,
    font.postScriptName,
    ...(Array.isArray(font.aliases) ? font.aliases : [])
  ].some((name) => normalizeFontFamilyName(name) === normalized));
}

export function nearestGoogleFontWeight(font, weight = 400, italic = false) {
  const available = italic && font?.italicWeights?.length
    ? font.italicWeights
    : font?.weights;
  if (!available?.length) return weight;
  return available.reduce((nearest, current) =>
    Math.abs(current - weight) < Math.abs(nearest - weight) ? current : nearest
  );
}

const GOOGLE_SUBSET_LANGUAGES = Object.freeze({
  arabic: ["Arabic", "Urdu"],
  armenian: ["Armenian"],
  bengali: ["Bengali"],
  "chinese-hongkong": ["Chinese"],
  "chinese-simplified": ["Chinese"],
  "chinese-traditional": ["Chinese"],
  devanagari: ["Hindi"],
  georgian: ["Georgian"],
  gujarati: ["Gujarati"],
  gurmukhi: ["Punjabi"],
  hebrew: ["Hebrew"],
  japanese: ["Japanese"],
  kannada: ["Kannada"],
  khmer: ["Khmer"],
  lao: ["Lao"],
  latin: ["English"],
  malayalam: ["Malayalam"],
  oriya: ["Odia"],
  sinhala: ["Sinhala"],
  tamil: ["Tamil"],
  telugu: ["Telugu"],
  thai: ["Thai"]
});

const curatedGoogleFonts = new Map(FONT_CATALOG
  .filter((font) => font.source === "google")
  .map((font) => [font.family.toLowerCase(), font]));

export const COMPLETE_FONT_CATALOG = [
  ...FONT_CATALOG.filter((font) => font.source === "system"),
  ...GOOGLE_FONT_CATALOG.map((font) => {
    const curated = curatedGoogleFonts.get(font.family.toLowerCase());
    return {
      ...font,
      ...curated,
      source: "google",
      subsets: font.subsets,
      weights: font.weights,
      italicWeights: font.italicWeights,
      languages: [...new Set([
        ...(curated?.languages ?? []),
        ...font.subsets.flatMap((subset) => GOOGLE_SUBSET_LANGUAGES[subset] ?? [])
      ])]
    };
  })
];

export const FONT_CATEGORIES = [
  "Sans Serif", "Serif", "Monospace", "Slab Serif", "Handwriting", "Display", "Calligraphy"
];

export const FONT_LANGUAGES = [
  "Arabic", "Armenian", "Bengali", "Chinese", "English", "Georgian", "Gujarati", "Hebrew",
  "Hindi", "Japanese", "Kannada", "Khmer", "Korean", "Lao", "Malayalam", "Odia", "Punjabi",
  "Sinhala", "Tamil", "Telugu", "Thai", "Urdu"
];

export function detectFontFormat(value) {
  const bytes = value instanceof Uint8Array ? value : new Uint8Array(value);
  if (bytes.length < 4 || bytes.length > MAX_FONT_FILE_BYTES) return undefined;
  const signature = String.fromCharCode(...bytes.slice(0, 4));
  if (signature === "wOF2") return "woff2";
  if (signature === "wOFF") return "woff";
  if (signature === "OTTO") return "otf";
  if (signature === "true") return "ttf";
  if (bytes[0] === 0 && bytes[1] === 1 && bytes[2] === 0 && bytes[3] === 0) return "ttf";
  return undefined;
}

export function getFontWeight(subfamily = "") {
  const style = String(subfamily).toLowerCase().replace(/[-_]+/g, " ");
  if (/thin|hairline/.test(style)) return 100;
  if (/extra.?light|ultra.?light/.test(style)) return 200;
  if (/\blight\b/.test(style)) return 300;
  if (/medium/.test(style)) return 500;
  if (/semi.?bold|demi/.test(style)) return 600;
  if (/extra.?bold|ultra.?bold/.test(style)) return 800;
  if (/black|heavy/.test(style)) return 900;
  if (/bold/.test(style)) return 700;
  return 400;
}

export function matchesUnicodeRange(range, character) {
  const codePoint = character.codePointAt(0);
  if (codePoint === undefined || !range) return false;
  return range.split(",").some((part) => {
    const match = part.trim().match(/^U\+([0-9A-F?]+)(?:-([0-9A-F]+))?$/i);
    if (!match) return false;
    const start = Number.parseInt(match[1].replace(/\?/g, "0"), 16);
    const end = match[2]
      ? Number.parseInt(match[2], 16)
      : Number.parseInt(match[1].replace(/\?/g, "F"), 16);
    return codePoint >= start && codePoint <= end;
  });
}

export function requiresComplexShaping(text) {
  return /[\u0590-\u08FF\u0900-\u0DFF\u0E00-\u0EFF\u1000-\u109F\u1780-\u17FF]/u.test(text);
}

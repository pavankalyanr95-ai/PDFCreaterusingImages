import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const catalogUrl = "https://fonts.google.com/metadata/fonts";
const outputUrl = new URL("../google-font-catalog.mjs", import.meta.url);
const response = await fetch(catalogUrl, { headers: { Accept: "application/json" } });
if (!response.ok) throw new Error(`Google Fonts catalog returned HTTP ${response.status}.`);

const body = (await response.text()).replace(/^\)\]\}'\s*/, "");
const metadata = JSON.parse(body);
const families = metadata.familyMetadataList;
if (!Array.isArray(families) || families.length < 1000) {
  throw new Error("Google Fonts metadata did not contain the expected complete family catalog.");
}

const catalog = families.map((font) => {
  const variants = Object.keys(font.fonts ?? {}).map((variant) => {
    const match = variant.match(/^(\d+)(i?)$/);
    if (!match) throw new Error(`Unsupported font variant "${variant}" in ${font.family}.`);
    return { weight: Number(match[1]), italic: Boolean(match[2]) };
  });
  return {
    family: font.family,
    category: font.category,
    subsets: (font.subsets ?? []).filter((subset) => subset !== "menu"),
    weights: [...new Set(variants.filter((variant) => !variant.italic).map((variant) => variant.weight))].sort((a, b) => a - b),
    italicWeights: [...new Set(variants.filter((variant) => variant.italic).map((variant) => variant.weight))].sort((a, b) => a - b)
  };
});

const uniqueFamilies = new Set(catalog.map((font) => font.family.toLocaleLowerCase("en")));
if (catalog.length !== uniqueFamilies.size) throw new Error("Google Fonts catalog contained duplicate family names.");

const output = `export const GOOGLE_FONT_CATALOG_UPDATED = ${JSON.stringify(new Date().toISOString().slice(0, 10))};\n`
  + `export const GOOGLE_FONT_CATALOG = Object.freeze(${JSON.stringify(catalog)});\n`;
await writeFile(fileURLToPath(outputUrl), output);
console.log(`Updated ${catalog.length} Google Font families in ${fileURLToPath(outputUrl)}.`);

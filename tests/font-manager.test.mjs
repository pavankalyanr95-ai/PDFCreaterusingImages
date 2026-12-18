import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  detectFontFormat,
  COMPLETE_FONT_CATALOG,
  FONT_CATALOG,
  FONT_CATEGORIES,
  FONT_LANGUAGES,
  getFontWeight,
  findFontMatch,
  findGoogleFont,
  nearestGoogleFontWeight,
  matchesUnicodeRange,
  MAX_FONT_FILE_BYTES,
  normalizeFontFamilyName,
  requiresComplexShaping
} from '../font-manager-core.mjs';
import { GOOGLE_FONT_CATALOG, GOOGLE_FONT_CATALOG_UPDATED } from '../google-font-catalog.mjs';

test('font uploads are identified by their binary signature and size', () => {
  const signature = (value) => new TextEncoder().encode(value);
  assert.equal(detectFontFormat(signature('wOF2')), 'woff2');
  assert.equal(detectFontFormat(signature('wOFF')), 'woff');
  assert.equal(detectFontFormat(signature('OTTO')), 'otf');
  assert.equal(detectFontFormat(signature('ttcf')), undefined);
  assert.equal(detectFontFormat(new Uint8Array([0, 1, 0, 0])), 'ttf');
  assert.equal(detectFontFormat(signature('text')), undefined);
  assert.equal(detectFontFormat(new Uint8Array(MAX_FONT_FILE_BYTES + 1)), undefined);
});

test('font metadata maps named weights and Unicode ranges', () => {
  for (const [name, weight] of [
    ['Thin', 100], ['Extra Light', 200], ['Light', 300], ['Regular', 400], ['Medium', 500],
    ['Semi Bold', 600], ['Bold', 700], ['Extra Bold', 800], ['Black', 900]
  ]) assert.equal(getFontWeight(name), weight);
  assert.equal(getFontWeight('ExtraLight Italic'), 200);
  assert.equal(getFontWeight('SemiBold'), 600);
  assert.equal(getFontWeight('Black'), 900);
  assert.equal(getFontWeight('Regular'), 400);
  assert.equal(matchesUnicodeRange('U+0000-00FF,U+0900-097F', 'A'), true);
  assert.equal(matchesUnicodeRange('U+0000-00FF,U+0900-097F', 'न'), true);
  assert.equal(matchesUnicodeRange('U+0000-00FF,U+0900-097F', '語'), false);
  assert.equal(matchesUnicodeRange('U+1F600', '😀'), true);
  assert.equal(requiresComplexShaping('नमस्ते'), true);
  assert.equal(requiresComplexShaping('مرحبا'), true);
  assert.equal(requiresComplexShaping('שלום'), true);
  assert.equal(requiresComplexShaping('Hello 世界'), false);
});

test('font catalog includes requested typography categories and scripts', () => {
  for (const category of ['Serif', 'Sans Serif', 'Monospace', 'Slab Serif', 'Handwriting', 'Display', 'Calligraphy']) {
    assert.ok(FONT_CATEGORIES.includes(category));
  }
  for (const language of ['English', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Malayalam', 'Arabic', 'Odia', 'Thai']) {
    assert.ok(FONT_LANGUAGES.includes(language));
  }
  assert.ok(FONT_CATALOG.some(({ family, languages }) => family === 'Noto Sans Telugu' && languages.includes('Telugu')));
  assert.ok(FONT_CATALOG.some(({ family, languages }) => family === 'Roboto' && !languages.includes('Telugu')));
});

test('complete Google Fonts catalog contains all 1,961 families and their supported variants', () => {
  assert.equal(GOOGLE_FONT_CATALOG.length, 1961);
  assert.match(GOOGLE_FONT_CATALOG_UPDATED, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(new Set(GOOGLE_FONT_CATALOG.map(({ family }) => family.toLowerCase())).size, 1961);
  assert.equal(COMPLETE_FONT_CATALOG.filter(({ source }) => source === 'google').length, 1961);
  const roboto = findGoogleFont('Roboto');
  assert.ok(roboto.weights.includes(400));
  assert.ok(roboto.italicWeights.includes(400));
  assert.equal(findGoogleFont('Inter'), GOOGLE_FONT_CATALOG.find(({ family }) => family === 'Inter'));
});

test('source font names with PDF subsets and style suffixes match Google families', () => {
  assert.equal(normalizeFontFamilyName(' ABCDEF+Roboto-Bold '), 'roboto');
  assert.equal(findGoogleFont('ABCDEF+Roboto-Bold').family, 'Roboto');
  assert.equal(findGoogleFont('"Noto Sans Telugu", sans-serif').family, 'Noto Sans Telugu');
  assert.equal(findGoogleFont('An Unknown Font'), undefined);
  assert.equal(nearestGoogleFontWeight(findGoogleFont('Roboto'), 650), 600);
  assert.equal(findFontMatch('ABCDEF+TimesNewRomanPSMT')?.family, 'Times New Roman');
  assert.equal(findFontMatch('GHIJKL+TimesNewRomanPS-BoldMT')?.family, 'Times New Roman');
  assert.equal(findFontMatch('MNOPQR+Arial-BoldMT')?.family, 'Arial');
  assert.equal(findFontMatch('ABCDEF+Calibri')?.family, 'Calibri');
  assert.equal(findFontMatch('Arial-like-but-not-Arial'), undefined);
});

test('PDF editor reads PDF.js font data and embeds it for text replacements', async () => {
  const [editor, manager] = await Promise.all([
    readFile(new URL('../pdf-preview-editor.js', import.meta.url), 'utf8'),
    readFile(new URL('../font-manager.js', import.meta.url), 'utf8')
  ]);
  assert.match(editor, /getPdfPreviewFontBytes\(font\?\.data\)/);
  assert.match(editor, /getDocument\(\{\s*\.\.\.window\.KaiPdfRuntime\.documentOptions,\s*data: new Uint8Array\(bytes\),\s*fontExtraProperties: true\s*\}\)/);
  assert.match(editor, /new FontFace\(family, bytes/);
  assert.match(editor, /preparePdfFontFromBytes\(output, replacement\.sourceFontBytes, replacement\.text\)/);
  assert.match(manager, /async function preparePdfFontFromBytes\(pdf, bytes, text\)/);
  assert.match(manager, /data-font-source-summary/);
  assert.match(manager, /function setSourceFont\(root, fontName, family, weight, italic, source = \{\}\)/);
  assert.match(manager, /Original PDF · \$\{root\.__kaiPdfSourceFont\.fullName\}/);
  assert.match(manager, /async function resolvePdfFont\(family, weight, italic, text\)/);
  assert.match(manager, /window\.queryLocalFonts/);
  assert.match(manager, /The exact font/);
  assert.match(manager, /fallbackNotice: `PDF export uses the metric-compatible built-in/);
  assert.match(manager, /function inspectFontBytes\(bytes\)/);
  assert.match(manager, /function readFontMetadata\(parsed\)/);
  assert.match(manager, /fontFaceLoads\.has\(key\)/);
  assert.match(manager, /root\.__kaiFontModified = new Set\(\)/);
  assert.match(manager, /pdf\.registerFontkit\(fontkit\);\s*return pdf\.embedFont\(bytes, \{ subset: !metadata\.embeddingPermissions\?\.noSubsetting \}\)/);
  assert.match(editor, /const resolved = await KaiFontManager\.resolvePdfFont/);
  assert.match(editor, /resolved\.fallbackNotice && !window\.confirm/);
  assert.match(manager, /flags\.noSubsetting/);
  assert.match(editor, /fontWeight: sourceAppearance\?\.weight/);
});

test('PDF source font bytes stay reusable when loaded and source-font failures cannot silently preview a substitute', async () => {
  const editor = await readFile(new URL('../pdf-preview-editor.js', import.meta.url), 'utf8');
  assert.match(editor, /function createPdfFontAppearance\(/);
  assert.match(editor, /reusable: Boolean\(metadata\?\.reusable && bytes\?\.byteLength\)/);
  assert.match(editor, /font, metadata, bytes, bold, italic, weight, family: undefined/);
  assert.match(editor, /session\.fontMetadataWarnings\.add\(fontId\)/);
  assert.match(editor, /Some font metadata could not be inspected/);
  assert.match(editor, /if \(session\.fontWarnings\.has\(selected\.fontResourceId\) && !familyChanged\)/);
  assert.match(editor, /select or upload an authorized font explicitly before applying it/);
  assert.doesNotMatch(editor, /similar system fonts are being used for those lines/);
});

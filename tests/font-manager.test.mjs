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
});

test('PDF editor reads PDF.js font data and embeds it for text replacements', async () => {
  const [editor, manager] = await Promise.all([
    readFile(new URL('../pdf-preview-editor.js', import.meta.url), 'utf8'),
    readFile(new URL('../font-manager.js', import.meta.url), 'utf8')
  ]);
  assert.match(editor, /getPdfPreviewFontBytes\(font\?\.data\)/);
  assert.match(editor, /getDocument\(\{\s*data: new Uint8Array\(bytes\),\s*cMapUrl:/);
  assert.match(editor, /standardFontDataUrl:.*fontExtraProperties: true/s);
  assert.match(editor, /new FontFace\(family, bytes/);
  assert.match(editor, /preparePdfFontFromBytes\(output, replacement\.sourceFontBytes, replacement\.text\)/);
  assert.match(manager, /async function preparePdfFontFromBytes\(pdf, bytes, text\)/);
  assert.match(manager, /data-font-source-summary/);
  assert.match(manager, /function setSourceFont\(root, fontName, family, weight, italic\)/);
  assert.match(manager, /root\.__kaiFontModified = new Set\(\)/);
  assert.match(manager, /pdf\.registerFontkit\(fontkit\);\s*return pdf\.embedFont\(bytes, \{ subset: true \}\)/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectFontFormat,
  FONT_CATALOG,
  FONT_CATEGORIES,
  FONT_LANGUAGES,
  getFontWeight,
  matchesUnicodeRange,
  MAX_FONT_FILE_BYTES,
  requiresComplexShaping
} from '../font-manager-core.mjs';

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

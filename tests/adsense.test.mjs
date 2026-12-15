import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { runInNewContext } from 'node:vm';
import { publicAssets } from '../public-assets.mjs';
import { pageRoutes } from '../page-routes.mjs';
import { writePublicAssets } from '../ops/build-static.mjs';
import { createApp } from '../server.mjs';

const publisher = 'ca-pub-7244618034069074';
const loader = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + publisher;
const seller = 'google.com, pub-7244618034069074, DIRECT, f08c47fec0942fa0\n';

test('Workers assets include the seller record and inert verification code on eligible pages', async t => {
  const output = await mkdtemp(join(tmpdir(), 'kai-public-assets-'));
  t.after(() => rm(output, { recursive: true, force: true }));
  await writePublicAssets(output);
  const entries = await readdir(output, { recursive: true, withFileTypes: true });
  const files = entries.filter(entry => entry.isFile()).map(entry => relative(output, join(entry.parentPath, entry.name)));
  const staticFiles = files.filter(file => !file.startsWith('pdf-runtime/'));
  const pdfRuntimeFiles = files.filter(file => file.startsWith('pdf-runtime/'));
  assert.deepEqual(staticFiles.sort(), [...publicAssets, '_headers', '_redirects'].sort());
  const rewrites = (await readFile(join(output, '_redirects'), 'utf8')).trim().split('\n');
  const staticPages = new Map([['/', 'index.html'], ['/studio', 'studio.html'], ['/guide', 'guide.html'], ['/policies', 'policies.html']]);
  const hostedPages = new Map(staticPages);
  for (const rule of rewrites) {
    const [from, to, status] = rule.split(' ');
    assert.equal(status, '200', rule);
    assert.ok(staticPages.has(to), rule);
    hostedPages.set(from, staticPages.get(to));
  }
  assert.deepEqual(hostedPages, pageRoutes);
  assert.ok(pdfRuntimeFiles.includes('pdf-runtime/pdf.worker.min.mjs'));
  assert.ok(pdfRuntimeFiles.includes('pdf-runtime/fontkit.umd.min.js'));
  assert.ok(pdfRuntimeFiles.includes('pdf-runtime/cmaps/Adobe-CNS1-0.bcmap'));
  assert.ok(pdfRuntimeFiles.includes('pdf-runtime/standard_fonts/LiberationSans-Regular.ttf'));
  for (const privatePath of ['_headers', '_redirects', 'server.mjs', 'public-assets.mjs', 'package.json', 'wrangler.jsonc', '.env', '.git/config', 'backend/db.mjs', 'ops/build-static.mjs']) {
    assert.ok(!publicAssets.includes(privatePath), privatePath);
  }
  assert.equal(await readFile(join(output, 'ads.txt'), 'utf8'), seller);

  for (const page of ['index.html', 'guide.html']) {
    const html = await readFile(join(output, page), 'utf8');
    const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1];
    assert.ok(head, page);
    const markers = head.match(/<meta\b[^>]*name=["']google-adsense-account["'][^>]*>/gi) || [];
    assert.equal(markers.length, 1, page);
    assert.ok(markers[0].includes(`content="${publisher}"`), page);
    const template = head.match(/<template\b[^>]*id=["']adsense-verification["'][^>]*>([\s\S]*?)<\/template>/i)?.[1];
    assert.ok(template, page);
    assert.match(template, /^\s*<script\b[^>]*>\s*<\/script>\s*$/i);
    assert.match(template, /\sasync\b/i);
    assert.match(template, /\scrossorigin=["']anonymous["']/i);
    assert.ok(template.includes(`src="${loader}"`), page);
    assert.equal(html.split('pagead/js/adsbygoogle.js').length - 1, 1, page);
  }

  for (const page of ['studio.html', 'policies.html']) {
    const html = await readFile(join(output, page), 'utf8');
    assert.doesNotMatch(html, /google-adsense-account|googlesyndication\.com|adsbygoogle/i, page);
  }
  for (const [page, url] of [
    ['index.html', 'https://kalstudio.win/'],
    ['guide.html', 'https://kalstudio.win/guide'],
    ['policies.html', 'https://kalstudio.win/policies'],
    ['studio.html', 'https://kalstudio.win/workspace']
  ]) {
    const html = await readFile(join(output, page), 'utf8');
    const escapedUrl = url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(html, new RegExp(`<link\\b(?=[^>]*\\brel=["']canonical["'])(?=[^>]*\\bhref=["']${escapedUrl}["'])[^>]*>`, 'i'), page);
  }
  const studioHtml = await readFile(join(output, 'studio.html'), 'utf8');
  assert.match(studioHtml, /<meta name="robots" content="noindex, nofollow">/);
  const sitemap = await readFile(join(output, 'sitemap.xml'), 'utf8');
  assert.match(sitemap, /https:\/\/kalstudio\.win\//);
  assert.match(sitemap, /https:\/\/kalstudio\.win\/guide</);
  assert.match(sitemap, /https:\/\/kalstudio\.win\/policies</);
  assert.doesNotMatch(sitemap, /workspace|studio\.html/);
  for (const file of publicAssets.filter(file => /\.(?:html|m?js)$/.test(file))) {
    const source = await readFile(join(output, file), 'utf8');
    assert.doesNotMatch(source, /<ins\b[^>]*\badsbygoogle\b|adsbygoogle[^;\n]*\.push\s*\(/i, file);
  }
});

test('Express serves public verification assets and preserves account-specific responses', async t => {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const ads = await fetch(origin + '/ads.txt');
  assert.equal(ads.status, 200);
  assert.match(ads.headers.get('content-type'), /^text\/plain\b/);
  assert.equal(await ads.text(), seller);
  const guide = await fetch(origin + '/guide.html');
  assert.equal(guide.status, 200);
  assert.match(await guide.text(), /google-adsense-account/);
  const sitemap = await fetch(origin + '/sitemap.xml');
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.headers.get('content-type'), /(?:application|text)\/xml/);
  assert.match(await sitemap.text(), /https:\/\/kalstudio\.win\/guide</);

  const config = await fetch(origin + '/signature-config.js');
  assert.equal(config.status, 200);
  assert.equal(config.headers.get('cache-control'), 'no-store');
  assert.match(await config.text(), /"enabled":true/);
  const studio = await fetch(origin + '/studio.html');
  assert.equal(studio.status, 200);
  assert.match(studio.headers.get('content-security-policy'), /(?:^|;\s*)script-src 'self'(?:;|$)/);
  assert.equal(studio.headers.get('x-frame-options'), 'DENY');
  for (const path of ['/_headers', '/public-assets.mjs', '/server.mjs']) {
    assert.equal((await fetch(origin + path)).status, 404, path);
  }
});

test('the browser privacy preference defaults to blocking and honors Global Privacy Control', async () => {
  const script = await readFile(new URL('../ad-privacy.js', import.meta.url), 'utf8');
  const saved = new Map();
  const storage = {
    getItem: key => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value)
  };
  function visit(localStorage, globalPrivacyControl = false) {
    const checkbox = new EventTarget();
    const status = {};
    const elements = { 'block-ads': checkbox, 'ad-privacy-status': status };
    runInNewContext(script, {
      document: { getElementById: id => elements[id] },
      window: new EventTarget(),
      navigator: { globalPrivacyControl },
      localStorage
    });
    return checkbox;
  }

  const checkbox = visit(storage);
  assert.equal(checkbox.checked, true);
  assert.equal(saved.size, 0);
  checkbox.checked = false;
  checkbox.dispatchEvent(new Event('change'));
  assert.equal(visit(storage).checked, false);
  const protectedChoice = visit(storage, true);
  assert.equal(protectedChoice.checked, true);
  assert.equal(protectedChoice.disabled, true);
  const unavailable = visit({ getItem() { throw new Error('Storage unavailable'); } });
  assert.equal(unavailable.checked, true);
  assert.equal(unavailable.disabled, true);
});

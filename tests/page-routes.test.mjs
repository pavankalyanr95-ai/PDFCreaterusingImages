import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { pageRoutes, pdfFeatures, toolPaths } from "../page-routes.mjs";
import { createApp } from "../server.mjs";

test("the public route list covers every tool tab and PDF utility", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const tabIds = [...html.matchAll(/<[^>]+\brole="tabpanel"[^>]*>/g)]
    .map(([element]) => element.match(/\baria-labelledby="(tab-[^"]+)"/)?.[1])
    .filter(Boolean);
  const utilities = [...html.matchAll(/data-pdf-tool="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(Object.keys(toolPaths).sort(), tabIds.sort());
  assert.equal(toolPaths["tab-images"], "/tools/image-to-document");
  assert.equal(pageRoutes.get("/tools/images-to-pdf"), "index.html");
  assert.deepEqual([...pdfFeatures].sort(), utilities.sort());
});

test("Express serves direct page links and restricts workspace pages like the original HTML", async t => {
  const server = createApp().listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = "http://127.0.0.1:" + server.address().port;
  const documents = new Map();
  for (const [pathname, page] of pageRoutes) {
    if (!documents.has(page)) {
      const original = await fetch(origin + "/" + page);
      documents.set(page, { body: await original.text(), policy: original.headers.get("Content-Security-Policy") });
    }
    const response = await fetch(origin + pathname + "?test=deep-link");
    assert.equal(response.status, 200, pathname);
    assert.match(response.headers.get("Content-Type"), /^text\/html/, pathname);
    assert.equal(response.headers.get("Content-Security-Policy"), documents.get(page).policy, pathname);
    assert.equal(await response.text(), documents.get(page).body, pathname);
  }
  for (const unknown of ["/tools/pdf/unknown", "/workspace/unknown", "/tools/server.mjs", "/backend/db.mjs"]) {
    assert.equal((await fetch(origin + unknown)).status, 404, unknown);
  }
  assert.equal((await fetch(origin + "/tools/images-to-pdf", { method: "POST" })).status, 404);
});

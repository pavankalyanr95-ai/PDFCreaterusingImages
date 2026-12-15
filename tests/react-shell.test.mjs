import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { toolPaths } from "../page-routes.mjs";

test("each React tool has a page route and a labeled editor panel", async () => {
  const read = file => readFile(new URL(file, import.meta.url), "utf8");
  const [cards, html] = await Promise.all([read("../frontend/ToolCards.tsx"), read("../index.html")]);
  const ids = Array.from(cards.matchAll(/tabId: "([^"]+)"/g), match => match[1]);
  assert.deepEqual(ids.sort(), Object.keys(toolPaths).sort());
  assert.match(cards, /title: "Image to Document"/);
  for (const id of ids) {
    assert.ok(html.includes('role="tabpanel" aria-labelledby="' + id + '"'), id);
  }
});

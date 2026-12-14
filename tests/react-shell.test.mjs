import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("React tool launcher replaces static cards and keeps the existing tool navigation bridge", async () => {
  const [html, app, cards, config] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../app.js", import.meta.url), "utf8"),
    readFile(new URL("../frontend/ToolCards.tsx", import.meta.url), "utf8"),
    readFile(new URL("../vite.config.mjs", import.meta.url), "utf8")
  ]);

  assert.match(html, /id="react-tool-cards-root" class="all-tools-grid"/);
  assert.match(html, /src="react-shell\.js\?v=1"/);
  assert.doesNotMatch(html, /<button[^>]+data-open-tool=/);
  assert.match(app, /window\.KaiApp = Object\.freeze\(\{/);
  assert.match(app, /openTool\(tabId\)/);
  assert.match(cards, /onClick=\{\(event\) => openTool\(event, tool\.tabId\)\}/);
  assert.match(config, /@vitejs\/plugin-react/);
});

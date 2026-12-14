import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("the introductory test version is visible in every app page footer", async () => {
  for (const file of ["index.html", "studio.html", "guide.html", "policies.html"]) {
    const html = await readFile(new URL(`../${file}`, import.meta.url), "utf8");
    assert.match(html, /<small>Version test\.1\.0\.0\.0<\/small>/, file);
  }
});

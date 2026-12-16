import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("public application pages do not link to the source repository", async () => {
  const [index, policies, studio, guide] = await Promise.all(
    ["index.html", "policies.html", "studio.html", "guide.html"].map(file =>
      readFile(new URL(`../${file}`, import.meta.url), "utf8")
    )
  );
  const publicPages = [index, policies, studio, guide].join("\n");
  assert.doesNotMatch(publicPages, /https?:\/\/(?:www\.)?github\.com\/pavankalyanr95-ai\/PDFCreaterusingImages/i);
  assert.doesNotMatch(publicPages, /(?:view source code|open in github|contact the project through github issues)/i);
  assert.match(index, /id="resume-github"/);
});

test("production React shell does not emit source maps", async () => {
  const [viteConfig, pdfRuntimeConfig] = await Promise.all(
    ["vite.config.mjs", "vite.pdf-runtime.config.mjs"].map(file =>
      readFile(new URL(`../${file}`, import.meta.url), "utf8")
    )
  );
  assert.match(viteConfig, /sourcemap:\s*false/);
  assert.match(pdfRuntimeConfig, /sourcemap:\s*false/);
});

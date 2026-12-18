import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("generated project source index is current", () => {
  const output = execFileSync(process.execPath, ["scripts/update-project-index.mjs", "--check"], {
    cwd: root,
    encoding: "utf8"
  });
  assert.match(output, /Project source index is current/);
});

test("primary project reference links focused feature-group indexes", () => {
  const infrastructure = readFileSync(path.join(root, "documents/PROJECT_INFRA.md"), "utf8");
  const sourceIndex = readFileSync(path.join(root, "documents/PROJECT_SOURCE_INDEX.md"), "utf8");

  assert.match(infrastructure, /This document is the primary technical navigation and architecture reference for KAI Studio/);
  assert.match(infrastructure, /PDF-MERGE-001/);
  assert.match(infrastructure, /PDF-PDFA-001/);
  assert.match(sourceIndex, /browser-pdf/);
  assert.match(sourceIndex, /backend-services/);
  assert.match(sourceIndex, /Targeted source-group indexes/);
});

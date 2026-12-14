import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Compose AI CPU limit respects the runner capacity in CI", async () => {
  const [compose, workflow, envExample, readme] = await Promise.all([
    readFile(new URL("../compose.yaml", import.meta.url), "utf8"),
    readFile(new URL("../.github/workflows/platform.yml", import.meta.url), "utf8"),
    readFile(new URL("../.env.example", import.meta.url), "utf8"),
    readFile(new URL("../README.md", import.meta.url), "utf8")
  ]);

  assert.match(compose, /cpus:\s*\$\{AI_CPUS:-4\}/);
  assert.match(workflow, /AI_CPUS:\s*"2"/);
  assert.match(envExample, /^AI_CPUS=4$/m);
  assert.match(readme, /`AI_CPUS`.*defaults to 4/);
});

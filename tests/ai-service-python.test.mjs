import test from "node:test";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("Python AI service unit tests pass without loading model weights", () => {
  const result = spawnSync("python3", [
    "-B", "-m", "unittest", "discover", "-s", "tests", "-p", "test_ai_service.py"
  ], {cwd: root, encoding: "utf8"});

  assert.ifError(result.error);
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
});

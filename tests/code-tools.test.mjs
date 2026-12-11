import test from "node:test";
import assert from "node:assert/strict";
import { applyJsonCopy, compareJson, formatJson, mapJsonLines, parseJson } from "../code-tools-core.mjs";
import {
  createPaperMask,
  findLargestPaperRegion,
  fitPaperQuadrilateral,
  isValidPaperQuadrilateral
} from "../document-crop-core.mjs";

const projectFixture = {
  project: "KAI Studio",
  version: "1.0.0",
  active: true,
  settings: { theme: "light", timeout: 30, notifications: true },
  users: [{ id: 101, name: "Arjun", role: "admin" }, { id: 102, name: "Priya", role: "editor" }],
  features: ["pdf", "json", "images"],
  legacyMode: false,
  description: null
};

test("parses JSON and rejects malformed input", () => {
  assert.deepEqual(parseJson('{"ok":true,"count":2}'), { ok: true, count: 2 });
  assert.throws(() => parseJson("{bad"), /Invalid JSON/);
});

test("formats minified JSON as readable multiline JSON without changing values", () => {
  const formatted = formatJson(JSON.stringify(projectFixture));
  assert.match(formatted, /\n  "settings": \{/);
  assert.match(formatted, /\n  "users": \[/);
  assert.deepEqual(parseJson(formatted), projectFixture);
});

test("compares and copies a changed value in the KAI Studio sample", () => {
  const formatted = formatJson(JSON.stringify(projectFixture));
  const left = parseJson(formatted);
  const right = { ...left, settings: { ...left.settings, timeout: 45 } };
  const [difference] = compareJson(left, right);

  assert.deepEqual(difference, { type: "changed", path: "$.settings.timeout", left: 30, right: 45 });
  assert.equal(mapJsonLines(formatted).get(difference.path), formatted.split("\n").findIndex((line) => line.includes('"timeout": 30')) + 1);
  assert.equal(applyJsonCopy(left, right, difference.path, "b").left.settings.timeout, 45);
});

test("reports added, removed and changed JSON paths", () => {
  const left = { name: "Kai", items: [1, 2], removed: true };
  const right = { name: "Studio", items: [1, 3, 4], added: false };
  const differences = compareJson(left, right);
  assert.ok(differences.some((item) => item.type === "changed" && item.path === "$.name"));
  assert.ok(differences.some((item) => item.type === "changed" && item.path === "$.items[1]"));
  assert.ok(differences.some((item) => item.type === "added" && item.path === "$.added"));
  assert.ok(differences.some((item) => item.type === "added" && item.path === "$.items[2]"));
  assert.ok(differences.some((item) => item.type === "removed" && item.path === "$.removed"));
});

test("identifies identical and type-changing JSON values", () => {
  assert.deepEqual(compareJson({ a: 1 }, { a: 1 }), []);
  assert.deepEqual(compareJson({ a: 1 }, { a: "1" }), [
    { type: "changed", path: "$.a", left: 1, right: "1" }
  ]);
});

test("maps nested array differences to the correct repeated-key lines", () => {
  const formatted = JSON.stringify({
    rows: [
      { id: "first", details: { score: 1 } },
      { id: "second", details: { score: 2 } }
    ]
  }, null, 2);
  const lines = formatted.split("\n");
  const lineNumbers = mapJsonLines(formatted);

  assert.equal(lineNumbers.get("$.rows[1].id"), lines.findIndex((line) => line.includes('"id": "second"')) + 1);
  assert.equal(lineNumbers.get("$.rows[1].details.score"), lines.findIndex((line) => line.includes('"score": 2')) + 1);
  assert.notEqual(lineNumbers.get("$.rows[0].details.score"), lineNumbers.get("$.rows[1].details.score"));
});

test("copies changed and added JSON values between documents by difference path", () => {
  const updated = applyJsonCopy(
    { settings: { theme: "dark" } },
    { settings: { theme: "light" }, extra: { enabled: true } },
    "$.settings.theme",
    "b"
  );
  assert.equal(updated.left.settings.theme, "light");

  const addedToA = applyJsonCopy({ settings: {} }, { settings: { enabled: true } }, "$.settings.enabled", "b");
  assert.equal(addedToA.left.settings.enabled, true);

  const removedFromB = applyJsonCopy({ settings: {} }, { settings: { enabled: true } }, "$.settings.enabled", "a");
  assert.equal("enabled" in removedFromB.right.settings, false);
});

test("copies array items and supports JSON keys containing dots", () => {
  const copied = applyJsonCopy({ items: [1] }, { items: [1, 2] }, "$.items[1]", "b");
  assert.deepEqual(copied.left.items, [1, 2]);

  const specialKey = compareJson({ "a.b": 1 }, { "a.b": 2 })[0];
  assert.equal(specialKey.path, '$["a.b"]');
  assert.equal(applyJsonCopy({ "a.b": 1 }, { "a.b": 2 }, specialKey.path, "b").left["a.b"], 2);
});

test("finds the four corners of a skewed paper from its detected boundary", () => {
  const corners = [
    { x: 120, y: 80 },
    { x: 420, y: 110 },
    { x: 390, y: 510 },
    { x: 80, y: 470 }
  ];
  const boundary = corners.flatMap((point, index) => {
    const next = corners[(index + 1) % corners.length];
    return [point, { x: (point.x + next.x) / 2, y: (point.y + next.y) / 2 }];
  });
  const result = fitPaperQuadrilateral(boundary, 600, 700);
  assert.equal(result.length, 4);
  assert.ok(Math.hypot(result[0].x - corners[0].x, result[0].y - corners[0].y) < 1);
  assert.ok(Math.hypot(result[1].x - corners[1].x, result[1].y - corners[1].y) < 1);
  for (const point of corners) {
    assert.ok(result.some((found) => Math.hypot(found.x - point.x, found.y - point.y) < 1));
  }
});

test("estimates the missing paper corner from three detected corners", () => {
  const result = fitPaperQuadrilateral([
    { x: 400, y: 50 },
    { x: 400, y: 500 },
    { x: 50, y: 500 }
  ], 500, 600);
  assert.equal(result.length, 4);
  assert.ok(result.some((point) => point.x === 50 && point.y === 50));
});

test("joins fragmented page regions and fits their corners without a distant object", () => {
  const width = 90;
  const height = 90;
  const mask = new Uint8Array(width * height);
  const corners = [
    { x: 15, y: 12 },
    { x: 70, y: 17 },
    { x: 66, y: 74 },
    { x: 12, y: 69 }
  ];
  const cross = (origin, first, second) =>
    (first.x - origin.x) * (second.y - origin.y) - (first.y - origin.y) * (second.x - origin.x);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const point = { x, y };
      if (corners.every((corner, index) =>
        cross(corner, corners[(index + 1) % corners.length], point) >= 0)) {
        mask[y * width + x] = 1;
      }
    }
  }
  for (let x = 0; x < width; x += 1) mask[42 * width + x] = 0;
  for (let y = 40; y < 60; y += 1) {
    for (let x = 75; x < 89; x += 1) mask[y * width + x] = 1;
  }

  const region = findLargestPaperRegion(mask, width, height);
  const result = fitPaperQuadrilateral(region.extremePoints, width, height);
  assert.ok(region.count > 2500);
  assert.ok(result);
  for (const corner of corners) {
    assert.ok(result.some((found) => Math.hypot(found.x - corner.x, found.y - corner.y) < 5));
  }
});

test("segments a light paper page from a darker background using adaptive brightness", () => {
  const width = 32;
  const height = 32;
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4;
      const isPage = x >= 6 && x < 26 && y >= 5 && y < 27;
      const color = isPage ? 220 : 38;
      pixels[offset] = color;
      pixels[offset + 1] = color;
      pixels[offset + 2] = color;
      pixels[offset + 3] = 255;
    }
  }

  const { mask, count } = createPaperMask(pixels, width, height);
  assert.equal(count, 20 * 22);
  assert.equal(mask[0], 0);
  assert.equal(mask[16 * width + 16], 1);
});

test("validates editable quadrilaterals and rejects crossed or undersized edges", () => {
  const page = [
    { x: 0, y: 0 },
    { x: 99, y: 0 },
    { x: 99, y: 149 },
    { x: 0, y: 149 }
  ];
  assert.equal(isValidPaperQuadrilateral(page, 100, 150), true);
  assert.equal(isValidPaperQuadrilateral([page[0], page[2], page[1], page[3]], 100, 150), false);
  assert.equal(isValidPaperQuadrilateral([
    { x: 10, y: 10 },
    { x: 15, y: 10 },
    { x: 15, y: 15 },
    { x: 10, y: 15 }
  ], 100, 150), false);
});

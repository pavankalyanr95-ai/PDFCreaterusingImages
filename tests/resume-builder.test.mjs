import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {prepareResume, resumeTemplates} from "../resume-builder-core.mjs";

test("resume preview and PDF import use the precached resume module", async () => {
  const [script, worker] = await Promise.all([
    readFile(new URL("../resume-builder.js", import.meta.url), "utf8"),
    readFile(new URL("../service-worker.js", import.meta.url), "utf8")
  ]);
  const modulePath = script.match(/import\("([^"]*resume-builder-core\.mjs[^"]*)"\)/)?.[1];
  assert.ok(modulePath);
  assert.ok(worker.includes(JSON.stringify(modulePath)), "the imported URL must match the cached URL");
});

test("resume templates parse contact details, sections, and list-form skills", () => {
  const resume = prepareResume({
    template: "classic",
    name: "Ada Lovelace",
    role: "Engineer",
    email: "ada@example.test",
    phone: "555-0100",
    location: "London",
    summary: "Builds reliable systems.",
    experience: "Engineer — Company — 2022–2025\nImproved reliability\n\nAnalyst — Studio",
    education: "BSc — University — 2022",
    skills: "JavaScript, Python\nTesting"
  });

  assert.equal(resume.template, "classic");
  assert.equal(resume.contact, "ada@example.test  ·  555-0100  ·  London");
  assert.deepEqual(resume.experience, [
    ["Engineer — Company — 2022–2025", "Improved reliability"],
    ["Analyst — Studio"]
  ]);
  assert.deepEqual(resume.skills, ["JavaScript", "Python", "Testing"]);
  assert.deepEqual(resume.sections.map(({title}) => title), [
    "Professional summary", "Experience", "Education", "Skills"
  ]);
  assert.equal(resumeTemplates.length, 3);
});

test("resume builder is reachable from the homepage and offers PDF and Word exports", async () => {
  const [html, assets, script, cards] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../public-assets.mjs", import.meta.url), "utf8"),
    readFile(new URL("../resume-builder.js", import.meta.url), "utf8"),
    readFile(new URL("../frontend/ToolCards.tsx", import.meta.url), "utf8")
  ]);
  assert.match(cards, /tabId: "tab-resume"/);
  assert.match(html, /id="resume-panel"/);
  assert.match(html, /Print \/ save as PDF/);
  assert.match(html, /Download Word \(\.docx\)/);
  assert.match(html, /AI resume assistant/);
  assert.match(html, /resume-ai-analyze/);
  assert.match(html, /resume-ai-proofread/);
  assert.match(html, /resume-ai-suggest/);
  assert.match(html, /resume-ai-consent/);
  assert.match(assets, /"resume-builder\.js"/);
  assert.match(script, /docx\.Packer\.toBlob/);
  assert.match(script, /resumePreview\.cloneNode\(true\)/);
  assert.match(script, /Sending selected resume text to the configured AI service/);
  assert.match(html, /name, email, phone, and location fields are excluded/);
  assert.match(html, /Apply corrected text to selected section/);
});

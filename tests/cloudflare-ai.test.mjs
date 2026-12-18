import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {handleAiRequest} from "../cloudflare-ai.mjs";
import cloudflareWorker from "../cloudflare-worker.mjs";
import {onRequest as pagesAiFunction} from "../functions/api/ai/[[path]].js";
import {pdfAiLanguages, pdfAiModels, resumeAiMaxCharacters} from "../pdf-ai-core.mjs";

function request(feature, body, {ip = `test-${Math.random()}`, origin = "https://kalstudio.win"} = {}) {
  return new Request(`https://kalstudio.win/api/ai/${feature}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "content-length": String(new TextEncoder().encode(JSON.stringify(body)).length),
      origin,
      "cf-connecting-ip": ip
    },
    body: JSON.stringify(body)
  });
}

test("Wrangler deploy config targets the existing Worker with AI routes and built assets", async () => {
  const config = JSON.parse(await readFile(new URL("../wrangler.jsonc", import.meta.url), "utf8"));
  assert.equal(config.name, "kaistudio");
  assert.equal(config.main, "cloudflare-worker.mjs");
  assert.equal(config.build.command, "npm run build");
  assert.equal(config.assets.directory, "./dist");
  assert.equal(config.assets.binding, "ASSETS");
  assert.deepEqual(config.assets.run_worker_first, ["/api/ai/*"]);
  assert.equal(config.ai.binding, "AI");
  assert.equal(config.previews.ai.binding, "AI");
  assert.match(JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8")).scripts["deploy:cloudflare"], /wrangler deploy/);
});

test("Cloudflare AI summarizes extracted text in bounded chunks", async () => {
  const calls = [];
  const response = await handleAiRequest(request("summarize", {text: "A private document."}), {
    AI: {run: async (model, input) => {
      calls.push({model, input});
      return {summary: "A concise summary."};
    }}
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).result, "A concise summary.");
  assert.equal(calls[0].model, "@cf/facebook/bart-large-cnn");
  assert.equal(calls[0].input.input_text, "A private document.");
});

test("Cloudflare AI summarizes the full 30,000-character limit using model-sized chunks", async () => {
  const calls = [];
  const response = await handleAiRequest(request("summarize", {
    text: "Detailed document text. ".repeat(1_250)
  }), {
    AI: {run: async (model, input) => {
      calls.push({model, input});
      return {summary: "A concise summary."};
    }}
  });

  assert.equal(response.status, 200);
  assert.equal((await response.json()).result, "A concise summary.");
  assert.ok(calls.length > 10, "long documents are processed in smaller parts");
  assert.ok(calls.slice(0, 4).every(({input}) => input.input_text.length <= 900));
  assert.ok(calls.every(({input}) => input.input_text.length <= 1_800));
  assert.ok(calls.every(({model}) => model === "@cf/facebook/bart-large-cnn"));
});

test("Cloudflare Pages and Workers adapters route AI and leave static assets available", async () => {
  const env = {
    AI: {run: async () => ({summary: "Summary"})},
    ASSETS: {fetch: async (request) => new Response(new URL(request.url).pathname)}
  };
  const aiRequest = request("summarize", {text: "Hello"});
  assert.equal((await pagesAiFunction({request: aiRequest, env})).status, 200);
  const staticResponse = await cloudflareWorker.fetch(new Request("https://kalstudio.win/index.html"), env);
  assert.equal(await staticResponse.text(), "/index.html");
});

test("Cloudflare document availability is explicit and API paths never fall through to assets", async () => {
  const assetRequests = [];
  const env = {
    ASSETS: { fetch: async (request) => {
      assetRequests.push(new URL(request.url).pathname);
      return new Response("static asset");
    } }
  };
  const availability = await cloudflareWorker.fetch(
    new Request("https://kalstudio.win/api/document-edit/availability"),
    env
  );
  assert.equal(availability.status, 200);
  assert.equal(availability.headers.get("cache-control"), "no-store");
  assert.deepEqual(await availability.json(), {
    editorEnabled: false,
    processorEnabled: false,
    browserEditingEnabled: true,
    reason: "PDF reconstruction, editing, and supported exports run locally in the browser."
  });
  const missing = await cloudflareWorker.fetch(
    new Request("https://kalstudio.win/api/document-edit/sessions"),
    env
  );
  assert.equal(missing.status, 404);
  assert.match(missing.headers.get("content-type"), /application\/json/u);
  assert.deepEqual(assetRequests, []);
});

test("Cloudflare AI translates supported languages, including Telugu", async () => {
  let call;
  const response = await handleAiRequest(request("translate", {
    text: "Hello",
    sourceLanguage: "en",
    targetLanguage: "te"
  }), {
    AI: {run: async (model, input) => {
      call = {model, input};
      return {translated_text: "నమస్కారం"};
    }}
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).result, "నమస్కారం");
  assert.equal(call.model, "@cf/meta/m2m100-1.2b");
  assert.equal(call.input.source_lang, "en");
  assert.equal(call.input.target_lang, "te");
});

test("Cloudflare AI analyzes, proofreads, and suggests resume edits without including contact fields", async () => {
  let call;
  const response = await handleAiRequest(request("resume", {
    text: "Experience:\nBuilt a reliable service.",
    operation: "proofread"
  }), {
    AI: {run: async (model, input) => {
      call = {model, input};
      return {response: "Built a reliable service."};
    }}
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).result, "Built a reliable service.");
  assert.equal(call.model, "@cf/meta/llama-3.1-8b-instruct");
  assert.match(call.input.prompt, /preserving the original facts/);
  assert.doesNotMatch(call.input.prompt, /private@example\.com/);
  assert.equal((await handleAiRequest(request("resume", {
    text: "Experience", operation: "unknown"
  }), {AI: {run: async () => ({response: "unused"})}})).status, 400);
  assert.equal((await handleAiRequest(request("resume", {
    text: "x".repeat(resumeAiMaxCharacters + 1), operation: "analyze"
  }), {AI: {run: async () => ({response: "unused"})}})).status, 400);
});

test("Cloudflare AI rejects invalid origin, language, operation, and oversized text", async () => {
  const ai = {AI: {run: async () => ({summary: "unused"})}};
  assert.equal((await handleAiRequest(request("summarize", {text: "x"}, {origin: "https://attacker.example"}), ai)).status, 403);
  assert.equal((await handleAiRequest(request("translate", {
    text: "Hello", sourceLanguage: "en", targetLanguage: "en"
  }), ai)).status, 400);
  assert.equal((await handleAiRequest(request("summarize", {
    text: "x".repeat(pdfAiModels.summarize.maxCharacters + 1)
  }), ai)).status, 400);
  assert.equal((await handleAiRequest(request("unknown", {text: "Hello"}), ai)).status, 404);
  assert.equal((await handleAiRequest(request("summarize", {text: "Hello"}), {})).status, 503);
  assert.equal(pdfAiLanguages.find(({code}) => code === "te")?.name, "Telugu");
});

test("Cloudflare AI applies per-IP burst limits and hides model errors", async () => {
  const ip = `limit-${Math.random()}`;
  const ai = {AI: {run: async () => { throw new Error("private inference detail"); }}};
  for (let index = 0; index < 8; index += 1) {
    const response = await handleAiRequest(request("summarize", {text: "Hello"}, {ip}), ai);
    assert.equal(response.status, 503);
  }
  const limited = await handleAiRequest(request("summarize", {text: "Hello"}, {ip}), ai);
  assert.equal(limited.status, 429);
  assert.doesNotMatch((await limited.text()), /private inference detail/);
});

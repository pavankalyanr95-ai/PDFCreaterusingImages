import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import {mountAi} from "../backend/ai.mjs";

const pass = (_req, _res, next) => next();
const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

async function startApi(fetchImpl) {
  const app = express();
  app.use(express.json({limit: "2mb"}));
  mountAi(app, {
    requireSameOrigin: pass,
    rateLimit: () => pass,
    asyncRoute,
    serviceUrl: "http://python-ai",
    fetchImpl
  });
  app.use((error, _req, res, _next) => res.status(error.status || 500).json({message: error.message}));
  const server = await new Promise((resolve) => {
    const listening = app.listen(0, "127.0.0.1", () => resolve(listening));
  });
  return {
    url: `http://127.0.0.1:${server.address().port}/api/ai`,
    close: () => new Promise((resolve) => server.close(resolve))
  };
}

test("Python AI API validates requests, forwards Telugu language choices, and reports service failures", async (t) => {
  const forwarded = [];
  let unavailable = false;
  const api = await startApi(async (url, options) => {
    forwarded.push({url, body: JSON.parse(options.body)});
    if (unavailable) throw new Error("private upstream detail");
    return new Response(JSON.stringify({result: "స్థానిక నమూనా ఫలితం"}), {status: 200});
  });
  t.after(api.close);
  const post = (feature, body) => fetch(`${api.url}/${feature}`, {
    method: "POST",
    headers: {"content-type": "application/json"},
    body: JSON.stringify(body)
  });

  const translated = await post("translate", {
    text: "Hello",
    sourceLanguage: "en",
    targetLanguage: "te"
  });
  assert.equal(translated.status, 200);
  assert.equal((await translated.json()).result, "స్థానిక నమూనా ఫలితం");
  assert.equal(forwarded[0].url, "http://python-ai/v1/ai/translate");
  assert.equal(forwarded[0].body.targetLanguage, "te");

  assert.equal((await post("translate", {
    text: "Hello", sourceLanguage: "en", targetLanguage: "en"
  })).status, 400);
  assert.equal((await post("translate", {
    text: "Hello", sourceLanguage: "xx", targetLanguage: "te"
  })).status, 400);
  assert.equal((await post("summarize", {
    text: "x".repeat(60_001)
  })).status, 400);
  assert.equal((await post("unknown", {text: "Hello"})).status, 404);
  assert.equal(forwarded.length, 1, "invalid requests must not reach model inference");

  unavailable = true;
  const error = await post("summarize", {text: "Some document text"});
  assert.equal(error.status, 503);
  assert.equal((await error.json()).message, "The Python AI service is unavailable. Start the AI service and retry.");
});

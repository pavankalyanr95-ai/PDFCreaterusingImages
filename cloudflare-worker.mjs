import {handleAiRequest} from "./cloudflare-ai.mjs";

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname.startsWith("/api/ai/")) {
      return handleAiRequest(request, env);
    }
    return env.ASSETS.fetch(request);
  }
};

import {handleAiRequest} from "./cloudflare-ai.mjs";

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith("/api/ai/")) {
      return handleAiRequest(request, env);
    }
    if (pathname === "/api/document-edit/availability") {
      return Response.json({
        editorEnabled: false,
        processorEnabled: false,
        browserEditingEnabled: true,
        reason: "PDF reconstruction, editing, and supported exports run locally in the browser."
      }, {
        headers: { "Cache-Control": "no-store" }
      });
    }
    if (pathname.startsWith("/api/")) {
      return Response.json({ message: "This API capability is not configured." }, {
        status: 404,
        headers: { "Cache-Control": "no-store" }
      });
    }
    return env.ASSETS.fetch(request);
  }
};

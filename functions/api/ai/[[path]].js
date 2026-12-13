import {handleAiRequest} from "../../../cloudflare-ai.mjs";

export function onRequest({request, env}) {
  return handleAiRequest(request, env);
}

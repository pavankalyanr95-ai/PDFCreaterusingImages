import {pdfAiModels, pdfAiLanguages} from '../pdf-ai-core.mjs';
import {fail} from './security.mjs';

const languageCodes = new Set(pdfAiLanguages.map(({code}) => code));

export function mountAi(app, {
  requireSameOrigin,
  rateLimit,
  asyncRoute,
  serviceUrl = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8001',
  fetchImpl = fetch
}) {
  app.post('/api/ai/:feature', requireSameOrigin, rateLimit('ai', 8), asyncRoute(async (req, res) => {
    const feature = req.params.feature;
    const model = pdfAiModels[feature];
    if (!model) throw fail(404, 'AI operation was not found.');
    const {text, sourceLanguage, targetLanguage} = req.body ?? {};
    if (typeof text !== 'string' || !text.trim() || text.length > model.maxCharacters) {
      throw fail(400, `Provide text with no more than ${model.maxCharacters.toLocaleString()} characters.`);
    }
    if (feature === 'translate' && (
      !languageCodes.has(sourceLanguage)
      || !languageCodes.has(targetLanguage)
      || sourceLanguage === targetLanguage
    )) {
      throw fail(400, 'Choose two different supported languages.');
    }

    let response;
    try {
      response = await fetchImpl(`${serviceUrl}/v1/ai/${feature}`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({text, sourceLanguage, targetLanguage}),
        signal: AbortSignal.timeout(900_000)
      });
    } catch (error) {
      if (error.name === 'TimeoutError') throw fail(504, 'Python AI processing timed out. Try a smaller PDF.');
      throw fail(503, 'The Python AI service is unavailable. Start the AI service and retry.');
    }
    if (!response.ok) {
      const status = response.status === 400 ? 400 : 503;
      const data = await response.json().catch(() => ({}));
      throw fail(status, status === 400 ? data.message || 'The AI request was not accepted.' : 'The Python AI model is not ready. Try again later.');
    }
    const result = await response.json().catch(() => null);
    if (typeof result?.result !== 'string' || !result.result.trim()) {
      throw fail(503, 'The Python AI service returned no result. Try again later.');
    }
    res.json({result: result.result});
  }));
}

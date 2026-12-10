const ai = {
  provider: process.env.AI_PROVIDER || 'ollama',
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434',
  ollamaModel: process.env.OLLAMA_MODEL || 'llama3.2:3b',
  timeoutMs: Number(process.env.AI_TIMEOUT_MS || 30000)
};

function validateUrl(value) {
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
    return url.toString().replace(/\/$/, '');
  } catch {
    throw new Error('OLLAMA_BASE_URL doit être une URL HTTP ou HTTPS valide.');
  }
}

ai.ollamaBaseUrl = validateUrl(ai.ollamaBaseUrl);
if (!Number.isFinite(ai.timeoutMs) || ai.timeoutMs < 1000) {
  throw new Error('AI_TIMEOUT_MS doit être un nombre supérieur ou égal à 1000.');
}

module.exports = ai;

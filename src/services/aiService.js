const fs = require('node:fs');
const path = require('node:path');
const aiConfig = require('../config/ai');
const { CATEGORIES, PRIORITIES, codes } = require('../constants');

class AiUnavailableError extends Error {
  constructor(message) {
    super(message);
    this.name = 'AiUnavailableError';
  }
}

const responseSchema = {
  type: 'object',
  properties: {
    category: { type: 'string', enum: codes(CATEGORIES) },
    priority: { type: 'string', enum: codes(PRIORITIES) },
    possible_causes: { type: 'array', minItems: 3, maxItems: 3, items: { type: 'string', minLength: 1 } },
    recommended_checks: { type: 'array', minItems: 3, maxItems: 3, items: { type: 'string', minLength: 1 } },
    justification: { type: 'string', minLength: 1 }
  },
  required: ['category', 'priority', 'possible_causes', 'recommended_checks', 'justification'],
  additionalProperties: false
};

function buildPrompt(context) {
  return [
    'Tu es un assistant d’analyse d’incidents informatiques.',
    'Analyse uniquement les informations techniques fournies ci-dessous.',
    'N’invente aucune donnée absente du contexte.',
    'Réponds exclusivement avec un objet JSON conforme au schéma demandé.',
    'Les catégories autorisées sont: network, hardware, software, security, database, other.',
    'Les priorités autorisées sont: low, medium, high.',
    'Fournis exactement trois causes possibles et exactement trois vérifications recommandées.',
    'La justification doit être courte.',
    '',
    'CONTEXTE:',
    JSON.stringify(context, null, 2)
  ].join('\n');
}

function parseJsonContent(content) {
  if (typeof content !== 'string') throw new AiUnavailableError('Réponse IA invalide : contenu JSON absent.');
  try {
    return JSON.parse(content);
  } catch {
    throw new AiUnavailableError('Réponse IA invalide : le fournisseur n’a pas retourné du JSON.');
  }
}

function validateResponse(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new AiUnavailableError('Réponse IA invalide : objet JSON attendu.');
  }
  if (!codes(CATEGORIES).includes(value.category)) {
    throw new AiUnavailableError('Réponse IA invalide : catégorie non autorisée.');
  }
  if (!codes(PRIORITIES).includes(value.priority)) {
    throw new AiUnavailableError('Réponse IA invalide : priorité non autorisée.');
  }
  for (const field of ['possible_causes', 'recommended_checks']) {
    if (!Array.isArray(value[field]) || value[field].length !== 3) {
      throw new AiUnavailableError(`Réponse IA invalide : ${field} doit contenir exactement trois éléments.`);
    }
    if (value[field].some((item) => typeof item !== 'string' || !item.trim())) {
      throw new AiUnavailableError(`Réponse IA invalide : ${field} contient une valeur vide.`);
    }
  }
  if (typeof value.justification !== 'string' || !value.justification.trim()) {
    throw new AiUnavailableError('Réponse IA invalide : justification absente.');
  }
  return {
    category: value.category,
    priority: value.priority,
    possible_causes: value.possible_causes.map((item) => item.trim()),
    recommended_checks: value.recommended_checks.map((item) => item.trim()),
    justification: value.justification.trim()
  };
}

function getFallback() {
  const fallbackPath = path.join(__dirname, 'ai-fallback.json');
  const fallback = JSON.parse(fs.readFileSync(fallbackPath, 'utf8'));
  return { ...validateResponse(fallback), source: 'demo-fallback' };
}

async function analyze(context) {
  if (aiConfig.provider !== 'ollama') {
    throw new AiUnavailableError(`Fournisseur IA non pris en charge : ${aiConfig.provider}.`);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), aiConfig.timeoutMs);
  try {
    const response = await fetch(`${aiConfig.ollamaBaseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: aiConfig.ollamaModel,
        stream: false,
        format: responseSchema,
        messages: [
          { role: 'system', content: 'Tu produis uniquement une analyse JSON structurée.' },
          { role: 'user', content: buildPrompt(context) }
        ],
        options: { temperature: 0 }
      }),
      signal: controller.signal
    });
    if (!response.ok) {
      const details = await response.text();
      throw new AiUnavailableError(`Ollama a répondu avec le statut ${response.status}. ${details.slice(0, 200)}`);
    }
    const body = await response.json();
    return {
      response: validateResponse(parseJsonContent(body?.message?.content)),
      source: 'ollama',
      providerModel: aiConfig.ollamaModel
    };
  } catch (err) {
    if (err instanceof AiUnavailableError) throw err;
    if (err.name === 'AbortError') {
      throw new AiUnavailableError(`Ollama n’a pas répondu dans les ${aiConfig.timeoutMs / 1000} secondes.`);
    }
    throw new AiUnavailableError('Ollama est indisponible. Vérifiez que le service est démarré.');
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = { analyze, validateResponse, getFallback, AiUnavailableError };

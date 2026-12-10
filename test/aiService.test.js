const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

process.env.AI_PROVIDER = 'ollama';
process.env.AI_TIMEOUT_MS = '1000';

let server;
let baseUrl;

before(async () => {
  server = http.createServer((req, res) => {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      message: {
        content: JSON.stringify({
          category: 'network',
          priority: 'high',
          possible_causes: ['Lien coupé', 'Service arrêté', 'Filtrage incorrect'],
          recommended_checks: ['Tester la connectivité', 'Lire les journaux', 'Vérifier le pare-feu'],
          justification: 'Plusieurs symptômes indiquent un problème réseau.'
        })
      }
    }));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
  process.env.OLLAMA_BASE_URL = baseUrl;
  process.env.OLLAMA_MODEL = 'test-model';
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('le service Ollama retourne une réponse validée', async () => {
  const aiService = require('../src/services/aiService');
  const result = await aiService.analyze({
    incident: { title: 'Serveur inaccessible', description: 'Aucun poste ne peut joindre le serveur.' },
    equipment: { name: 'SRV-01', type: 'Serveur', ip_address: '192.0.2.10' }
  });

  assert.equal(result.source, 'ollama');
  assert.equal(result.response.category, 'network');
  assert.equal(result.response.priority, 'high');
  assert.equal(result.response.possible_causes.length, 3);
  assert.equal(result.response.recommended_checks.length, 3);
});

test('la validation refuse les catégories, champs et listes invalides', () => {
  const aiService = require('../src/services/aiService');
  assert.throws(
    () => aiService.validateResponse({
      category: 'magie',
      priority: 'urgent',
      possible_causes: ['Une cause'],
      recommended_checks: ['Une vérification'],
      justification: ''
    }),
    aiService.AiUnavailableError
  );
});

test('la réponse de démonstration est valide', () => {
  const aiService = require('../src/services/aiService');
  const fallback = aiService.getFallback();
  assert.equal(fallback.source, 'demo-fallback');
  assert.equal(fallback.possible_causes.length, 3);
  assert.equal(fallback.recommended_checks.length, 3);
});

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

// Base temporaire, définie AVANT de charger l'application.
const dbFile = path.join(os.tmpdir(), `ai-incident-inc-test-${process.pid}.db`);
process.env.DB_FILENAME = dbFile;
process.env.OLLAMA_BASE_URL = 'http://127.0.0.1:65534';
process.env.OLLAMA_MODEL = 'test-model';
process.env.AI_TIMEOUT_MS = '1000';

const db = require('../src/db');
const app = require('../src/app');

let server, base, eq1, eq2;
const call = async (method, url, body) => {
  const res = await fetch(base + url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: res.status, data: await res.json() };
};
const incident = (over = {}) => ({
  title: 'Incident de test', description: 'Description de test', incident_date: '2026-12-01',
  equipment_id: eq1, category: 'network', priority: 'medium', status: 'new', ...over
});
const addAnalysis = (incident_id) =>
  db('analyses').insert({
    incident_id, initial_category: 'network', initial_priority: 'low',
    initial_justification: 'test', context_snapshot_json: '{}'
  });

before(async () => {
  await db.migrate.latest({ directory: path.join(__dirname, '..', 'migrations') });
  const eq = (name) => ({ name, type: 'Serveur', ip_address: '192.0.2.1', operating_system: 'Debian', location: 'Lab' });
  [eq1] = await db('equipment').insert(eq('Eq-1'));
  [eq2] = await db('equipment').insert(eq('Eq-2'));
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  server.close();
  await db.destroy();
  fs.rmSync(dbFile, { force: true });
});

test('création valide puis lecture avec le nom de l’équipement', async () => {
  const created = await call('POST', '/api/incidents', incident());
  assert.equal(created.status, 201);
  const got = await call('GET', `/api/incidents/${created.data.id}`);
  assert.equal(got.data.title, 'Incident de test');
  assert.equal(got.data.equipment_name, 'Eq-1');
  assert.equal(Number(got.data.analysis_count), 0);
});

test('création refusée : champs obligatoires vides', async () => {
  const res = await call('POST', '/api/incidents', {});
  assert.equal(res.status, 400);
  for (const f of ['title', 'description', 'incident_date', 'equipment_id', 'category', 'priority', 'status']) {
    assert.ok(res.data.errors[f], f);
  }
});

test('création refusée : valeurs hors des listes autorisées', async () => {
  const res = await call('POST', '/api/incidents', incident({ category: 'magie', priority: 'urgent', status: 'closed' }));
  assert.equal(res.status, 400);
  assert.ok(res.data.errors.category && res.data.errors.priority && res.data.errors.status);
});

test('création refusée : équipement inexistant ou invalide', async () => {
  const missing = await call('POST', '/api/incidents', incident({ equipment_id: 99999 }));
  assert.equal(missing.status, 400);
  assert.match(missing.data.errors.equipment_id, /n’existe pas/);
  const bad = await call('POST', '/api/incidents', incident({ equipment_id: 'abc' }));
  assert.equal(bad.status, 400);
});

test('création refusée : date invalide', async () => {
  for (const d of ['2026-13-45', '01/12/2026', '2026-02-30']) {
    const res = await call('POST', '/api/incidents', incident({ incident_date: d }));
    assert.equal(res.status, 400, d);
    assert.ok(res.data.errors.incident_date);
  }
});

test('modification valide et modification invalide', async () => {
  const { data } = await call('POST', '/api/incidents', incident({ title: 'À modifier' }));
  const ok = await call('PUT', `/api/incidents/${data.id}`, incident({ title: 'Modifié', status: 'investigating', equipment_id: eq2 }));
  assert.equal(ok.status, 200);
  assert.equal(ok.data.title, 'Modifié');
  assert.equal(ok.data.equipment_name, 'Eq-2');
  const bad = await call('PUT', `/api/incidents/${data.id}`, incident({ priority: 'nope' }));
  assert.equal(bad.status, 400);
  assert.equal((await call('GET', `/api/incidents/${data.id}`)).data.title, 'Modifié');
});

test('filtres : séparés et combinés', async () => {
  const tag = 'FILTRE-';
  await call('POST', '/api/incidents', incident({ title: tag + 'A', priority: 'high', status: 'new', equipment_id: eq1, category: 'security' }));
  await call('POST', '/api/incidents', incident({ title: tag + 'B', priority: 'high', status: 'resolved', equipment_id: eq2, category: 'security' }));
  await call('POST', '/api/incidents', incident({ title: tag + 'C', priority: 'low', status: 'new', equipment_id: eq2, category: 'software' }));

  const titles = async (qs) => (await call('GET', `/api/incidents?q=${tag}&${qs}`)).data.map((i) => i.title).sort();
  assert.deepEqual(await titles(''), [tag + 'A', tag + 'B', tag + 'C']);
  assert.deepEqual(await titles('priority=high'), [tag + 'A', tag + 'B']);
  assert.deepEqual(await titles('status=new'), [tag + 'A', tag + 'C']);
  assert.deepEqual(await titles(`equipment_id=${eq2}`), [tag + 'B', tag + 'C']);
  assert.deepEqual(await titles('category=software'), [tag + 'C']);
  assert.deepEqual(await titles(`priority=high&status=new`), [tag + 'A']);
  assert.deepEqual(await titles(`priority=high&status=resolved&equipment_id=${eq2}`), [tag + 'B']);
  assert.deepEqual(await titles('priority=low&status=resolved'), []);
});

test('filtre invalide : 400', async () => {
  assert.equal((await call('GET', '/api/incidents?priority=urgent')).status, 400);
  assert.equal((await call('GET', '/api/incidents?archived=oui')).status, 400);
});

test('suppression d’un incident sans analyse : suppression physique', async () => {
  const { data } = await call('POST', '/api/incidents', incident({ title: 'À supprimer' }));
  const res = await call('DELETE', `/api/incidents/${data.id}`);
  assert.equal(res.status, 200);
  assert.equal(res.data.action, 'deleted');
  assert.equal((await call('GET', `/api/incidents/${data.id}`)).status, 404);
});

test('suppression d’un incident avec analyse : archivage, historique conservé', async () => {
  const { data } = await call('POST', '/api/incidents', incident({ title: 'ARCHIVE-ME' }));
  await addAnalysis(data.id);

  const res = await call('DELETE', `/api/incidents/${data.id}`);
  assert.equal(res.status, 200);
  assert.equal(res.data.action, 'archived');

  // Toujours consultable, avec son analyse
  const got = await call('GET', `/api/incidents/${data.id}`);
  assert.equal(got.status, 200);
  assert.ok(got.data.archived_at);
  assert.equal(Number(got.data.analysis_count), 1);
  assert.equal((await db('analyses').where({ incident_id: data.id })).length, 1);

  // Absent de la liste par défaut, présent dans « archivés » et « tous »
  const has = async (qs) => (await call('GET', `/api/incidents?q=ARCHIVE-ME${qs}`)).data.length;
  assert.equal(await has(''), 0);
  assert.equal(await has('&archived=archived'), 1);
  assert.equal(await has('&archived=all'), 1);

  // Lecture seule + second archivage refusé
  assert.equal((await call('PUT', `/api/incidents/${data.id}`, incident())).status, 409);
  assert.equal((await call('DELETE', `/api/incidents/${data.id}`)).status, 409);
});

test('restauration d’un incident archivé', async () => {
  const { data } = await call('POST', '/api/incidents', incident({ title: 'RESTORE-ME' }));
  await addAnalysis(data.id);
  await call('DELETE', `/api/incidents/${data.id}`);

  const res = await call('POST', `/api/incidents/${data.id}/restore`);
  assert.equal(res.status, 200);
  assert.equal(res.data.archived_at, null);
  assert.equal(Number(res.data.analysis_count), 1);
  assert.equal((await call('PUT', `/api/incidents/${data.id}`, incident({ title: 'RESTORE-ME' }))).status, 200);
  assert.equal((await call('POST', `/api/incidents/${data.id}/restore`)).status, 409);
});

test('options pour les formulaires', async () => {
  const { status, data } = await call('GET', '/api/incidents/options');
  assert.equal(status, 200);
  assert.equal(data.categories.length, 6);
  assert.equal(data.priorities.length, 3);
  assert.equal(data.statuses.length, 3);
  assert.ok(data.equipment.some((e) => e.name === 'Eq-1'));
});

test('analyse IA : données initiales conservées lors d’une panne Ollama', async () => {
  const created = await call('POST', '/api/incidents', incident({ title: 'Analyse en panne' }));
  assert.equal(created.status, 201);

  const res = await call('POST', `/api/incidents/${created.data.id}/analyses`, {
    initial_category: 'network',
    initial_priority: 'high',
    initial_justification: 'Plusieurs postes sont affectés.'
  });
  assert.equal(res.status, 503);
  assert.ok(res.data.fallback);

  const rows = await db('analyses').where({ incident_id: created.data.id });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].ai_status, 'failed');
  assert.equal(rows[0].initial_category, 'network');
  assert.equal(rows[0].initial_priority, 'high');
  assert.equal(rows[0].initial_justification, 'Plusieurs postes sont affectés.');
  assert.ok(JSON.parse(rows[0].ai_response_json).possible_causes.length >= 3);

  const history = await call('GET', `/api/incidents/${created.data.id}/analyses`);
  assert.equal(history.status, 200);
  assert.equal(history.data[0].ai_status, 'failed');
  assert.equal(history.data[0].initial_justification, 'Plusieurs postes sont affectés.');
});

test('analyse IA : validation des choix initiaux', async () => {
  const created = await call('POST', '/api/incidents', incident({ title: 'Analyse invalide' }));
  const res = await call('POST', `/api/incidents/${created.data.id}/analyses`, {
    initial_category: 'magie',
    initial_priority: '',
    initial_justification: ''
  });
  assert.equal(res.status, 400);
  assert.ok(res.data.errors.initial_category);
  assert.ok(res.data.errors.initial_priority);
  assert.ok(res.data.errors.initial_justification);
  assert.equal((await db('analyses').where({ incident_id: created.data.id })).length, 0);
});

test('comparaison, décision finale et copie immuable de l’analyse', async () => {
  const created = await call('POST', '/api/incidents', incident({
    title: 'Historique immuable',
    description: 'Description initiale conservée dans le snapshot.'
  }));
  const snapshot = JSON.stringify({
    incident: { title: 'Historique immuable', description: 'Description initiale conservée dans le snapshot.' },
    equipment: { name: 'Eq-1', type: 'Serveur', ip_address: '192.0.2.1' }
  });
  const [analysisId] = await db('analyses').insert({
    incident_id: created.data.id,
    performed_at: '2026-12-10T18:00:00.000Z',
    initial_category: 'network',
    initial_priority: 'medium',
    initial_justification: 'Les symptômes initiaux concernent le réseau.',
    context_snapshot_json: snapshot,
    ai_status: 'succeeded',
    ai_category: 'network',
    ai_priority: 'high',
    ai_causes_json: JSON.stringify(['Cause 1', 'Cause 2', 'Cause 3']),
    ai_checks_json: JSON.stringify(['Test 1', 'Test 2', 'Test 3']),
    ai_justification: 'La panne concerne plusieurs postes.',
    ai_response_json: JSON.stringify({
      category: 'network',
      priority: 'high',
      possible_causes: ['Cause 1', 'Cause 2', 'Cause 3'],
      recommended_checks: ['Test 1', 'Test 2', 'Test 3'],
      justification: 'La panne concerne plusieurs postes.'
    })
  });

  const detail = await call('GET', `/api/incidents/${created.data.id}/analyses/${analysisId}`);
  assert.equal(detail.status, 200);
  assert.equal(detail.data.category_agreement, true);
  assert.equal(detail.data.priority_agreement, false);
  assert.equal(detail.data.full_agreement, false);

  const final = await call('PUT', `/api/incidents/${created.data.id}/analyses/${analysisId}/final`, {
    final_category: 'network',
    final_priority: 'high',
    incident_status: 'resolved',
    final_justification: 'Les tests confirment une interruption réseau généralisée.',
    review_case: 'accepted'
  });
  assert.equal(final.status, 200);
  assert.equal(final.data.final_category, 'network');
  assert.equal(final.data.review_case, 'accepted');
  const resolvedIncident = await call('GET', `/api/incidents/${created.data.id}`);
  assert.equal(resolvedIncident.data.status, 'resolved');
  assert.equal(resolvedIncident.data.priority, 'high');

  await call('PUT', `/api/incidents/${created.data.id}`, incident({
    title: 'Titre modifié après analyse',
    description: 'Description modifiée après analyse'
  }));
  const unchanged = await call('GET', `/api/incidents/${created.data.id}/analyses/${analysisId}`);
  assert.equal(unchanged.status, 200);
  assert.equal(unchanged.data.context_snapshot.incident.description, 'Description initiale conservée dans le snapshot.');
  assert.equal(unchanged.data.initial_justification, 'Les symptômes initiaux concernent le réseau.');
  assert.equal(unchanged.data.final_justification, 'Les tests confirment une interruption réseau généralisée.');
});

test('décision finale : justification obligatoire et valeurs validées', async () => {
  const created = await call('POST', '/api/incidents', incident({ title: 'Décision invalide' }));
  const [analysisId] = await db('analyses').insert({
    incident_id: created.data.id,
    initial_category: 'software',
    initial_priority: 'medium',
    initial_justification: 'Choix provisoire.',
    context_snapshot_json: '{}',
    ai_status: 'succeeded',
    ai_category: 'software',
    ai_priority: 'medium',
    ai_justification: 'Suggestion cohérente.'
  });

  const invalid = await call('PUT', `/api/incidents/${created.data.id}/analyses/${analysisId}/final`, {
    final_category: 'magie',
    final_priority: '',
    incident_status: 'closed',
    final_justification: ''
  });
  assert.equal(invalid.status, 400);
  assert.ok(invalid.data.errors.final_category);
  assert.ok(invalid.data.errors.final_priority);
  assert.ok(invalid.data.errors.incident_status);
  assert.ok(invalid.data.errors.final_justification);
  const unchanged = await call('GET', `/api/incidents/${created.data.id}`);
  assert.equal(unchanged.data.status, 'new');
});

test('incident inexistant ou id invalide : 404', async () => {
  assert.equal((await call('GET', '/api/incidents/99999')).status, 404);
  assert.equal((await call('DELETE', '/api/incidents/abc')).status, 404);
  assert.equal((await call('PUT', '/api/incidents/99999', incident())).status, 404);
});
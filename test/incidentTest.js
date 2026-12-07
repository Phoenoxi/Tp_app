const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

// Base temporaire, définie AVANT de charger l'application.
const dbFile = path.join(os.tmpdir(), `ai-incident-inc-test-${process.pid}.db`);
process.env.DB_FILENAME = dbFile;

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

test('incident inexistant ou id invalide : 404', async () => {
  assert.equal((await call('GET', '/api/incidents/99999')).status, 404);
  assert.equal((await call('DELETE', '/api/incidents/abc')).status, 404);
  assert.equal((await call('PUT', '/api/incidents/99999', incident())).status, 404);
});
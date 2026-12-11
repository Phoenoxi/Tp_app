const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

// Base temporaire, définie AVANT de charger l'application.
const dbFile = path.join(os.tmpdir(), `ai-incident-dash-test-${process.pid}.db`);
process.env.DB_FILENAME = dbFile;

const db = require('../src/db');
const app = require('../src/app');

let server, base;
const stats = async () => {
  const res = await fetch(`${base}/api/dashboard`);
  assert.equal(res.status, 200);
  return res.json();
};
const count = (list, code) => list.find((i) => i.code === code).count;

before(async () => {
  await db.migrate.latest({ directory: path.join(__dirname, '..', 'migrations') });
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  server.close();
  await db.destroy();
  fs.rmSync(dbFile, { force: true });
});

test('base vide : tout à zéro, aucun taux calculé', async () => {
  const s = await stats();
  assert.equal(s.incidents.total, 0);
  assert.equal(s.incidents.archived, 0);
  assert.equal(s.analyses.performed, 0);
  assert.equal(s.agreement.category.rate, null);
  assert.equal(s.agreement.priority.rate, null);
  assert.equal(s.agreement.full.rate, null);
  // Tous les codes sont présents, même à 0
  assert.equal(s.incidents.by_status.length, 3);
  assert.equal(s.incidents.by_category.length, 6);
  assert.equal(s.incidents.by_priority.length, 3);
});

test('la page du tableau de bord est servie', async () => {
  const res = await fetch(`${base}/dashboard`);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Tableau de bord/);
});

async function seedScenario() {
  const [eq] = await db('equipment').insert({ name: 'E1', type: 'Serveur', ip_address: '192.0.2.1', operating_system: 'Debian', location: 'Lab' });
  const inc = async (status, category, priority, archived_at = null) =>
    (await db('incidents').insert({ equipment_id: eq, title: 't', description: 'd', incident_date: '2026-12-01', category, priority, status, archived_at }))[0];
  const i1 = await inc('new', 'network', 'high');
  const i2 = await inc('new', 'network', 'low');
  const i3 = await inc('investigating', 'software', 'medium');
  const i4 = await inc('resolved', 'hardware', 'medium');
  const i5 = await inc('resolved', 'security', 'high', '2026-12-05T00:00:00.000Z'); // archivé

  const ana = (incident_id, ai_status, init, ai, extra = {}) =>
    db('analyses').insert({
      incident_id, ai_status, initial_category: init[0], initial_priority: init[1], initial_justification: 'j', context_snapshot_json: '{}',
      ai_category: ai ? ai[0] : null, ai_priority: ai ? ai[1] : null, ...extra
    });
  await ana(i1, 'succeeded', ['network', 'high'], ['network', 'high'], { final_category: 'security', final_priority: 'low', final_justification: 'x' }); // accord complet
  await ana(i3, 'succeeded', ['software', 'medium'], ['hardware', 'high']);   // 2 désaccords
  await ana(i5, 'succeeded', ['security', 'high'], ['security', 'low']);      // incident archivé : compté quand même
  await ana(i1, 'failed', ['network', 'high'], null);                         // exclue des accords
  await ana(i2, 'pending', ['network', 'low'], null);                         // exclue des accords
  await ana(i1, 'succeeded', ['network', 'low'], ['database', 'low']);        // catégorie ≠, priorité =
  await ana(i4, 'succeeded', ['hardware', 'medium'], ['hardware', 'medium']); // accord complet
  return { i1 };
}

test('statistiques des incidents : seuls les incidents actifs sont comptés', async () => {
  const { i1 } = await seedScenario();
  globalThis.__i1 = i1;
  const { incidents } = await stats();
  assert.equal(incidents.total, 4);
  assert.equal(incidents.archived, 1);
  assert.equal(count(incidents.by_status, 'new'), 2);
  assert.equal(count(incidents.by_status, 'investigating'), 1);
  assert.equal(count(incidents.by_status, 'resolved'), 1); // l'incident archivé est exclu
  assert.equal(count(incidents.by_category, 'network'), 2);
  assert.equal(count(incidents.by_category, 'security'), 0); // idem
  assert.equal(count(incidents.by_priority, 'high'), 1);
  assert.equal(count(incidents.by_priority, 'medium'), 2);
  assert.equal(count(incidents.by_priority, 'low'), 1);
  assert.equal(incidents.total, incidents.by_status.reduce((s, x) => s + x.count, 0));
});

test('statistiques des analyses : réussies, échouées, en cours', async () => {
  const { analyses } = await stats();
  assert.equal(analyses.performed, 5);
  assert.equal(analyses.failed, 1);
  assert.equal(analyses.pending, 1);
  assert.equal(analyses.total_recorded, 7);
});

test('accords et désaccords calculés séparément sur les analyses réussies', async () => {
  const { agreement } = await stats();
  assert.deepEqual(agreement.category, { agree: 3, disagree: 2, compared: 5, rate: 60 });
  assert.deepEqual(agreement.priority, { agree: 3, disagree: 2, compared: 5, rate: 60 });
  assert.deepEqual(agreement.full, { agree: 2, disagree: 3, compared: 5, rate: 40 });
});

test('les indicateurs ne changent pas si l’incident est modifié ou si une décision finale existe', async () => {
  const before = (await stats()).agreement;
  await db('incidents').where({ id: globalThis.__i1 }).update({ category: 'other', priority: 'low' });
  const after_ = (await stats()).agreement;
  assert.deepEqual(after_, before);
});
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

// La base temporaire doit être définie AVANT de charger l'application.
const dbFile = path.join(os.tmpdir(), `ai-incident-test-${process.pid}.db`);
process.env.DB_FILENAME = dbFile;

const db = require('../src/db');
const app = require('../src/app');

let server, base;
const valid = {
  name: 'Lab-TEST-01', type: 'Serveur', ip_address: '192.0.2.99',
  operating_system: 'Debian 12', location: 'Laboratoire Test'
};
const call = async (method, url, body) => {
  const res = await fetch(base + url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
};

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

test('création valide puis lecture', async () => {
  const created = await call('POST', '/api/equipment', valid);
  assert.equal(created.status, 201);
  const got = await call('GET', `/api/equipment/${created.data.id}`);
  assert.equal(got.data.name, valid.name);
});

test('création refusée : champs vides', async () => {
  const res = await call('POST', '/api/equipment', { name: '  ' });
  assert.equal(res.status, 400);
  for (const f of ['name', 'type', 'ip_address', 'operating_system', 'location']) assert.ok(res.data.errors[f], f);
});

test('création refusée : adresse IP invalide', async () => {
  const res = await call('POST', '/api/equipment', { ...valid, ip_address: '999.1.1.1' });
  assert.equal(res.status, 400);
  assert.ok(res.data.errors.ip_address);
});

test('IPv6 acceptée', async () => {
  const res = await call('POST', '/api/equipment', { ...valid, name: 'Lab-V6', ip_address: '2001:db8::1' });
  assert.equal(res.status, 201);
});

test('recherche et filtre par type', async () => {
  await call('POST', '/api/equipment', { ...valid, name: 'Poste-X', type: 'Poste de travail', ip_address: '192.0.2.50' });
  const byText = await call('GET', '/api/equipment?q=Poste-X');
  assert.equal(byText.data.length, 1);
  const byType = await call('GET', '/api/equipment?type=Poste%20de%20travail');
  assert.ok(byType.data.every((e) => e.type === 'Poste de travail'));
});

test('modification', async () => {
  const { data } = await call('POST', '/api/equipment', { ...valid, name: 'A-modifier', ip_address: '192.0.2.60' });
  const res = await call('PUT', `/api/equipment/${data.id}`, { ...valid, name: 'Modifié', ip_address: '192.0.2.60' });
  assert.equal(res.status, 200);
  assert.equal(res.data.name, 'Modifié');
  const bad = await call('PUT', `/api/equipment/${data.id}`, { ...valid, location: '' });
  assert.equal(bad.status, 400);
});

test('suppression d’un équipement sans incident', async () => {
  const { data } = await call('POST', '/api/equipment', { ...valid, name: 'A-supprimer', ip_address: '192.0.2.70' });
  assert.equal((await call('DELETE', `/api/equipment/${data.id}`)).status, 204);
  assert.equal((await call('GET', `/api/equipment/${data.id}`)).status, 404);
});

test('suppression BLOQUÉE si un incident référence l’équipement', async () => {
  const { data } = await call('POST', '/api/equipment', { ...valid, name: 'Référencé', ip_address: '192.0.2.80' });
  await db('incidents').insert({
    equipment_id: data.id, title: 'Test', description: 'Test', incident_date: '2026-12-01',
    category: 'network', priority: 'low', status: 'new'
  });
  const res = await call('DELETE', `/api/equipment/${data.id}`);
  assert.equal(res.status, 409);
  assert.match(res.data.message, /ne peut pas être supprimé/);
  assert.equal((await call('GET', `/api/equipment/${data.id}`)).status, 200);
});

test('équipement inexistant ou id invalide : 404', async () => {
  assert.equal((await call('GET', '/api/equipment/99999')).status, 404);
  assert.equal((await call('DELETE', '/api/equipment/abc')).status, 404);
});
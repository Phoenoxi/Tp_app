const net = require('node:net');
const db = require('../db');

const FIELDS = {
  name: 'Le nom',
  type: 'Le type',
  ip_address: 'L’adresse IP',
  operating_system: 'Le système d’exploitation',
  location: 'La localisation'
};
const MAX_LENGTH = 120;

class ValidationError extends Error {
  constructor(errors) {
    super('Données invalides');
    this.errors = errors;
  }
}
class NotFoundError extends Error {
  constructor() {
    super('Équipement introuvable.');
  }
}
class EquipmentInUseError extends Error {
  constructor(count) {
    super(
      `Cet équipement ne peut pas être supprimé : il est référencé par ${count} incident(s). ` +
        'Supprimez ou réaffectez ces incidents avant de réessayer.'
    );
    this.count = count;
  }
}

function validate(input) {
  const errors = {};
  const data = {};
  for (const [field, label] of Object.entries(FIELDS)) {
    const raw = input && typeof input[field] === 'string' ? input[field].trim() : '';
    if (!raw) errors[field] = `${label} est obligatoire.`;
    else if (raw.length > MAX_LENGTH) errors[field] = `${label} ne doit pas dépasser ${MAX_LENGTH} caractères.`;
    else data[field] = raw;
  }
  if (data.ip_address && !net.isIP(data.ip_address)) {
    errors.ip_address = 'L’adresse IP doit être une adresse IPv4 ou IPv6 valide.';
  }
  if (Object.keys(errors).length) throw new ValidationError(errors);
  return data;
}

function parseId(id) {
  if (!/^\d+$/.test(String(id))) throw new NotFoundError();
  return Number(id);
}

async function list({ search, type } = {}) {
  const query = db('equipment')
    .leftJoin('incidents', 'incidents.equipment_id', 'equipment.id')
    .select('equipment.*')
    .count({ incident_count: 'incidents.id' })
    .groupBy('equipment.id')
    .orderBy('equipment.name');

  if (type) query.where('equipment.type', type);
  if (search && search.trim()) {
    const like = `%${search.trim()}%`;
    query.where((b) => {
      for (const col of ['name', 'type', 'ip_address', 'operating_system', 'location']) {
        b.orWhere(`equipment.${col}`, 'like', like);
      }
    });
  }
  return query;
}

async function listTypes() {
  const rows = await db('equipment').distinct('type').orderBy('type');
  return rows.map((r) => r.type);
}

async function getById(id) {
  const row = await db('equipment').where({ id: parseId(id) }).first();
  if (!row) throw new NotFoundError();
  return row;
}

async function create(input) {
  const data = validate(input);
  const [id] = await db('equipment').insert(data);
  return getById(id);
}

async function update(id, input) {
  const current = await getById(id);
  const data = validate(input);
  await db('equipment')
    .where({ id: current.id })
    .update({ ...data, updated_at: new Date().toISOString() });
  return getById(current.id);
}

async function remove(id) {
  const current = await getById(id);
  const [{ count }] = await db('incidents').where({ equipment_id: current.id }).count({ count: '*' });
  if (Number(count) > 0) throw new EquipmentInUseError(Number(count));
  try {
    await db('equipment').where({ id: current.id }).del();
  } catch (err) {
    // Filet de sécurité : la clé étrangère RESTRICT a refusé la suppression.
    if (String(err.code).startsWith('SQLITE_CONSTRAINT')) throw new EquipmentInUseError(1);
    throw err;
  }
}

module.exports = {
  list, listTypes, getById, create, update, remove,
  ValidationError, NotFoundError, EquipmentInUseError
};
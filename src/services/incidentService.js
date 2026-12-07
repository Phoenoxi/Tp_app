const db = require('../db');
const { CATEGORIES, PRIORITIES, STATUSES, codes } = require('../constants');

class ValidationError extends Error {
  constructor(errors) { super('Données invalides'); this.errors = errors; }
}
class NotFoundError extends Error {
  constructor() { super('Incident introuvable.'); }
}
class ConflictError extends Error {}

const MAX_TITLE = 150;
const MAX_DESCRIPTION = 2000;

function parseId(id) {
  if (!/^\d+$/.test(String(id))) throw new NotFoundError();
  return Number(id);
}

function isRealIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// Validation complète côté serveur (le formulaire du navigateur n'est qu'un confort).
async function validate(input = {}) {
  const errors = {};
  const data = {};
  const text = (f) => (typeof input[f] === 'string' ? input[f].trim() : '');

  const title = text('title');
  if (!title) errors.title = 'Le titre est obligatoire.';
  else if (title.length > MAX_TITLE) errors.title = `Le titre ne doit pas dépasser ${MAX_TITLE} caractères.`;
  else data.title = title;

  const description = text('description');
  if (!description) errors.description = 'La description est obligatoire.';
  else if (description.length > MAX_DESCRIPTION) errors.description = `La description ne doit pas dépasser ${MAX_DESCRIPTION} caractères.`;
  else data.description = description;

  const date = text('incident_date');
  if (!date) errors.incident_date = 'La date est obligatoire.';
  else if (!isRealIsoDate(date)) errors.incident_date = 'La date doit être valide, au format AAAA-MM-JJ.';
  else data.incident_date = date;

  const rawEq = String(input.equipment_id ?? '').trim();
  if (!rawEq) errors.equipment_id = 'L’équipement est obligatoire.';
  else if (!/^\d+$/.test(rawEq)) errors.equipment_id = 'L’équipement choisi est invalide.';
  else {
    const equipment = await db('equipment').where({ id: Number(rawEq) }).first();
    if (!equipment) errors.equipment_id = 'L’équipement choisi n’existe pas.';
    else data.equipment_id = equipment.id;
  }

  for (const [field, label, list] of [
    ['category', 'La catégorie', CATEGORIES],
    ['priority', 'La priorité', PRIORITIES],
    ['status', 'Le statut', STATUSES]
  ]) {
    const v = text(field);
    if (!v) errors[field] = `${label} est obligatoire.`;
    else if (!codes(list).includes(v)) errors[field] = `${label} choisi(e) n’est pas une valeur autorisée.`;
    else data[field] = v;
  }

  if (Object.keys(errors).length) throw new ValidationError(errors);
  return data;
}

// Requête de base : incident + équipement + nombre d'analyses.
function baseQuery() {
  return db('incidents')
    .join('equipment', 'equipment.id', 'incidents.equipment_id')
    .leftJoin('analyses', 'analyses.incident_id', 'incidents.id')
    .select(
      'incidents.*',
      'equipment.name as equipment_name',
      'equipment.type as equipment_type',
      'equipment.ip_address as equipment_ip_address'
    )
    .count({ analysis_count: 'analyses.id' })
    .groupBy('incidents.id');
}

async function list(filters = {}) {
  const query = baseQuery().orderBy([
    { column: 'incidents.incident_date', order: 'desc' },
    { column: 'incidents.id', order: 'desc' }
  ]);

  const errors = {};
  const enums = { status: STATUSES, priority: PRIORITIES, category: CATEGORIES };
  for (const [field, list_] of Object.entries(enums)) {
    const v = filters[field];
    if (!v) continue;
    if (!codes(list_).includes(v)) errors[field] = 'Valeur de filtre invalide.';
    else query.where(`incidents.${field}`, v);
  }
  if (filters.equipment_id) {
    if (!/^\d+$/.test(String(filters.equipment_id))) errors.equipment_id = 'Valeur de filtre invalide.';
    else query.where('incidents.equipment_id', Number(filters.equipment_id));
  }
  if (filters.q && filters.q.trim()) {
    const like = `%${filters.q.trim()}%`;
    query.where((b) => b.where('incidents.title', 'like', like).orWhere('incidents.description', 'like', like));
  }
  // Par défaut, seuls les incidents actifs sont listés (règle d'archivage).
  const view = filters.archived || 'active';
  if (!['active', 'archived', 'all'].includes(view)) errors.archived = 'Valeur de filtre invalide.';
  else if (view === 'active') query.whereNull('incidents.archived_at');
  else if (view === 'archived') query.whereNotNull('incidents.archived_at');

  if (Object.keys(errors).length) throw new ValidationError(errors);
  return query;
}

async function getById(id) {
  const row = await baseQuery().where('incidents.id', parseId(id)).first();
  if (!row) throw new NotFoundError();
  return row;
}

async function create(input) {
  const data = await validate(input);
  const [id] = await db('incidents').insert(data);
  return getById(id);
}

async function update(id, input) {
  const current = await getById(id);
  if (current.archived_at) throw new ConflictError('Cet incident est archivé : il est en lecture seule. Restaurez-le pour le modifier.');
  const data = await validate(input);
  await db('incidents').where({ id: current.id }).update({ ...data, updated_at: new Date().toISOString() });
  return getById(current.id);
}

// Règle WI-03 : sans analyse → suppression physique; avec analyse → archivage.
async function remove(id) {
  const current = await getById(id);
  if (Number(current.analysis_count) > 0) {
    if (current.archived_at) throw new ConflictError('Cet incident est déjà archivé.');
    const now = new Date().toISOString();
    await db('incidents').where({ id: current.id }).update({ archived_at: now, updated_at: now });
    return {
      action: 'archived',
      message: `L’incident « ${current.title} » possède un historique d’analyse : il a été archivé (lecture seule) au lieu d’être supprimé.`
    };
  }
  await db('incidents').where({ id: current.id }).del();
  return { action: 'deleted', message: `L’incident « ${current.title} » a été supprimé.` };
}

async function restore(id) {
  const current = await getById(id);
  if (!current.archived_at) throw new ConflictError('Cet incident n’est pas archivé.');
  await db('incidents').where({ id: current.id }).update({ archived_at: null, updated_at: new Date().toISOString() });
  return getById(current.id);
}

module.exports = { list, getById, create, update, remove, restore, ValidationError, NotFoundError, ConflictError };
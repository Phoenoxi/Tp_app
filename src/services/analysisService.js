const db = require('../db');
const aiService = require('./aiService');
const incidentService = require('./incidentService');
const { CATEGORIES, PRIORITIES, STATUSES, codes } = require('../constants');

class AnalysisValidationError extends Error {
  constructor(errors) {
    super('Les données de l’analyse sont invalides.');
    this.errors = errors;
  }
}

function parseId(id) {
  if (!/^\d+$/.test(String(id))) throw new incidentService.NotFoundError();
  return Number(id);
}

function validateInput(input = {}) {
  const errors = {};
  const initial_category = typeof input.initial_category === 'string' ? input.initial_category.trim() : '';
  const initial_priority = typeof input.initial_priority === 'string' ? input.initial_priority.trim() : '';
  const initial_justification = typeof input.initial_justification === 'string' ? input.initial_justification.trim() : '';

  if (!initial_category) errors.initial_category = 'La catégorie initiale est obligatoire.';
  else if (!codes(CATEGORIES).includes(initial_category)) errors.initial_category = 'La catégorie initiale est invalide.';

  if (!initial_priority) errors.initial_priority = 'La priorité initiale est obligatoire.';
  else if (!codes(PRIORITIES).includes(initial_priority)) errors.initial_priority = 'La priorité initiale est invalide.';

  if (!initial_justification) errors.initial_justification = 'La justification initiale est obligatoire.';
  else if (initial_justification.length > 2000) errors.initial_justification = 'La justification ne doit pas dépasser 2000 caractères.';

  if (Object.keys(errors).length) throw new AnalysisValidationError(errors);
  return { initial_category, initial_priority, initial_justification };
}

function validateFinalInput(input = {}) {
  const errors = {};
  const final_category = typeof input.final_category === 'string' ? input.final_category.trim() : '';
  const final_priority = typeof input.final_priority === 'string' ? input.final_priority.trim() : '';
  const incident_status = typeof input.incident_status === 'string' ? input.incident_status.trim() : '';
  const final_justification = typeof input.final_justification === 'string' ? input.final_justification.trim() : '';
  const review_case = typeof input.review_case === 'string' ? input.review_case.trim() : '';

  if (!final_category) errors.final_category = 'La décision finale de catégorie est obligatoire.';
  else if (!codes(CATEGORIES).includes(final_category)) errors.final_category = 'La catégorie finale est invalide.';

  if (!final_priority) errors.final_priority = 'La décision finale de priorité est obligatoire.';
  else if (!codes(PRIORITIES).includes(final_priority)) errors.final_priority = 'La priorité finale est invalide.';

  if (!incident_status) errors.incident_status = 'Le statut de l’incident est obligatoire.';
  else if (!codes(STATUSES).includes(incident_status)) errors.incident_status = 'Le statut de l’incident est invalide.';

  if (!final_justification) errors.final_justification = 'La justification finale est obligatoire.';
  else if (final_justification.length > 2000) errors.final_justification = 'La justification finale ne doit pas dépasser 2000 caractères.';

  if (review_case && !['accepted', 'corrected', 'uncertain'].includes(review_case)) {
    errors.review_case = 'Le cas de revue est invalide.';
  }

  if (Object.keys(errors).length) throw new AnalysisValidationError(errors);
  return { final_category, final_priority, incident_status, final_justification, review_case: review_case || null };
}

async function getIncidentForAnalysis(id) {
  const incident = await incidentService.getById(id);
  if (incident.archived_at) {
    throw new incidentService.ConflictError('Cet incident est archivé : il est en lecture seule.');
  }
  return incident;
}

function buildSnapshot(incident) {
  return {
    incident: {
      title: incident.title,
      description: incident.description,
      incident_date: incident.incident_date,
      category: incident.category,
      priority: incident.priority,
      status: incident.status
    },
    equipment: {
      name: incident.equipment_name,
      type: incident.equipment_type,
      ip_address: incident.equipment_ip_address
    }
  };
}

async function create(incidentId, input) {
  const id = parseId(incidentId);
  const incident = await getIncidentForAnalysis(id);
  const initial = validateInput(input);
  const snapshot = buildSnapshot(incident);
  const performedAt = new Date().toISOString();

  const [analysisId] = await db('analyses').insert({
    incident_id: id,
    performed_at: performedAt,
    initial_category: initial.initial_category,
    initial_priority: initial.initial_priority,
    initial_justification: initial.initial_justification,
    context_snapshot_json: JSON.stringify(snapshot),
    ai_status: 'pending'
  });

  try {
    const result = await aiService.analyze(snapshot);
    const aiResponse = result.response;
    await db('analyses').where({ id: analysisId }).update({
      ai_status: 'succeeded',
      ai_category: aiResponse.category,
      ai_priority: aiResponse.priority,
      ai_causes_json: JSON.stringify(aiResponse.possible_causes),
      ai_checks_json: JSON.stringify(aiResponse.recommended_checks),
      ai_justification: aiResponse.justification,
      ai_response_json: JSON.stringify({ ...aiResponse, provider: 'ollama', model: result.providerModel })
    });
    return { ...await getById(analysisId), source: 'ollama' };
  } catch (err) {
    let fallback = null;
    let errorMessage = err instanceof aiService.AiUnavailableError
      ? err.message
      : 'Une erreur inattendue a empêché l’analyse IA.';

    try {
      fallback = aiService.getFallback();
    } catch {
      // Le mode dégradé reste une erreur claire si son fichier est absent ou invalide.
    }

    await db('analyses').where({ id: analysisId }).update({
      ai_status: 'failed',
      ai_category: null,
      ai_priority: null,
      ai_causes_json: null,
      ai_checks_json: null,
      ai_justification: null,
      ai_response_json: fallback ? JSON.stringify(fallback) : null
    });

    const analysis = await getById(analysisId);
    const error = new aiService.AiUnavailableError(errorMessage);
    error.analysis = analysis;
    error.fallback = fallback;
    throw error;
  }
}

async function getById(id) {
  const row = await db('analyses').where({ id: parseId(id) }).first();
  if (!row) throw new incidentService.NotFoundError();
  return parseRow(row);
}

async function setFinalDecision(incidentId, analysisId, input) {
  const incident = await getIncidentForAnalysis(parseId(incidentId));
  const analysis = await getById(parseId(analysisId));
  if (analysis.incident_id !== incident.id) throw new incidentService.NotFoundError();
  if (analysis.ai_status !== 'succeeded') {
    throw new incidentService.ConflictError('Une décision finale ne peut être enregistrée qu’après une réponse IA réussie.');
  }
  if (analysis.final_category && analysis.final_priority && analysis.final_justification) {
    throw new incidentService.ConflictError('Cette analyse possède déjà une décision finale.');
  }

  const final = validateFinalInput(input);
  const updatedAt = new Date().toISOString();
  const { incident_status, ...decision } = final;
  await db.transaction(async (trx) => {
    await trx('analyses').where({ id: analysis.id }).update(decision);
    await trx('incidents').where({ id: incident.id }).update({
      status: incident_status,
      priority: final.final_priority,
      updated_at: updatedAt
    });
  });
  return getById(analysis.id);
}

async function listByIncident(incidentId) {
  const id = parseId(incidentId);
  await incidentService.getById(id);
  const rows = await db('analyses').where({ incident_id: id }).orderBy('performed_at', 'desc');
  return rows.map(parseRow);
}

function parseRow(row) {
  const parseJson = (value) => {
    if (!value) return null;
    try { return JSON.parse(value); } catch { return null; }
  };
  const result = {
    ...row,
    context_snapshot: parseJson(row.context_snapshot_json),
    ai_causes: parseJson(row.ai_causes_json),
    ai_checks: parseJson(row.ai_checks_json),
    ai_response: parseJson(row.ai_response_json)
  };
  result.category_agreement = Boolean(row.ai_category && row.initial_category === row.ai_category);
  result.priority_agreement = Boolean(row.ai_priority && row.initial_priority === row.ai_priority);
  result.full_agreement = result.category_agreement && result.priority_agreement;
  return result;
}

module.exports = {
  create,
  getById,
  listByIncident,
  setFinalDecision,
  AnalysisValidationError
};

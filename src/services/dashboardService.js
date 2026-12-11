const db = require('../db');
const { CATEGORIES, PRIORITIES, STATUSES } = require('../constants');

const num = (v) => Number(v || 0);
// Pourcentage entier, ou null s'il n'y a rien à comparer.
const percent = (part, whole) => (whole > 0 ? Math.round((part * 100) / whole) : null);

// Répartition des incidents ACTIFS (non archivés) pour une colonne donnée.
// Tous les codes autorisés sont retournés, même avec un compte de 0.
async function distribution(column, list) {
  const rows = await db('incidents').whereNull('archived_at').select(column).count({ count: '*' }).groupBy(column);
  const counts = new Map(rows.map((r) => [r[column], num(r.count)]));
  return list.map(({ code, label }) => ({ code, label, count: counts.get(code) || 0 }));
}

async function incidentStats() {
  const [by_status, by_category, by_priority] = await Promise.all([
    distribution('status', STATUSES),
    distribution('category', CATEGORIES),
    distribution('priority', PRIORITIES)
  ]);
  const [{ archived }] = await db('incidents').whereNotNull('archived_at').count({ archived: '*' });
  return {
    // Le total compte les incidents actifs : il est égal à nouveaux + en analyse + résolus.
    total: by_status.reduce((sum, s) => sum + s.count, 0),
    archived: num(archived),
    by_status,
    by_category,
    by_priority
  };
}

// Les analyses (et leurs accords) restent comptées même si l'incident est archivé.
async function analysisStats() {
  const rows = await db('analyses').select('ai_status').count({ count: '*' }).groupBy('ai_status');
  const byStatus = Object.fromEntries(rows.map((r) => [r.ai_status, num(r.count)]));
  const performed = byStatus.succeeded || 0;
  const failed = byStatus.failed || 0;
  const pending = byStatus.pending || 0;
  return { performed, failed, pending, total_recorded: performed + failed + pending };
}

// Accords : on compare le choix INITIAL du technicien à la suggestion de l'IA,
// uniquement sur les analyses réussies. Le choix final n'est jamais utilisé.
async function agreementStats() {
  const r = await db('analyses')
    .where('ai_status', 'succeeded')
    .select(
      db.raw('COUNT(*) AS compared'),
      db.raw('SUM(CASE WHEN ai_category IS NOT NULL AND initial_category = ai_category THEN 1 ELSE 0 END) AS category_agree'),
      db.raw('SUM(CASE WHEN ai_category IS NOT NULL AND initial_category <> ai_category THEN 1 ELSE 0 END) AS category_disagree'),
      db.raw('SUM(CASE WHEN ai_priority IS NOT NULL AND initial_priority = ai_priority THEN 1 ELSE 0 END) AS priority_agree'),
      db.raw('SUM(CASE WHEN ai_priority IS NOT NULL AND initial_priority <> ai_priority THEN 1 ELSE 0 END) AS priority_disagree'),
      db.raw(`SUM(CASE WHEN ai_category IS NOT NULL AND ai_priority IS NOT NULL
                        AND initial_category = ai_category AND initial_priority = ai_priority THEN 1 ELSE 0 END) AS full_agree`)
    )
    .first();

  const indicator = (agree, disagree) => ({ agree, disagree, compared: agree + disagree, rate: percent(agree, agree + disagree) });
  const category = indicator(num(r.category_agree), num(r.category_disagree));
  const priority = indicator(num(r.priority_agree), num(r.priority_disagree));
  const fullAgree = num(r.full_agree);
  const fullCompared = num(r.compared);
  return {
    category,
    priority,
    // Accord complet : catégorie ET priorité identiques.
    full: { agree: fullAgree, disagree: fullCompared - fullAgree, compared: fullCompared, rate: percent(fullAgree, fullCompared) }
  };
}

async function getStats() {
  const [incidents, analyses, agreement] = await Promise.all([incidentStats(), analysisStats(), agreementStats()]);
  return { generated_at: new Date().toISOString(), incidents, analyses, agreement };
}

module.exports = { getStats };
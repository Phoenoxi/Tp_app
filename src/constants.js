// Valeurs autorisées (WI-03) : codes stables en anglais, libellés français pour l'interface.
const CATEGORIES = [
  { code: 'network', label: 'Réseau' },
  { code: 'hardware', label: 'Matériel' },
  { code: 'software', label: 'Logiciel' },
  { code: 'security', label: 'Sécurité' },
  { code: 'database', label: 'Base de données' },
  { code: 'other', label: 'Autre' }
];
const PRIORITIES = [
  { code: 'low', label: 'Faible' },
  { code: 'medium', label: 'Moyenne' },
  { code: 'high', label: 'Haute' }
];
const STATUSES = [
  { code: 'new', label: 'Nouveau' },
  { code: 'investigating', label: 'En analyse' },
  { code: 'resolved', label: 'Résolu' }
];
const codes = (list) => list.map((x) => x.code);

module.exports = { CATEGORIES, PRIORITIES, STATUSES, codes };
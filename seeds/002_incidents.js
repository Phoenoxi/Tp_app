const incidents = [
  {
    id: 1,
    equipment_id: 1,
    title: 'Serveur inaccessible',
    description: 'Le serveur de laboratoire ne répond plus aux requêtes réseau.',
    incident_date: '2026-11-18',
    category: 'network',
    priority: 'high',
    status: 'investigating'
  },
  {
    id: 2,
    equipment_id: 2,
    title: 'Connexion intermittente au poste',
    description: 'Le poste perd la connexion au réseau pendant quelques minutes.',
    incident_date: '2026-11-19',
    category: 'network',
    priority: 'medium',
    status: 'new'
  },
  {
    id: 3,
    equipment_id: 1,
    title: 'Espace disque presque épuisé',
    description: 'La partition de données du serveur approche de sa capacité maximale.',
    incident_date: '2026-11-20',
    category: 'hardware',
    priority: 'medium',
    status: 'investigating'
  },
  {
    id: 4,
    equipment_id: 5,
    title: 'Échec de connexion à l’application',
    description: 'Plusieurs utilisateurs ne peuvent pas ouvrir une session dans l’application.',
    incident_date: '2026-11-21',
    category: 'software',
    priority: 'medium',
    status: 'new'
  },
  {
    id: 5,
    equipment_id: 1,
    title: 'Tentatives de connexion inhabituelles',
    description: 'Le journal du serveur contient plusieurs tentatives de connexion inattendues.',
    incident_date: '2026-11-22',
    category: 'security',
    priority: 'high',
    status: 'investigating'
  },
  {
    id: 6,
    equipment_id: 3,
    title: 'Requêtes de base de données lentes',
    description: 'Les recherches dans la base de laboratoire prennent plus de temps que prévu.',
    incident_date: '2026-11-23',
    category: 'database',
    priority: 'medium',
    status: 'investigating'
  },
  {
    id: 7,
    equipment_id: 2,
    title: 'Périphérique non détecté',
    description: 'Un périphérique branché au poste de travail n’est pas reconnu.',
    incident_date: '2026-11-24',
    category: 'hardware',
    priority: 'low',
    status: 'new'
  },
  {
    id: 8,
    equipment_id: 4,
    title: 'Latence réseau élevée',
    description: 'La latence augmente entre les postes et le réseau du laboratoire.',
    incident_date: '2026-11-25',
    category: 'network',
    priority: 'medium',
    status: 'resolved'
  },
  {
    id: 9,
    equipment_id: 6,
    title: 'Mise à jour logicielle interrompue',
    description: 'Une mise à jour du poste s’est arrêtée avant sa fin.',
    incident_date: '2026-11-26',
    category: 'software',
    priority: 'low',
    status: 'new'
  },
  {
    id: 10,
    equipment_id: 8,
    title: 'Avertissement de sauvegarde',
    description: 'La dernière sauvegarde de la base de données a généré un avertissement.',
    incident_date: '2026-11-27',
    category: 'database',
    priority: 'high',
    status: 'investigating'
  },
  {
    id: 11,
    equipment_id: 5,
    title: 'Service applicatif arrêté',
    description: 'Le service applicatif s’est arrêté puis a été redémarré par le technicien.',
    incident_date: '2026-11-28',
    category: 'software',
    priority: 'high',
    status: 'resolved'
  },
  {
    id: 12,
    equipment_id: 2,
    title: 'Température élevée du poste',
    description: 'Le poste chauffe davantage que d’habitude lors des tâches courantes.',
    incident_date: '2026-11-29',
    category: 'hardware',
    priority: 'medium',
    status: 'resolved'
  },
  {
    id: 13,
    equipment_id: 4,
    title: 'Accès bloqué par une règle réseau',
    description: 'Une règle de filtrage empêche l’accès à une ressource de test.',
    incident_date: '2026-11-30',
    category: 'network',
    priority: 'high',
    status: 'new'
  },
  {
    id: 14,
    equipment_id: 7,
    title: 'Certificat bientôt expiré',
    description: 'Un certificat de test doit être renouvelé prochainement.',
    incident_date: '2026-12-01',
    category: 'security',
    priority: 'low',
    status: 'investigating'
  },
  {
    id: 15,
    equipment_id: 6,
    title: 'Accès distant indisponible',
    description: 'La connexion distante au poste échoue depuis le réseau du laboratoire.',
    incident_date: '2026-12-02',
    category: 'other',
    priority: 'low',
    status: 'resolved'
  }
];

exports.seed = function (knex) {
  return knex('incidents').insert(incidents).onConflict('id').merge();
};

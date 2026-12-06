const analyses = [
  {
    id: 1,
    incident_id: 1,
    performed_at: '2026-11-18T14:30:00.000Z',
    initial_category: 'network',
    initial_priority: 'high',
    initial_justification: 'Le serveur est inaccessible et plusieurs postes sont touchés.',
    context_snapshot_json: JSON.stringify({
      incident: {
        title: 'Serveur inaccessible',
        description: 'Le serveur de laboratoire ne répond plus aux requêtes réseau.',
        incident_date: '2026-11-18',
        category: 'network',
        priority: 'high'
      },
      equipment: {
        name: 'Lab-SRV-01',
        type: 'Serveur',
        ip_address: '192.0.2.10',
        operating_system: 'Ubuntu Server 24.04',
        location: 'Laboratoire Montréal'
      },
      scenario_data: 'Données fictives de démonstration.'
    }),
    ai_status: 'succeeded',
    ai_category: 'network',
    ai_priority: 'high',
    ai_causes_json: JSON.stringify([
      'Interruption du lien réseau',
      'Service réseau arrêté',
      'Règle de filtrage incorrecte'
    ]),
    ai_checks_json: JSON.stringify([
      'Vérifier la connectivité depuis un autre poste',
      'Examiner l’état du service réseau',
      'Consulter les journaux du pare-feu'
    ]),
    ai_justification: 'L’inaccessibilité observée suggère d’abord un problème réseau ou de service.',
    ai_response_json: JSON.stringify({
      category: 'network',
      priority: 'high',
      possible_causes: [
        'Interruption du lien réseau',
        'Service réseau arrêté',
        'Règle de filtrage incorrecte'
      ],
      recommended_checks: [
        'Vérifier la connectivité depuis un autre poste',
        'Examiner l’état du service réseau',
        'Consulter les journaux du pare-feu'
      ],
      justification: 'L’inaccessibilité observée suggère d’abord un problème réseau ou de service.'
    }),
    final_category: 'network',
    final_priority: 'high',
    final_justification: 'Les tests de connectivité confirment l’interruption réseau.',
    review_case: 'accepted'
  },
  {
    id: 2,
    incident_id: 4,
    performed_at: '2026-11-21T15:00:00.000Z',
    initial_category: 'software',
    initial_priority: 'medium',
    initial_justification: 'Le problème semble limité à l’application, sans arrêt général.',
    context_snapshot_json: JSON.stringify({
      incident: {
        title: 'Échec de connexion à l’application',
        description: 'Plusieurs utilisateurs ne peuvent pas ouvrir une session dans l’application.',
        incident_date: '2026-11-21',
        category: 'software',
        priority: 'high'
      },
      equipment: {
        name: 'Lab-APP-01',
        type: 'Serveur applicatif',
        ip_address: '192.0.2.14',
        operating_system: 'Debian 12',
        location: 'Laboratoire Québec'
      },
      scenario_data: 'Données fictives de démonstration.'
    }),
    ai_status: 'succeeded',
    ai_category: 'hardware',
    ai_priority: 'high',
    ai_causes_json: JSON.stringify([
      'Service applicatif indisponible',
      'Problème de configuration',
      'Dépendance logicielle inaccessible'
    ]),
    ai_checks_json: JSON.stringify([
      'Vérifier l’état du service applicatif',
      'Consulter les journaux de connexion',
      'Tester la dépendance de base de données'
    ]),
    ai_justification: 'La panne simultanée de plusieurs sessions peut signaler une interruption plus large.',
    ai_response_json: JSON.stringify({
      category: 'hardware',
      priority: 'high',
      possible_causes: [
        'Service applicatif indisponible',
        'Problème de configuration',
        'Dépendance logicielle inaccessible'
      ],
      recommended_checks: [
        'Vérifier l’état du service applicatif',
        'Consulter les journaux de connexion',
        'Tester la dépendance de base de données'
      ],
      justification: 'La panne simultanée de plusieurs sessions peut signaler une interruption plus large.'
    }),
    final_category: 'software',
    final_priority: 'medium',
    final_justification: 'Les vérifications montrent que le service applicatif est en cause et que les autres services restent disponibles.',
    review_case: 'corrected'
  },
  {
    id: 3,
    incident_id: 6,
    performed_at: '2026-11-23T16:15:00.000Z',
    initial_category: 'database',
    initial_priority: 'medium',
    initial_justification: 'Les lenteurs touchent les requêtes de la base, mais leur portée reste à confirmer.',
    context_snapshot_json: JSON.stringify({
      incident: {
        title: 'Requêtes de base de données lentes',
        description: 'Les recherches dans la base de laboratoire prennent plus de temps que prévu.',
        incident_date: '2026-11-23',
        category: 'database',
        priority: 'medium'
      },
      equipment: {
        name: 'Lab-DB-01',
        type: 'Base de données',
        ip_address: '192.0.2.12',
        operating_system: 'Ubuntu Server 24.04',
        location: 'Laboratoire Montréal'
      },
      scenario_data: 'Données fictives de démonstration; mesures de performance non réelles.'
    }),
    ai_status: 'succeeded',
    ai_category: 'database',
    ai_priority: 'low',
    ai_causes_json: JSON.stringify([
      'Requête sans index adapté',
      'Charge temporaire élevée',
      'Ressource système limitée'
    ]),
    ai_checks_json: JSON.stringify([
      'Comparer les temps de réponse habituels',
      'Examiner le plan d’exécution des requêtes',
      'Vérifier les ressources utilisées par le serveur'
    ]),
    ai_justification: 'Les informations disponibles ne permettent pas de mesurer l’impact sur les utilisateurs.',
    ai_response_json: JSON.stringify({
      category: 'database',
      priority: 'low',
      possible_causes: [
        'Requête sans index adapté',
        'Charge temporaire élevée',
        'Ressource système limitée'
      ],
      recommended_checks: [
        'Comparer les temps de réponse habituels',
        'Examiner le plan d’exécution des requêtes',
        'Vérifier les ressources utilisées par le serveur'
      ],
      justification: 'Les informations disponibles ne permettent pas de mesurer l’impact sur les utilisateurs.'
    }),
    final_category: 'database',
    final_priority: 'medium',
    final_justification: 'Décision provisoire : mesurer les temps de réponse et l’impact avant de réduire la priorité.',
    review_case: 'uncertain'
  },
  {
    id: 4,
    incident_id: 13,
    performed_at: '2026-11-30T13:45:00.000Z',
    initial_category: 'network',
    initial_priority: 'high',
    initial_justification: 'La règle bloque une ressource utile à plusieurs tests.',
    context_snapshot_json: JSON.stringify({
      incident: {
        title: 'Accès bloqué par une règle réseau',
        description: 'Une règle de filtrage empêche l’accès à une ressource de test.',
        incident_date: '2026-11-30',
        category: 'network',
        priority: 'medium'
      },
      equipment: {
        name: 'Lab-NET-01',
        type: 'Équipement réseau',
        ip_address: '192.0.2.13',
        operating_system: 'FreeBSD',
        location: 'Laboratoire Montréal'
      },
      scenario_data: 'Données fictives de démonstration.'
    }),
    ai_status: 'succeeded',
    ai_category: 'security',
    ai_priority: 'high',
    ai_causes_json: JSON.stringify([
      'Règle de filtrage trop restrictive',
      'Mauvais groupe réseau',
      'Paramètre de sécurité modifié'
    ]),
    ai_checks_json: JSON.stringify([
      'Comparer la règle au besoin documenté',
      'Vérifier le groupe réseau de la ressource',
      'Examiner les changements récents de configuration'
    ]),
    ai_justification: 'Une règle de filtrage peut être liée à une politique de sécurité; vérifier son intention avant modification.',
    ai_response_json: JSON.stringify({
      category: 'security',
      priority: 'high',
      possible_causes: [
        'Règle de filtrage trop restrictive',
        'Mauvais groupe réseau',
        'Paramètre de sécurité modifié'
      ],
      recommended_checks: [
        'Comparer la règle au besoin documenté',
        'Vérifier le groupe réseau de la ressource',
        'Examiner les changements récents de configuration'
      ],
      justification: 'Une règle de filtrage peut être liée à une politique de sécurité; vérifier son intention avant modification.'
    }),
    final_category: 'network',
    final_priority: 'high',
    final_justification: 'Les journaux de test indiquent un blocage de connectivité; la priorité est conservée selon le périmètre touché.',
    review_case: null
  }
];

exports.seed = function (knex) {
  // These are fictional demonstration records, not real AI API results.
  return knex('analyses').insert(analyses).onConflict('id').merge();
};

# WI-03 — Modèle de données

## Conventions

- Les noms de tables et de colonnes sont en anglais; l’interface affiche les libellés français.
- Les clés primaires sont des identifiants entiers générés par SQLite.
- Les dates sont enregistrées au format ISO 8601.
- Les tableaux et objets JSON sont enregistrés dans des colonnes `TEXT` contenant du JSON valide.
- Les contraintes SQL protègent l’intégrité; les mêmes valeurs autorisées sont vérifiées côté serveur.

## Table `equipment`

Un équipement peut être associé à plusieurs incidents.

| Colonne | Type SQLite | Obligatoire | Contraintes et usage |
|---|---|---:|---|
| `id` | `INTEGER` | Oui | Clé primaire, générée automatiquement |
| `name` | `TEXT` | Oui | Nom de l’équipement |
| `type` | `TEXT` | Oui | Type, par exemple poste, serveur ou service |
| `ip_address` | `TEXT` | Oui | Adresse IPv4 ou IPv6, validée côté serveur |
| `operating_system` | `TEXT` | Oui | Système d’exploitation |
| `location` | `TEXT` | Oui | Emplacement ou environnement |
| `created_at` | `TEXT` | Oui | Date de création en ISO 8601 |
| `updated_at` | `TEXT` | Oui | Dernière mise à jour en ISO 8601 |

`ip_address` n’est pas déclarée globalement unique : une même adresse privée peut exister dans des réseaux distincts. La validation de l’adresse est effectuée côté serveur.

## Table `incidents`

Chaque incident appartient à un équipement. Un incident avec des analyses est archivé plutôt que supprimé physiquement.

| Colonne | Type SQLite | Obligatoire | Contraintes et usage |
|---|---|---:|---|
| `id` | `INTEGER` | Oui | Clé primaire, générée automatiquement |
| `equipment_id` | `INTEGER` | Oui | Clé étrangère vers `equipment.id`, suppression restreinte |
| `title` | `TEXT` | Oui | Résumé de l’incident |
| `description` | `TEXT` | Oui | Description détaillée |
| `incident_date` | `TEXT` | Oui | Date de l’incident au format ISO 8601 |
| `category` | `TEXT` | Oui | `network`, `hardware`, `software`, `security`, `database` ou `other` |
| `priority` | `TEXT` | Oui | `low`, `medium` ou `high` |
| `status` | `TEXT` | Oui | `new`, `investigating` ou `resolved` |
| `archived_at` | `TEXT` | Non | Date d’archivage; `NULL` signifie que l’incident est actif |
| `created_at` | `TEXT` | Oui | Date de création en ISO 8601 |
| `updated_at` | `TEXT` | Oui | Dernière mise à jour en ISO 8601 |

La clé étrangère utilise `ON DELETE RESTRICT`. Aucun incident ne peut référencer un équipement inexistant.

## Table `analyses`

Un incident peut avoir plusieurs analyses. Chaque analyse conserve son contexte et ses résultats afin de rester consultable même si l’incident ou l’équipement est modifié par la suite.

| Colonne | Type SQLite | Obligatoire | Contraintes et usage |
|---|---|---:|---|
| `id` | `INTEGER` | Oui | Clé primaire, générée automatiquement |
| `incident_id` | `INTEGER` | Oui | Clé étrangère vers `incidents.id`, suppression restreinte |
| `performed_at` | `TEXT` | Oui | Date de l’analyse en ISO 8601 |
| `initial_category` | `TEXT` | Oui | Catégorie choisie par le technicien avant l’appel IA |
| `initial_priority` | `TEXT` | Oui | Priorité choisie par le technicien avant l’appel IA |
| `initial_justification` | `TEXT` | Oui | Justification du choix initial |
| `context_snapshot_json` | `TEXT` | Oui | Copie JSON de l’incident et de l’équipement transmis à l’IA |
| `ai_status` | `TEXT` | Oui | `pending`, `succeeded` ou `failed` |
| `ai_category` | `TEXT` | Non | Catégorie suggérée; `NULL` si l’appel échoue |
| `ai_priority` | `TEXT` | Non | Priorité suggérée; `NULL` si l’appel échoue |
| `ai_causes_json` | `TEXT` | Non | Tableau JSON des causes possibles |
| `ai_checks_json` | `TEXT` | Non | Tableau JSON des vérifications recommandées |
| `ai_justification` | `TEXT` | Non | Justification fournie par l’IA |
| `ai_response_json` | `TEXT` | Non | Réponse structurée complète reçue de l’IA |
| `final_category` | `TEXT` | Non | Décision finale du technicien |
| `final_priority` | `TEXT` | Non | Décision finale du technicien |
| `final_justification` | `TEXT` | Non | Justification de la décision finale |
| `review_case` | `TEXT` | Non | `accepted`, `corrected` ou `uncertain` pour les cas de démonstration |

Une analyse échouée peut être conservée avec `ai_status = 'failed'`; les champs de réponse IA et de décision finale restent alors `NULL` tant qu’ils ne sont pas disponibles. Une réponse exploitable utilise `ai_status = 'succeeded'`. Les choix finaux ne remplacent jamais les choix initiaux.

La clé étrangère vers `incidents` utilise `ON DELETE RESTRICT`. Les analyses ne sont jamais supprimées en cascade.

## Index et contraintes recommandés

- `equipment.id`, `incidents.id` et `analyses.id` : clés primaires.
- `incidents.equipment_id` : clé étrangère et index pour les listes d’incidents par équipement.
- `analyses.incident_id` : clé étrangère et index pour l’historique d’un incident.
- `category`, `priority`, `status`, `ai_status` et `review_case` : contraintes `CHECK` correspondant aux valeurs autorisées.
- Les colonnes de texte obligatoires utilisent `NOT NULL`; les résultats IA et décisions non encore disponibles restent nullable.
- Les suppressions référencées sont restreintes; aucune clé étrangère n’utilise `ON DELETE CASCADE`.

## Relations

Voir [`diagramme-entite-relation.mmd`](./diagramme-entite-relation.mmd) pour le diagramme des clés et cardinalités.

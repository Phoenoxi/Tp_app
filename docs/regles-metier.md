# WI-03 — Règles métier

## Valeurs autorisées

Les valeurs enregistrées sont des codes stables en anglais; l’interface les présente en français.

### Catégories

| Code | Libellé |
|---|---|
| `network` | Réseau |
| `hardware` | Matériel |
| `software` | Logiciel |
| `security` | Sécurité |
| `database` | Base de données |
| `other` | Autre |

### Priorités

| Code | Libellé | Critère |
|---|---|---|
| `low` | Faible | Impact limité; un contournement simple est disponible et le service principal reste utilisable. |
| `medium` | Moyenne | Dégradation importante touchant un service ou un groupe d’utilisateurs, sans interruption générale. |
| `high` | Haute | Interruption d’un service important, risque de sécurité sérieux, perte de données possible ou impact majeur. |

La priorité est justifiée à partir des faits connus. L’IA propose une priorité, mais le technicien reste responsable de la décision finale.

### Statuts d’incident

| Code | Libellé | Signification |
|---|---|---|
| `new` | Nouveau | L’incident est enregistré et n’a pas encore été pris en charge. |
| `investigating` | En analyse | Un technicien examine l’incident. |
| `resolved` | Résolu | Le traitement de l’incident est terminé. |

### État d’analyse IA

`pending` signifie que l’appel est en cours, `succeeded` qu’une réponse structurée valide a été reçue et `failed` que l’appel ou la validation de la réponse a échoué.

## Relations et intégrité

1. Chaque incident doit référencer un équipement existant.
2. Un équipement peut être relié à plusieurs incidents; un incident appartient à un seul équipement.
3. Un incident peut avoir plusieurs analyses; chaque analyse appartient à un seul incident.
4. Les clés étrangères bloquent toute suppression qui laisserait une référence orpheline.
5. Les valeurs de catégorie, priorité et statut sont validées côté serveur et protégées par des contraintes de base de données.
6. La validation serveur est requise même si le formulaire vérifie aussi les champs dans le navigateur.

## Suppression et archivage

1. Un incident sans analyse peut être supprimé physiquement.
2. Dès qu’un incident possède une analyse, il ne peut plus être supprimé physiquement : l’action « supprimer » l’archive en renseignant `archived_at`.
3. Un incident archivé demeure consultable avec toutes ses analyses. Il est en lecture seule et n’apparaît pas dans les listes actives par défaut.
4. Si nécessaire, un utilisateur peut restaurer un incident en remettant `archived_at` à `NULL`; son historique reste inchangé.
5. Un équipement associé à un incident, actif ou archivé, ne peut pas être supprimé. La base utilise une clé étrangère avec suppression restreinte.
6. Aucune suppression en cascade n’est autorisée pour les analyses.

Cette règle d’archivage préserve l’historique demandé par le TP et garde la relation vers l’équipement d’origine.

## Conservation des analyses

1. Avant l’appel IA, enregistrer les choix initiaux du technicien et leur justification.
2. Enregistrer dans `context_snapshot_json` une copie indépendante des informations pertinentes de l’incident et de l’équipement envoyées à l’IA.
3. Enregistrer la réponse structurée complète dans `ai_response_json`, ainsi que les champs utilisés pour l’affichage et les statistiques.
4. Ne jamais remplacer les choix initiaux par la suggestion de l’IA ou la décision finale.
5. Enregistrer séparément `final_category`, `final_priority` et `final_justification`.
6. Une analyse réussie doit avoir une réponse IA valide. Un appel échoué peut être conservé avec l’état `failed`, sans fabriquer de valeurs de réponse.
7. Modifier un incident ou un équipement ne modifie jamais les instantanés ni les décisions déjà enregistrés.

## Statistiques du tableau de bord

- Les nombres d’incidents actifs par statut excluent les lignes où `archived_at` n’est pas `NULL`.
- Les analyses et leurs accords restent comptabilisés même si l’incident associé est archivé.
- Les accords et désaccords catégorie comparent `initial_category` à `ai_category`.
- Les accords et désaccords priorité comparent `initial_priority` à `ai_priority`.
- Ces indicateurs utilisent seulement les analyses dont `ai_status = 'succeeded'` et dont les champs comparés sont présents.
- Le choix final ne sert pas au calcul de l’accord initial technicien/IA.

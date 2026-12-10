# Trois cas d’analyse critique — WI-11

Les informations ci-dessous sont entièrement fictives et servent à la démonstration. Les trois analyses sont enregistrées dans `seeds/003_analyses.js` avec leur contexte, leur réponse IA simulée et leur décision finale.

## Cas 1 — Recommandation acceptée

**Contexte fictif :** le serveur `Lab-SRV-01` ne répond plus aux requêtes réseau. Plusieurs postes sont affectés.

- Choix initial du technicien : catégorie `network`, priorité `high`.
- Justification initiale : le serveur est inaccessible et plusieurs postes sont touchés.
- Recommandation IA : catégorie `network`, priorité `high`.
- Causes possibles : interruption du lien réseau, service réseau arrêté, règle de filtrage incorrecte.
- Vérifications : connectivité depuis un autre poste, état du service réseau, journaux du pare-feu.
- Décision finale : conserver `network` et `high`.
- Justification finale : les tests de connectivité confirment une interruption réseau.

**Type du cas :** `accepted`.

## Cas 2 — Recommandation corrigée ou rejetée

**Contexte fictif :** plusieurs utilisateurs ne peuvent pas ouvrir une session dans l’application `Lab-APP-01`. Les autres services du laboratoire restent disponibles.

- Choix initial du technicien : catégorie `software`, priorité `medium`.
- Justification initiale : le problème semble limité à l’application.
- Recommandation IA : catégorie `hardware`, priorité `high`.
- Causes possibles : service applicatif indisponible, problème de configuration, dépendance logicielle inaccessible.
- Vérifications : état du service applicatif, journaux de connexion, dépendance de base de données.
- Décision finale : conserver `software` et corriger la priorité à `medium`.
- Justification finale : les vérifications montrent que le service applicatif est en cause et que les autres services restent disponibles.

**Type du cas :** `corrected`.

## Cas 3 — Incertitude

**Contexte fictif :** les requêtes de base de données de `Lab-DB-01` sont lentes. Les mesures ne permettent pas encore de déterminer l’impact réel sur les utilisateurs.

- Choix initial provisoire : catégorie `database`, priorité `medium`.
- Justification initiale : les lenteurs touchent les requêtes, mais leur portée reste à confirmer.
- Recommandation IA : catégorie `database`, priorité `low`.
- Causes possibles : requête sans index adapté, charge temporaire élevée, ressource système limitée.
- Vérifications : temps de réponse habituels, plan d’exécution, ressources du serveur.
- Décision finale provisoire : conserver `database` et `medium`.
- Justification finale : mesurer les temps de réponse et l’impact avant de réduire la priorité.
- Informations supplémentaires nécessaires : mesures comparatives sur plusieurs périodes, nombre d’utilisateurs touchés, taux d’erreur et charge du serveur.

**Type du cas :** `uncertain`.

## Utilisation

Après `npm run db:migrate` puis `npm run db:seed`, ouvrir les incidents concernés dans l’application pour consulter l’historique détaillé et les trois types de décision.

# AI Incident Lab — Découpage en Work Items

Ce plan découpe le TP « AI Incident Lab » en work items séquentiels. Chaque item doit être réalisé, vérifié et documenté avant de considérer le jalon correspondant comme terminé.

## Convention

- **Priorité** : obligatoire ou additionnelle.
- **Pré-requis** : work items à terminer avant de commencer celui-ci.
- **Critères d’acceptation** : résultat observable permettant de valider l’item.
- **Livrables** : fichiers, écrans ou preuves à conserver pour le rapport et la démonstration.

---

## Spécification technique exacte à implémenter

Cette section transforme les work items en architecture et liste de tâches vérifiables. Elle utilise **Node.js 20 LTS, Express, EJS, Bulma, Knex, SQLite, Jest et Supertest**.

### Structure exacte du projet

Créer les dossiers et fichiers suivants à la racine du dépôt :

```text
Tp_app/
├── src/
│   ├── app.js
│   ├── server.js
│   ├── config/
│   │   ├── database.js
│   │   └── ai.js
│   ├── controllers/
│   │   ├── dashboardController.js
│   │   ├── equipmentController.js
│   │   ├── incidentController.js
│   │   └── analysisController.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── validators.js
│   ├── routes/
│   │   ├── index.js
│   │   ├── equipmentRoutes.js
│   │   ├── incidentRoutes.js
│   │   └── analysisRoutes.js
│   ├── services/
│   │   ├── equipmentService.js
│   │   ├── incidentService.js
│   │   ├── aiService.js
│   │   ├── analysisService.js
│   │   └── dashboardService.js
│   └── views/
│       ├── layouts/
│       │   └── main.ejs
│       ├── partials/
│       │   ├── head.ejs
│       │   ├── navbar.ejs
│       │   ├── footer.ejs
│       │   └── flash.ejs
│       ├── dashboard/
│       │   └── index.ejs
│       ├── equipment/
│       │   ├── index.ejs
│       │   ├── create.ejs
│       │   └── edit.ejs
│       ├── incidents/
│       │   ├── index.ejs
│       │   ├── create.ejs
│       │   ├── edit.ejs
│       │   └── show.ejs
│       └── analyses/
│           ├── create.ejs
│           └── show.ejs
├── public/
│   ├── css/
│   │   └── app.css
│   └── js/
│       ├── app.js
│       ├── incidentFilters.js
│       └── analysis.js
├── migrations/
│   ├── 202609100001_create_equipment.js
│   ├── 202609100002_create_incidents.js
│   └── 202609100003_create_analyses.js
├── seeds/
│   ├── 001_equipment.js
│   ├── 002_incidents.js
│   └── 003_analyses.js
├── test/
│   ├── equipment.test.js
│   ├── incident.test.js
│   ├── analysis.test.js
│   └── dashboard.test.js
├── data/
│   └── ai-fallback.json
├── docs/
│   ├── TEST_PLAN.md
│   ├── DEMO_CASES.md
│   └── screenshots/
├── knexfile.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md
```

Ne pas créer ni remettre `node_modules/`, `coverage/` ou un fichier `.env`. La base SQLite remise doit se trouver à `data/ai_incident.db`.

### package.json à créer

Créer ces scripts dans `package.json` :

```json
{
  "scripts": {
    "dev": "node --watch src/server.js",
    "start": "node src/server.js",
    "migrate": "knex migrate:latest",
    "migrate:rollback": "knex migrate:rollback",
    "seed": "knex seed:run",
    "db:reset": "knex migrate:rollback --all && knex migrate:latest && knex seed:run",
    "test": "jest --runInBand"
  }
}
```

Installer :

- `express`
- `ejs`
- `bulma`
- `knex`
- `sqlite3`
- `dotenv`
- `method-override`
- `express-validator`
- `node-fetch` si Node.js 20 n'est pas utilisé pour le service IA

Installer en dépendances de développement :

- `jest`
- `supertest`
- `cross-env`

### Configuration à créer

Créer `.env.example` avec exactement ces noms :

```dotenv
PORT=3000
DATABASE_PATH=./data/ai_incident.db
AI_PROVIDER=openai
AI_API_KEY=
AI_MODEL=gpt-4o-mini
AI_TIMEOUT_MS=15000
```

Le fichier `knexfile.js` doit utiliser `process.env.DATABASE_PATH || './data/ai_incident.db'`. Charger `dotenv` avant les migrations. Aucun secret réel ne doit être placé dans `.env.example`, dans Git, dans le rapport ou dans les captures.

### Modèle de données exact

#### Table `equipment`

| Colonne | Type | Règle |
|---|---|---|
| `id` | INTEGER PRIMARY KEY | Généré automatiquement |
| `name` | TEXT NOT NULL | 2 à 100 caractères |
| `type` | TEXT NOT NULL | 2 à 50 caractères |
| `ip_address` | TEXT NOT NULL UNIQUE | Adresse IPv4 ou IPv6 valide |
| `operating_system` | TEXT NOT NULL | 2 à 100 caractères |
| `location` | TEXT NOT NULL | 2 à 100 caractères |
| `created_at` | TIMESTAMP NOT NULL | Valeur par défaut SQLite |
| `updated_at` | TIMESTAMP NOT NULL | Valeur par défaut SQLite |

#### Table `incidents`

| Colonne | Type | Règle |
|---|---|---|
| `id` | INTEGER PRIMARY KEY | Généré automatiquement |
| `equipment_id` | INTEGER NOT NULL | FK vers `equipment.id`, ON DELETE RESTRICT |
| `title` | TEXT NOT NULL | 5 à 150 caractères |
| `description` | TEXT NOT NULL | 10 à 5000 caractères |
| `incident_date` | DATE NOT NULL | Format ISO `YYYY-MM-DD` |
| `category` | TEXT NOT NULL | Liste autorisée ci-dessous |
| `priority` | TEXT NOT NULL | `low`, `medium`, `high` |
| `status` | TEXT NOT NULL | `new`, `investigating`, `resolved` |
| `created_at` | TIMESTAMP NOT NULL | Valeur par défaut SQLite |
| `updated_at` | TIMESTAMP NOT NULL | Valeur par défaut SQLite |

Catégories autorisées : `network`, `hardware`, `software`, `security`, `database`, `other`.

Pour l'affichage en français, les libellés sont : réseau, matériel, logiciel, sécurité, base de données, autre.

Grille de priorité :

| Niveau | Critère |
|---|---|
| `high` | Arrêt de service, risque de sécurité critique, perte de données probable ou impact utilisateur majeur |
| `medium` | Dégradation importante limitée à un service ou quelques utilisateurs, sans arrêt général |
| `low` | Inconfort limité, contournement possible ou impact non urgent |

#### Table `analyses`

| Colonne | Type | Règle |
|---|---|---|
| `id` | INTEGER PRIMARY KEY | Généré automatiquement |
| `incident_id` | INTEGER NOT NULL | FK vers `incidents.id`, ON DELETE RESTRICT |
| `performed_at` | TIMESTAMP NOT NULL | Date réelle de création |
| `initial_category` | TEXT NOT NULL | Copie humaine initiale |
| `initial_priority` | TEXT NOT NULL | Copie humaine initiale |
| `initial_justification` | TEXT NOT NULL | Minimum 20 caractères |
| `ai_category` | TEXT | `null` si l'appel a échoué |
| `ai_priority` | TEXT | `null` si l'appel a échoué |
| `ai_causes` | TEXT | Tableau JSON de causes |
| `ai_checks` | TEXT | Tableau JSON de vérifications |
| `ai_justification` | TEXT | Justification structurée |
| `ai_context_snapshot` | TEXT NOT NULL | JSON complet du contexte envoyé |
| `ai_response_snapshot` | TEXT | JSON brut ou normalisé reçu |
| `final_category` | TEXT | Décision finale |
| `final_priority` | TEXT | Décision finale |
| `final_justification` | TEXT | Minimum 20 caractères |
| `status` | TEXT NOT NULL | `pending`, `succeeded`, `failed` |
| `critical_case` | TEXT | `accepted`, `corrected`, `uncertain` ou `null` |
| `created_at` | TIMESTAMP NOT NULL | Valeur par défaut SQLite |

Une analyse est réussie seulement si `status = 'succeeded'`, que les deux suggestions sont valides et qu'une décision finale avec justification est enregistrée.

Une analyse contient une copie indépendante du titre, de la description, de la date, de l'équipement, de la catégorie et de la priorité du moment de l'appel. Modifier ou supprimer l'incident courant ne doit jamais modifier `ai_context_snapshot`, `ai_response_snapshot`, les choix humains ou la décision finale.

La suppression d'un incident est toujours bloquée lorsqu'une ligne existe dans `analyses`. Cette règle doit être appliquée côté interface, route et FK.

### Routes HTTP exactes

Toutes les erreurs de formulaire doivent conserver les valeurs saisies. Toutes les routes de modification doivent valider les données côté serveur. Toutes les erreurs doivent utiliser `src/middleware/errorHandler.js`.

#### Tableau de bord

| Méthode | URL | Action | Vue ou réponse |
|---|---|---|---|
| `GET` | `/` | Rediriger vers `/dashboard` | Redirection 302 |
| `GET` | `/dashboard` | Charger les statistiques | `dashboard/index.ejs` |
| `GET` | `/api/dashboard` | Retourner les statistiques JSON | JSON 200 |

#### Équipements

| Méthode | URL | Action | Vue ou réponse |
|---|---|---|---|
| `GET` | `/equipment` | Liste et recherche `?search=` | `equipment/index.ejs` |
| `GET` | `/equipment/new` | Afficher le formulaire de création | `equipment/create.ejs` |
| `POST` | `/equipment` | Créer un équipement | Rediriger `/equipment` ou conserver les erreurs |
| `GET` | `/equipment/:id/edit` | Afficher le formulaire d'édition | `equipment/edit.ejs` |
| `POST` | `/equipment/:id/update` | Modifier un équipement | Rediriger `/equipment` ou conserver les erreurs |
| `POST` | `/equipment/:id/delete` | Supprimer ou refuser la suppression | Rediriger avec message |

Retourner 404 si l'équipement n'existe pas. Retourner 409 avec un message français si des incidents y sont associés.

#### Incidents

| Méthode | URL | Action | Vue ou réponse |
|---|---|---|---|
| `GET` | `/incidents` | Liste avec `?status=&priority=&category=&equipmentId=` | `incidents/index.ejs` |
| `GET` | `/incidents/new` | Afficher le formulaire de création | `incidents/create.ejs` |
| `POST` | `/incidents` | Créer un incident | Rediriger `/incidents/:id` ou conserver les erreurs |
| `GET` | `/incidents/:id` | Afficher les détails | `incidents/show.ejs` |
| `GET` | `/incidents/:id/edit` | Afficher le formulaire d'édition | `incidents/edit.ejs` |
| `POST` | `/incidents/:id/update` | Modifier un incident | Rediriger `/incidents/:id` ou conserver les erreurs |
| `POST` | `/incidents/:id/delete` | Supprimer ou refuser selon l'historique | Rediriger avec message |

Retourner 400 pour une catégorie, une priorité, un statut ou un équipement invalide. Retourner 409 pour la suppression d'un incident ayant une analyse.

#### Analyses IA

| Méthode | URL | Action | Vue ou réponse |
|---|---|---|---|
| `GET` | `/incidents/:incidentId/analyses/new` | Préparer l'analyse | `analyses/create.ejs` |
| `POST` | `/incidents/:incidentId/analyses` | Appeler le service IA | Retourner `analyses/show.ejs` ou une erreur conservée |
| `POST` | `/incidents/:incidentId/analyses/:analysisId/decision` | Enregistrer la décision finale | Rediriger vers l'analyse |
| `GET` | `/incidents/:incidentId/analyses/:analysisId` | Afficher une analyse détaillée | `analyses/show.ejs` |
| `GET` | `/incidents/:incidentId/analyses` | Afficher l'historique de l'incident | `analyses/show.ejs` ou une vue historique dédiée |

Ne rendre possible l'appel POST que si `initial_category`, `initial_priority` et `initial_justification` sont présents et valides. En cas d'échec IA, conserver les valeurs humaines en session ou dans le rechargement du formulaire et créer une ligne `status = 'failed'` si le contexte doit être conservé.

#### API JSON facultative mais utile pour les tests

Créer uniquement si elle aide les tests et ne remplace pas les routes de vues :

```text
GET    /api/equipment
POST   /api/equipment
GET    /api/incidents
POST   /api/incidents
POST   /api/incidents/:incidentId/analyze
GET    /api/incidents/:incidentId/analyses
```

### Format exact du service IA

Créer `src/services/aiService.js`. Il doit :

1. Lire uniquement `AI_API_KEY`, `AI_MODEL` et `AI_TIMEOUT_MS`.
2. Construire le contexte sans données inutiles.
3. Demander strictement ce JSON :

```json
{
  "category": "network",
  "priority": "high",
  "possible_causes": ["cause 1", "cause 2", "cause 3"],
  "recommended_checks": ["vérification 1", "vérification 2", "vérification 3"],
  "justification": "courte justification"
}
```

4. Valider que `category` appartient aux catégories autorisées.
5. Valider que `priority` vaut `low`, `medium` ou `high`.
6. Exiger au moins trois causes et trois vérifications.
7. Refuser les réponses contenant des champs absents ou des types incorrects.
8. Retourner une erreur compréhensible pour timeout, clé manquante, panne réseau ou réponse invalide.

Le contexte envoyé à l'API doit contenir au minimum :

```json
{
  "incident": {
    "title": "...",
    "description": "...",
    "incident_date": "YYYY-MM-DD",
    "equipment": {
      "name": "...",
      "type": "...",
      "ip_address": "...",
      "operating_system": "...",
      "location": "..."
    }
  },
  "initial_category": "network",
  "initial_priority": "medium",
  "initial_justification": "..."
}
```

Ne jamais inclure dans le contexte la clé API, une décision finale postérieure ou une donnée secrète.

### Tableau de bord exact

`dashboardService.js` doit exécuter ou calculer :

| Indicateur | Calcul |
|---|---|
| Total incidents | Nombre de lignes `incidents` |
| Incidents nouveaux | `incidents.status = 'new'` |
| Incidents en analyse | `incidents.status = 'investigating'` |
| Incidents résolus | `incidents.status = 'resolved'` |
| Analyses IA | `analyses.status = 'succeeded'` |
| Accord catégorie | `initial_category = ai_category` parmi les analyses réussies |
| Désaccord catégorie | `initial_category != ai_category` parmi les analyses réussies |
| Accord priorité | `initial_priority = ai_priority` parmi les analyses réussies |
| Désaccord priorité | `initial_priority != ai_priority` parmi les analyses réussies |

Ajouter au moins un graphique avec un CDN Bulma-compatible ou une bibliothèque locale. Une représentation en barres DOM autorisée par `public/js/app.js` est suffisante.

### Jeux de données exacts

Le seed doit créer :

- au moins 8 équipements fictifs;
- au moins 15 incidents fictifs;
- au moins 3 équipements avec plusieurs incidents;
- plusieurs valeurs dans chaque catégorie, priorité et statut;
- au moins une analyse réussie correspondant à chaque résultat :
  - accord catégorie;
  - désaccord catégorie;
  - accord priorité;
  - désaccord priorité.
- exactement les trois cas obligatoires :
  - `accepted`;
  - `corrected`;
  - `uncertain`.

Ajouter dans chaque seed des données visiblement fictives, par exemple `Lab-SRV-01`, `192.0.2.10`, `192.0.2.20`, afin d'éviter toute confusion avec un réseau réel.

### Tests exacts minimaux

Chaque fichier de test doit vérifier au moins les cas suivants :

**equipment.test.js**

- création valide;
- champs obligatoires manquants;
- adresse IP invalide;
- modification;
- recherche;
- suppression avec incident associé : 409;
- suppression sans incident : 302/200.

**incident.test.js**

- création valide;
- champ obligatoire manquant;
- catégorie invalide;
- priorité invalide;
- statut invalide;
- équipement inexistant;
- filtres combinés;
- suppression sans analyse;
- suppression avec analyse : 409.

**analysis.test.js**

- appel rejeté sans choix humains complets;
- appel IA réussi;
- réponse IA invalide;
- panne réseau;
- conservation des saisies;
- décision finale rejetée sans justification;
- immuabilité après modification de l'incident.

**dashboard.test.js**

- total incidents;
- nombres par statut;
- accords/désaccords catégorie;
- accords/désaccords priorité;
- résultats sans modifier les indicateurs après modification d'un incident.

### Défi technique B

Le choix du défi technique B ne doit pas être intégré avant WI-13. Si aucun outil n'est approuvé, proposer **export PDF d'une fiche d'incident** comme choix démontrable :

- bibliothèque : `pdfkit`;
- route : `GET /incidents/:id/report.pdf`;
- fichier généré : un PDF contenant les détails, l'historique IA et les décisions finales;
- test : vérifier une réponse HTTP `200`, un `Content-Type: application/pdf` et des octets non vides.

---

## WI-01 — Démarrage du projet et conventions d’équipe

**Jalon** : Semaine 9 — Conception  
**Priorité** : Obligatoire  
**Pré-requis** : Aucun

### Objectif

Mettre en place un projet Node.js/Express exploitable par les deux membres de l’équipe.

### Travail attendu

1. Créer la structure du projet.
2. Initialiser le fichier de dépendances Node.js.
3. Installer Express, Knex, le pilote SQLite, Bulma et les dépendances prévues pour les tests.
4. Définir la structure des dossiers pour les routes, vues, contrôleurs, migrations, données et fichiers publics.
5. Préparer les scripts de démarrage, de migration et d’exécution des tests.
6. Créer un fichier d’environnement pour la configuration locale.
7. Prévoir une convention Git simple ou un mode de partage des modifications si aucun dépôt n’est utilisé.

### Critères d’acceptation

- Le serveur Express démarre avec une commande documentée.
- La structure est cohérente et partagée entre les membres.
- Aucun secret n’est écrit dans le code, les captures ou le rapport.
- Les instructions d’installation sont initialisées.

### Livrables

- Projet Node.js initialisé.
- Structure de dossiers.
- Première version du guide d’exécution.

---

## WI-02 — Maquettes et parcours utilisateur

**Jalon** : Semaine 9 — Conception  
**Priorité** : Obligatoire  
**Pré-requis** : WI-01

### Objectif

Définir clairement les écrans et les parcours avant le développement.

### Travail attendu

1. Concevoir les maquettes au moins pour :
   - la liste et le formulaire des équipements;
   - la liste et le formulaire des incidents;
   - la page d’analyse technicien/IA;
   - l’historique des analyses;
   - le tableau de bord.
2. Décrire les actions principales de chaque écran.
3. Définir les états visibles : chargement, succès, validation, erreur API, suppression bloquée et absence de données.
4. Définir la navigation entre les écrans.
5. Prévoir la présentation avec Bulma et les comportements JavaScript/DOM nécessaires.

### Critères d’acceptation

- Chaque fonctionnalité obligatoire possède un parcours utilisateur identifiable.
- Les formulaires indiquent les champs obligatoires.
- Les écrans prévoient les messages d’erreur serveur compréhensibles.
- Les maquettes permettent d’expliquer les choix lors de la remise.

### Livrables

- Maquettes ou dessins des écrans.
- Liste des pages et actions.
- Captures finales à reprendre dans le rapport.

---

## WI-03 — Modèle de données et règles métier

**Jalon** : Semaine 9 — Conception  
**Priorité** : Obligatoire  
**Pré-requis** : WI-01, WI-02

### Objectif

Définir les tables, relations et règles nécessaires au fonctionnement complet de l’application.

### Travail attendu

1. Concevoir au minimum les entités équipements et incidents.
2. Ajouter les entités nécessaires pour l’historique des analyses et la réponse IA.
3. Définir les clés primaires, clés étrangères et contraintes.
4. Définir les valeurs autorisées pour les catégories, priorités et statuts.
5. Définir une grille de priorité simple et cohérente :
   - faible;
   - moyenne;
   - haute.
6. Documenter les critères utilisés pour chaque niveau de priorité.
7. Choisir et documenter le comportement de suppression d’un incident possédant un historique :
   - suppression bloquée;
   - archivage;
   - ou suppression contrôlée.
8. Appliquer uniformément la règle choisie dans l’interface, les routes et la base de données.

### Critères d’acceptation

- Tout incident est relié à un équipement existant.
- Les catégories, priorités et statuts sont validés par le serveur.
- Une analyse conserve une copie indépendante du contexte au moment de son exécution.
- La suppression d’un équipement référencé est techniquement empêchée ou bloquée clairement.
- Le modèle peut produire les statistiques du tableau de bord.

### Livrables

- Schéma des tables et relations.
- Liste des valeurs autorisées.
- Grille de priorité.
- Règle de suppression des incidents documentée.

---

## WI-04 — Routes, migrations et insertion des données de démonstration

**Jalon** : Semaine 9 à Semaine 10  
**Priorité** : Obligatoire  
**Pré-requis** : WI-03

### Objectif

Créer la base SQLite et les mécanismes de migration nécessaires.

### Travail attendu

1. Créer les migrations Knex pour toutes les tables.
2. Ajouter les contraintes d’intégrité.
3. Préparer les jeux de données de démonstration.
4. Préparer les commandes permettant de recréer et peupler la base.
5. Prévoir au moins :
   - 8 équipements fictifs;
   - 15 incidents fictifs;
   - plusieurs catégories, priorités et statuts;
   - plusieurs analyses IA réussies enregistrées.
6. Vérifier que les données permettent de tester les filtres et les trois cas d’analyse contrastés.

### Critères d’acceptation

- Une nouvelle machine peut recréer la base SQLite.
- Le jeu de données peut être installé sans erreur.
- La base remise contient suffisamment de données pour toutes les démonstrations.
- Les données sont fictives et clairement plausibles.

### Livrables

- Migrations.
- Seeds ou script d’initialisation.
- Base SQLite avec données de démonstration.

---

## WI-05 — Gestion des équipements

**Jalon** : Semaine 10 — Base fonctionnelle  
**Priorité** : Obligatoire  
**Pré-requis** : WI-04

### Objectif

Permettre la gestion complète des équipements.

### Travail attendu

1. Afficher la liste des équipements.
2. Ajouter un équipement avec validation serveur.
3. Modifier un équipement.
4. Supprimer un équipement.
5. Bloquer la suppression si des incidents sont associés.
6. Afficher un message clair lors d’une suppression refusée.
7. Ajouter au moins une recherche ou un filtre.
8. Gérer les erreurs et les formulaires invalides.

### Champs obligatoires

- Nom.
- Type.
- Adresse IP.
- Système d’exploitation.
- Localisation.

### Critères d’acceptation

- Les quatre opérations CRUD sont fonctionnelles.
- Les champs obligatoires sont validés côté serveur.
- Un équipement référencé ne peut pas être supprimé.
- La recherche ou le filtre fonctionne.
- Les modifications passent par Express et sont enregistrées dans SQLite.

### Livrables

- Interface équipements.
- Routes serveur équipements.
- Accès Knex/SQLite.
- Tests CRUD et test de suppression bloquée.

---

## WI-06 — Gestion des incidents

**Jalon** : Semaine 10 — Base fonctionnelle  
**Priorité** : Obligatoire  
**Pré-requis** : WI-04, WI-05

### Objectif

Permettre la gestion complète des incidents et leur association à un équipement existant.

### Travail attendu

1. Afficher la liste des incidents.
2. Créer un incident.
3. Modifier un incident.
4. Supprimer un incident selon la règle définie en WI-03.
5. Afficher les détails d’un incident.
6. Valider toutes les valeurs côté serveur.
7. Ajouter au moins deux filtres parmi :
   - statut;
   - priorité;
   - catégorie;
   - équipement.

### Champs obligatoires

- Titre.
- Description.
- Date.
- Équipement.
- Catégorie.
- Priorité.
- Statut.

### Critères d’acceptation

- Les quatre opérations CRUD sont fonctionnelles.
- Les champs obligatoires sont obligatoires côté serveur.
- Les valeurs catégorie, priorité et statut appartiennent aux listes autorisées.
- L’équipement choisi existe réellement dans la base.
- Au moins deux filtres peuvent être combinés ou utilisés séparément.
- Les données saisies ne sont pas perdues lors d’une erreur.

### Livrables

- Interface incidents.
- Routes serveur incidents.
- Validations serveur.
- Filtres HTML/JavaScript.
- Tests CRUD, validation et filtres.

---

## WI-07 — Choix du service IA et intégration technique

**Jalon** : Semaine 9 à Semaine 12 — Défi A  
**Priorité** : Obligatoire  
**Pré-requis** : WI-03

### Objectif

Connecter réellement l’application à un service IA externe ou local autorisé.

### Travail attendu

1. Choisir le service IA après vérification que son accès est gratuit ou compatible avec le TP.
2. Étudier l’API du fournisseur.
3. Configurer la clé ou la variable d’environnement sans secret dans le dépôt.
4. Préparer un appel serveur sécurisé depuis Node.js.
5. Construire un prompt demandant une réponse structurée.
6. Fournir uniquement les informations nécessaires à l’analyse.
7. Demander au moins :
   - une catégorie suggérée;
   - une priorité suggérée;
   - trois causes possibles;
   - trois vérifications recommandées;
   - une courte justification.
8. Demander une réponse JSON ou équivalente et la traiter après conversion.
9. Valider chaque champ reçu.
10. Gérer les erreurs réseau, les réponses invalides et les limites du fournisseur.
11. Prévoir une réponse enregistrée comme preuve de démonstration en cas d’indisponibilité externe.
12. Préserver les informations saisies lorsqu’un appel échoue.

### Critères d’acceptation

- L’application appelle automatiquement une API réelle.
- Aucune réponse IA fixe ne simule seule l’intégration finale.
- La réponse est reçue sous forme structurée.
- Les catégories et priorités reçues sont validées.
- Les causes et vérifications sont présentes en nombre suffisant.
- Une réponse inutilisable affiche un message compréhensible.
- L’utilisateur peut poursuivre la gestion de l’incident après une panne.

### Livrables

- Module ou service d’intégration IA.
- Configuration documentée.
- Exemple de contexte envoyé.
- Exemple de réponse structurée reçue.
- Preuve réelle d’un appel réussi.
- Gestion des erreurs.

---

## WI-08 — Interface d’analyse assistée par IA

**Jalon** : Semaine 12 — Intégration  
**Priorité** : Obligatoire  
**Pré-requis** : WI-06, WI-07

### Objectif

Permettre au technicien de soumettre un incident à l’IA et de lire les résultats séparément.

### Travail attendu

1. Précharger le titre, la description et les informations pertinentes de l’incident.
2. Exiger avant l’appel :
   - catégorie initiale du technicien;
   - priorité initiale du technicien;
   - justification initiale.
3. Envoyer les informations nécessaires à l’API via une route Express.
4. Afficher séparément :
   - catégorie suggérée;
   - priorité suggérée;
   - causes possibles;
   - vérifications;
   - justification.
5. Afficher un état de chargement.
6. Afficher les erreurs API sans effacer les choix du technicien.

### Critères d’acceptation

- Aucun appel IA n’est possible sans choix initial complet.
- Le contexte visible correspond à l’incident analysé.
- Les différentes parties de la réponse sont exploitées séparément.
- Une erreur ne détruit aucune donnée saisie.

### Livrables

- Page ou panneau d’analyse.
- Route serveur d’appel IA.
- États de chargement et d’erreur.

---

## WI-09 — Comparaison technicien/IA et décision finale

**Jalon** : Semaine 12 — Intégration  
**Priorité** : Obligatoire  
**Pré-requis** : WI-08

### Objectif

Conserver les choix initiaux et enregistrer une décision finale indépendante.

### Travail attendu

1. Afficher une table ou une zone de comparaison pour catégorie et priorité.
2. Indiquer pour chaque élément : identique ou différente.
3. Permettre au technicien de :
   - conserver sa décision;
   - accepter la suggestion;
   - corriger chaque choix.
4. Exiger une justification finale.
5. Enregistrer séparément :
   - choix initiaux;
   - justification initiale;
   - suggestion IA;
   - décision finale;
   - justification finale.
6. Calculer l’accord complet comme catégorie et priorité identiques.

### Critères d’acceptation

- Les choix initiaux ne sont pas écrasés par les suggestions ou la décision finale.
- Une décision finale peut être enregistrée seulement avec sa justification.
- La comparaison distingue accord catégorie et accord priorité.
- Une analyse réussie contribue aux indicateurs du tableau de bord.

### Livrables

- Interface de comparaison.
- Validation finale.
- Tables ou champs nécessaires à la décision.

---

## WI-10 — Historique immuable des analyses

**Jalon** : Semaine 12 — Intégration  
**Priorité** : Obligatoire  
**Pré-requis** : WI-09

### Objectif

Conserver une trace consultable de chaque analyse comme elle existait au moment où elle a été créée.

### Travail attendu

1. Enregistrer la date et l’incident analysé.
2. Conserver les choix initiaux du technicien.
3. Conserver le contexte envoyé à l’IA.
4. Conserver la réponse structurée complète.
5. Conserver la décision finale et sa justification.
6. Afficher l’historique de l’incident.
7. Permettre la consultation détaillée d’une analyse.
8. Empêcher une modification ultérieure de l’incident d’altérer une analyse ancienne.

### Critères d’acceptation

- Chaque analyse possède une copie indépendante du contexte soumis.
- Toutes les données exigées sont visibles dans la vue détaillée.
- Une modification ultérieure de l’incident n’altère pas les informations historiques.
- L’historique reste consultable selon la règle de suppression choisie.

### Livrables

- Vue historique.
- Données immuables enregistrées.
- Test de modification d’un incident après analyse.

---

## WI-11 — Trois cas d’analyse critique obligatoire

**Jalon** : Semaine 12 à Semaine 14  
**Priorité** : Obligatoire  
**Pré-requis** : WI-09, WI-10

### Objectif

Démontrer une analyse critique des suggestions IA au moyen de trois scénarios contrastés.

### Travail attendu

Préparer et enregistrer les trois cas suivants.

### Cas 1 — Recommandation acceptée

- Décrire le contexte.
- Présenter le choix initial et sa justification.
- Présenter la recommandation IA.
- Accepter ou confirmer la recommandation.
- Justifier pourquoi elle est cohérente avec les faits disponibles.

### Cas 2 — Recommandation corrigée ou rejetée

- Décrire le contexte.
- Présenter le choix initial et sa justification.
- Présenter la recommandation IA.
- Corriger ou rejeter la catégorie, la priorité ou les deux.
- Justifier la décision finale avec les faits, tests ou documentation technique pertinente.

### Cas 3 — Incertitude

- Construire un scénario où les informations ne permettent pas une conclusion fiable.
- Présenter le choix initial provisoire.
- Présenter la recommandation IA.
- Préciser les informations ou vérifications supplémentaires nécessaires.
- Conserver une décision finale provisoire clairement identifiée.

### Critères d’acceptation

- Les trois cas sont clairement distingués.
- Chaque cas contient le contexte, les choix initiaux, la réponse IA, la décision finale et les justifications.
- Les données techniques fictives ou simulées sont clairement identifiées.
- Les justifications utilisent les faits du scénario plutôt que de juger mécaniquement l’IA comme bonne ou mauvaise.
- Les trois cas sont enregistrés dans l’application et apparaissent dans le rapport.

### Livrables

- Trois analyses enregistrées.
- Tableaux de contexte/comparaison.
- Captures pour le rapport et la présentation.

---

## WI-12 — Tableau de bord

**Jalon** : Semaine 14 — Livraison finale  
**Priorité** : Obligatoire  
**Pré-requis** : WI-06, WI-09

### Objectif

Présenter les statistiques principales de manière dynamique.

### Travail attendu

1. Afficher le nombre total d’incidents.
2. Afficher le nombre d’incidents nouveaux.
3. Afficher le nombre d’incidents en analyse.
4. Afficher le nombre d’incidents résolus.
5. Afficher une répartition par catégorie ou par priorité.
6. Afficher le nombre d’analyses IA effectuées.
7. Afficher séparément :
   - accords catégorie;
   - désaccords catégorie;
   - accords priorité;
   - désaccords priorité.
8. Ajouter au moins une représentation graphique ou visuelle.
9. Utiliser Bulma et JavaScript/DOM de manière visible.

### Règle de calcul

- Les accords et désaccords utilisent uniquement les analyses IA réussies et enregistrées.
- Comparer le choix humain initial à la suggestion IA.
- Ne pas modifier les indicateurs lors d’une modification ultérieure des incidents.

### Critères d’acceptation

- Toutes les statistiques obligatoires sont présentes.
- Les deux accords sont calculés séparément.
- Les désaccords sont disponibles séparément.
- Une représentation graphique ou dynamique est visible.
- Les données affichées correspondent à celles de la base.

### Livrables

- Tableau de bord.
- Graphique ou autre visualisation.
- Tests des valeurs statistiques.

---

## WI-13 — Défi technique B

**Jalon** : Semaine 14 — Livraison finale  
**Priorité** : Obligatoire : choisir un élément supplémentaire

**Pré-requis** : WI-05, WI-06, WI-12

### Objectif

Ajouter une fonctionnalité distincte des exigences obligatoires et la rendre démontrable.

### Options autorisées

- Graphique interactif externe.
- Export PDF d’un rapport d’incident.
- Import CSV d’incidents ou d’équipements.
- Code QR vers une fiche.
- Reconnaissance vocale.
- Notifications du navigateur.
- Autre technologie approuvée par le professeur.

### Travail attendu

1. Obtenir l’approbation préalable si l’option n’est pas dans la liste.
2. Ajouter l’installation ou la configuration nécessaire.
3. Intégrer complètement la fonctionnalité à l’application.
4. Proposer une interaction utile et démontrable.
5. Préparer les données ou fichiers nécessaires à la démonstration.
6. Ajouter au moins un test réel.

### Critères d’acceptation

- La fonctionnalité n’est pas une exigence obligatoire déguisée.
- Elle est réellement intégrée aux interfaces, routes et données nécessaires.
- Elle fonctionne lors de la démonstration finale.
- Son fonctionnement peut être expliqué dans le rapport et à l’oral.

### Livrables

- Fonctionnalité complète.
- Dépendances ou configuration.
- Capture ou fichier de démonstration.
- Explication technique.

---

## WI-14 — Consolidation de l’interface et gestion des erreurs

**Jalon** : Semaine 14 — Livraison finale  
**Priorité** : Obligatoire  
**Pré-requis** : WI-05, WI-06, WI-08, WI-09, WI-12, WI-13

### Objectif

Assembler une application cohérente et fiable.

### Travail attendu

1. Vérifier la navigation globale.
2. Harmoniser les formulaires, listes et messages.
3. Vérifier les erreurs côté serveur.
4. Vérifier les états vides.
5. Empêcher les actions invalides côté interface et côté serveur.
6. Vérifier que les formulaires conserver les saisies après une erreur.
7. Ajouter les liens nécessaires entre incidents, équipements, analyses et tableau de bord.

### Critères d’acceptation

- Toutes les pages sont accessibles et cohérentes.
- Les actions invalides produisent des messages compréhensibles.
- Aucun chemin n’écrase les informations historiques.
- L’application peut être démontrée sans accès direct à la base pendant la présentation.

### Livrables

- Application complète.
- Liste des fonctionnalités vérifiées.
- Capture des erreurs importantes.

---

## WI-15 — Tests fonctionnels et qualité

**Jalon** : Semaine 14 — Livraison finale  
**Priorité** : Obligatoire  
**Pré-requis** : WI-14

### Objectif

Vérifier réellement le fonctionnement de l’application et documenter les résultats.

### Travail attendu

Préparer les tests suivants :

1. Ajouter, modifier, rechercher et supprimer un équipement.
2. Refuser la suppression d’un équipement référencé.
3. Ajouter, modifier, supprimer et filtrer un incident.
4. Refuser un incident avec champ obligatoire manquant.
5. Refuser une catégorie, priorité ou statut invalide.
6. Refuser un équipement inexistant.
7. Réussir un appel IA réel.
8. Simuler une réponse IA invalide ou une panne réseau.
9. Vérifier que les saisies restent présentes après une panne IA.
10. Enregistrer une analyse complète.
11. Vérifier un accord catégorie, un désaccord catégorie, un accord priorité et un désaccord priorité.
12. Vérifier que modifier un incident ne modifie pas une analyse historique.
13. Vérifier les valeurs du tableau de bord.
14. Vérifier le défi technique B.
15. Refaire les tests sur une nouvelle machine ou un nouvel environnement propre.

### Critères d’acceptation

- Les tests sont réellement exécutés.
- Chaque test indique le résultat attendu et le résultat obtenu.
- Les échecs sont corrigés ou clairement expliqués.
- Les trois cas d’analyse critique sont reproductibles.

### Livrables

- Procédures de test.
- Résultats obtenus.
- Captures numérotées.
- Liste des erreurs corrigées.

---

## WI-16 — Rapport technique Word

**Jalon** : Semaine 14 — Livraison finale  
**Priorité** : Obligatoire  
**Pré-requis** : WI-15

### Objectif

Produire le rapport technique complet exigé.

### Structure obligatoire

1. Page de garde : titre, cours, noms des étudiants, groupe et date.
2. Table des matières.
3. Introduction : contexte et objectifs.
4. Analyse et conception : besoins, maquettes, modèle de données, tables, relations et routes principales.
5. Architecture : client, serveur Express, base de données et service IA.
6. Fonctionnalités réalisées : équipements, incidents, IA, historique et tableau de bord.
7. Intégration IA : service choisi, fonctionnement, données envoyées/reçues, difficultés et limites.
8. Analyse critique IA : les trois cas contrastés exigés.
9. Défi technique : outil choisi, recherche, fonctionnement et intégration.
10. Tests : scénarios, résultats attendus, résultats obtenus et captures.
11. Répartition du travail :
   - fonctionnalité complète avec interface, serveur et base de données pour chaque étudiant;
   - deux décisions de développement courtes par étudiant;
   - pour chaque décision : problème, solution envisagée avec ou sans IA, choix retenu et vérification.
12. Difficultés rencontrées et solutions.
13. Conclusion.
14. Installation et exécution :
   - prérequis;
   - installation;
   - préparation de la base;
   - configuration IA;
   - commande de démarrage.

### Critères d’acceptation

- Toutes les sections sont présentes.
- Les captures sont numérotées, titrées et expliquées.
- Aucun secret, mot de passe ou information confidentielle n’apparaît.
- Les versions de logiciel et commandes d’installation sont précises.
- Les choix techniques importants sont justifiés.

### Livrables

- Rapport Word final.
- Annexe éventuelle de captures ou preuves.

---

## WI-17 — Présentation PowerPoint

**Jalon** : Semaine 14 — Livraison finale  
**Priorité** : Obligatoire  
**Pré-requis** : WI-14, WI-15, WI-16

### Objectif

Préparer une présentation de 10 à 12 minutes suivie d’une vérification individuelle de 4 à 5 minutes par étudiant.

### Contenu suggéré

1. Présentation du problème.
2. Présentation de la solution.
3. Architecture générale.
4. Démonstration des équipements et incidents.
5. Démonstration de l’analyse IA.
6. Exemple de comparaison technicien/IA.
7. Présentation d’au moins un cas où l’IA est contestée.
8. Présentation des trois cas d’analyse critique.
9. Démonstration du défi technique B.
10. Tableau de bord.
11. Décisions de développement et difficultés.
12. Répartition de la présentation entre les deux étudiants.

### Critères d’acceptation

- Les deux membres participent activement.
- La démonstration est réelle.
- Au moins un cas critique est présenté avec une justification finale.
- L’intégration IA et le défi technique sont démontrés.
- Chaque étudiant peut expliquer le parcours d’une donnée.

### Livrables

- Fichier PowerPoint.
- Plan de démonstration.
- Jeu de données prêt.
- Preuve d’appel IA réel.

---

## WI-18 — Répétition de démonstration et vérification individuelle

**Jalon** : Semaine 14 — Livraison finale  
**Priorité** : Obligatoire  
**Pré-requis** : WI-17

### Objectif

Préparer chaque membre à répondre aux questions individuelles et démontrer sa contribution.

### Travail attendu

1. Répéter une démonstration complète en 10 à 12 minutes.
2. Préparer une explication du parcours interface → serveur → base de données.
3. Préparer la justification d’un choix important.
4. Préparer une petite modification du code réalisable sans assistant IA.
5. Préparer les deux décisions de développement de chaque membre.
6. Tester la démonstration avec panne ou indisponibilité IA.

### Critères d’acceptation

- Chaque étudiant connaît au moins une fonctionnalité complète interface/serveur/base.
- Chaque étudiant peut réaliser la petite modification annoncée.
- Chaque étudiant peut expliquer ses deux décisions de développement.
- La présentation reste dans l’horaire global de 18 à 22 minutes.

### Livrables

- Feuille de passages.
- Liste des questions probables.
- Séquence de démonstration.

---

## WI-19 — Livrables finaux et paquet de remise

**Jalon** : Semaine 14 — Livraison finale  
**Priorité** : Obligatoire  
**Pré-requis** : WI-15, WI-16, WI-17, WI-18

### Objectif

Créer un paquet de remise complet, reproductible et sans fichier inutile.

### Travail attendu

1. Vérifier que le dossier contient les fichiers nécessaires.
2. Vérifier que `node_modules` n’est pas inclus.
3. Inclure les migrations, seeds, vues, routes, scripts et configuration d’exemple.
4. Inclure la base SQLite avec les données de démonstration.
5. Inclure le rapport Word.
6. Inclure la présentation PowerPoint.
7. Vérifier qu’aucun fichier secret ou clé API n’est remis.
8. Tester l’installation depuis une machine propre ou un dossier séparé.
9. Créer un fichier ZIP final.

### Critères d’acceptation

- Le ZIP s’installe et se démarre selon les instructions.
- La base contient les données minimales exigées.
- Aucun dossier `node_modules` n’est remis.
- Aucun secret n’est présent dans le code, le rapport, les captures ou la base.
- Tous les livrables ont été ouverts avant remise.

### Livrables

- Projet ZIP.
- Base SQLite.
- Rapport Word.
- Présentation PowerPoint.

---

## Ordre recommandé des work items

```text
WI-01 → WI-02 → WI-03 → WI-04
           ↓
        WI-05 → WI-06
           ↓
        WI-07 → WI-08 → WI-09 → WI-10
           ↓
        WI-11
           ↓
        WI-12 + WI-13
           ↓
        WI-14 → WI-15
           ↓
        WI-16 + WI-17 + WI-18 → WI-19
```

## Correspondance avec les jalons

| Semaine | Jalon | Work items |
|---|---|---|
| 9 | Conception | WI-01 à WI-04 |
| 10 | Base fonctionnelle | WI-05, WI-06 |
| 12 | Intégration | WI-07 à WI-11 |
| 14 | Livraison finale | WI-12 à WI-19 |

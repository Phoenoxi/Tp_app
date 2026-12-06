# AI Incident Lab — Découpage en Work Items

Ce plan découpe le TP « AI Incident Lab » en work items séquentiels. Chaque item doit être réalisé, vérifié et documenté avant de considérer le jalon correspondant comme terminé.

## Convention

- **Priorité** : obligatoire ou additionnelle.
- **Pré-requis** : work items à terminer avant de commencer celui-ci.
- **Critères d’acceptation** : résultat observable permettant de valider l’item.
- **Livrables** : fichiers, écrans ou preuves à conserver pour le rapport et la démonstration.

---

## Choix techniques et organisation

Le PDF du TP reste la référence pour les exigences fonctionnelles et les technologies du cours : **Node.js, Express, SQLite/Knex, HTML, CSS, JavaScript/DOM et Bulma**.

Les work items détaillent les livrables attendus et proposent des exemples de fichiers pour aider l’équipe à s’organiser. Les arborescences sont indicatives : les noms, dossiers, routes, schéma de données et organisation des vues peuvent être adaptés par l’équipe, tant que les exigences du TP sont respectées. Aucun moteur de vues ni découpage précis de l’application n’est imposé.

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
3. Installer Express, Knex, un pilote SQLite compatible avec Knex et Bulma. Les tests du TP sont obligatoires; seuls les outils de tests automatisés sont facultatifs.
4. Définir la structure des dossiers pour les routes, vues, contrôleurs, migrations, données et fichiers publics.
5. Préparer les scripts de démarrage et de migration, puis documenter la procédure de test. Ajouter un script de tests automatisés seulement si l’équipe choisit un outil de test.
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

### Fichiers et arborescence proposés

```text
Tp_app/
├── src/
│   ├── server.js                 
│   ├── controllers/             
│   ├── routes/                   
│   ├── services/                 
│   └── views/                    
├── public/
│   ├── css/                      
│   └── js/                       
├── migrations/                   
├── seeds/                        
├── data/                         
├── test/                        
├── docs/                         
├── knexfile.js                   
├── package.json                  
├── package-lock.json            
├── .env.example                  
├── .gitignore                    
└── README.md                     # à créer
```

Compléter les dossiers existants au fil des work items; ne pas créer un second `server.js` ni déplacer `public/` sous `src/`. Les tests manuels et leurs résultats sont consignés dans `docs/TEST_PLAN.md`. Ne pas remettre de fichier `.env` ni inclure `node_modules/`.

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

### Fichiers et arborescence proposés

```text
docs/
├── WI-02/
│   ├── parcours-utilisateur.md
│   └── maquettes/
│       ├── equipements.png
│       ├── incidents.png
│       ├── analyse-ia.png
│       ├── historique.png
│       └── tableau-de-bord.png
```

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

### Fichiers et arborescence proposés

```text
docs/
├── WI-03/
│   ├── modele-donnees.md
│   ├── diagramme-entite-relation.mmd
│   └── regles-metier.md
```

Le schéma décrit les colonnes, types, clés, contraintes, relations et valeurs permises avant d’écrire les migrations. Le diagramme Mermaid (`.mmd`) peut être exporté en image pour le rapport.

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

### Fichiers et arborescence proposés

```text
migrations/
├── 202612060001_create_equipment.js
├── 202612060002_create_incidents.js
└── 202612060003_create_analyses.js
seeds/
├── 001_equipment.js
├── 002_incidents.js
└── 003_analyses.js
data/
└── ai_incident.db
knexfile.js
package.json
```

Les scripts de migration et de seed sont exécutables depuis `package.json`. Le fichier SQLite est généré par ces scripts, puis vérifié avant d’être remis.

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

### Fichiers et arborescence proposés

```text
src/
├── controllers/equipmentController.js
├── routes/equipmentRoutes.js
├── routes/index.js
├── services/equipmentService.js
└── views/equipment/
    ├── index.html
    ├── create.html
    └── edit.html
test/
└── equipment.test.js
```

Ajouter le lien Équipements dans `src/views/partials/navbar.html` et utiliser les tables créées par les migrations de WI-04.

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

### Fichiers et arborescence proposés

```text
src/
├── controllers/incidentController.js
├── routes/incidentRoutes.js
├── routes/index.js
├── services/incidentService.js
└── views/incidents/
    ├── index.html
    ├── create.html
    ├── edit.html
    └── show.html
public/js/
└── incidentFilters.js
test/
└── incident.test.js
```

Ajouter le lien Incidents dans `src/views/partials/navbar.html`; les formulaires doivent charger la liste des équipements depuis le service.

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

### Fichiers et arborescence proposés

```text
src/
├── config/ai.js
└── services/aiService.js
data/
└── ai-fallback.json
test/
└── aiService.test.js
.env.example
package.json
package-lock.json
```

Ajouter à `.env.example` les noms des variables nécessaires, sans valeur secrète. Le fichier `.env` local demeure ignoré par Git.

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

### Fichiers et arborescence proposés

```text
src/
├── controllers/analysisController.js
├── routes/analysisRoutes.js
├── routes/index.js
└── views/analyses/
    └── create.html
public/js/
└── analysis.js
test/
└── analysis.test.js
```

Le formulaire d’analyse transmet ses données à Express; la clé du fournisseur IA reste exclusivement côté serveur.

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

### Fichiers et arborescence proposés

```text
src/
├── controllers/analysisController.js
├── routes/analysisRoutes.js
├── services/analysisService.js
└── views/analyses/
    └── show.html
migrations/
└── 202609100004_add_final_decision_to_analyses.js
seeds/
└── 003_analyses.js
test/
└── analysis.test.js
```

Créer la migration seulement si le modèle validé en WI-03 ne contient pas déjà les champs de décision finale; ne pas modifier une migration déjà appliquée.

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

### Fichiers et arborescence proposés

```text
src/
├── controllers/analysisController.js
├── routes/analysisRoutes.js
├── services/analysisService.js
└── views/analyses/
    ├── history.html
    └── show.html
migrations/
└── 202609100005_add_analysis_context_snapshot.js
test/
└── analysis.test.js
```

La migration est requise uniquement si les colonnes de copie du contexte ou de réponse IA sont absentes de la table `analyses`.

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

### Fichiers et arborescence proposés

```text
seeds/
└── 003_analyses.js
docs/
├── DEMO_CASES.md
└── screenshots/
    ├── case-accepted.png
    ├── case-corrected.png
    └── case-uncertain.png
```

Les trois analyses doivent être consultables dans l’application après l’exécution des migrations et des seeds.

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

### Fichiers et arborescence proposés

```text
src/
├── controllers/dashboardController.js
├── routes/index.js
├── services/dashboardService.js
└── views/dashboard/index.html
public/js/
└── app.js
test/
└── dashboard.test.js
```

Les statistiques sont calculées depuis SQLite dans le service, puis transmises à la vue; le JavaScript du navigateur ne fait que les présenter.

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

### Fichiers et arborescence proposés

Pour l’option d’export PDF proposée si aucune autre option n’est approuvée :

```text
src/
├── controllers/incidentController.js
├── routes/incidentRoutes.js
└── services/incidentReportService.js
test/
└── incidentReport.test.js
docs/
└── screenshots/defi-technique-b.png
package.json
package-lock.json
```

Si une autre option est choisie, remplacer ces fichiers par les fichiers nécessaires à cette option et faire approuver le choix avant de commencer.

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

### Fichiers et arborescence proposés

```text
src/
├── middleware/
│   ├── errorHandler.js
│   └── validators.js
└── views/
    ├── layouts/main.html
    └── partials/
        ├── head.html
        ├── navbar.html
        ├── footer.html
        └── flash.html
public/css/
└── app.css
test/
└── (mettre à jour les tests des routes et formulaires concernés)
```

Brancher le gestionnaire d’erreurs dans `src/server.js` après l’enregistrement des routes et inclure la navigation commune dans toutes les vues.

---

## WI-15 — Tests fonctionnels et qualité

**Jalon** : Semaine 14 — Livraison finale  
**Priorité** : Obligatoire  
**Pré-requis** : WI-14

### Objectif

Vérifier réellement le fonctionnement de l’application et documenter les résultats.

Les tests sont obligatoires. Ils peuvent être exécutés manuellement; Jest, Supertest et un script `npm test` ne sont nécessaires que si l’équipe choisit d’automatiser les tests.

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

### Fichiers et arborescence proposés

```text
test/
├── equipment.test.js
├── incident.test.js
├── analysis.test.js
├── dashboard.test.js
└── incidentReport.test.js
docs/
├── TEST_PLAN.md
└── screenshots/
    └── (captures numérotées des scénarios exécutés)
```

Chaque test automatisé doit utiliser une base dédiée ou réinitialisée; conserver les résultats manuels dans `docs/TEST_PLAN.md`.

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

### Fichiers et arborescence proposés

```text
deliverables/
├── rapport-technique.docx
└── annexes/
    └── captures/
        └── (captures numérotées référencées dans le rapport)
```

Le rapport contient les sections obligatoires ci-dessus et ne doit inclure aucune clé API, aucun mot de passe ni donnée confidentielle.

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

### Fichiers et arborescence proposés

```text
deliverables/
├── presentation.pptx
└── plan-demonstration.md
docs/
└── screenshots/
    └── (captures utilisées dans les diapositives)
```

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

### Fichiers et arborescence proposés

```text
docs/
└── rehearsal/
    ├── repartition-des-passages.md
    ├── questions-probables.md
    └── sequence-de-demonstration.md
```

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

### Exemple de structure du paquet

```text
AI_Incident_Lab.zip
├── src/
├── public/
├── migrations/
├── seeds/
├── test/
├── data/
│   └── ai_incident.db
├── docs/
├── deliverables/
│   ├── rapport-technique.docx
│   └── presentation.pptx
├── knexfile.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md
```

Ne pas inclure `node_modules/`, `.env`, les clés API ou les fichiers temporaires. Vérifier l’installation et le démarrage du ZIP dans un nouveau dossier avant la remise.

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

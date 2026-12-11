# TP App

Application Node.js/Express en cours de développement. Le projet utilise Express, Bulma, Knex, SQLite et `dotenv`.

## Prérequis

- Node.js et npm installés.

## Installation

Depuis la racine du projet, dans PowerShell :

```powershell
npm ci
Copy-Item .env.example .env
```

Le fichier `.env` est local et ignoré par Git. Tu peux conserver le port par défaut (`3000`) ou le modifier dans `.env`.

## Lancement automatique

Pour installer les dépendances, préparer `.env`, migrer la base, charger les données de démonstration, démarrer Ollama si disponible et lancer l’application :

```powershell
npm run main
```

Puis ouvre <http://localhost:3000/incidents>.

## Démarrer le serveur

```powershell
npm start
```

Ouvre ensuite <http://localhost:3000>. Pour arrêter le serveur, utilise `Ctrl+C` dans le terminal.

La feuille de style Bulma est servie à <http://localhost:3000/bulma/bulma.min.css>. Les fichiers statiques de l’application se placent dans `public/`.

## Tests

Lancer les tests automatisés avec le test runner intégré à Node.js :

```powershell
npm test
```

Les tests de `test/` vérifient que le serveur répond sur `/` et que la feuille de style Bulma est accessible. Aucun paquet de test externe n’est nécessaire.

## Base de données

La base SQLite est créée à `data/ai_incident.db`. Depuis la racine du projet, utilise :

```powershell
npm run db:migrate
npm run db:seed
```

Pour annuler le dernier lot de migrations :

```powershell
npm run db:rollback
```

Pour créer une migration supplémentaire :

```powershell
npm run db:migrate:make -- nom_de_la_migration
```

Les seeds contiennent des données fictives de démonstration; ils ne remplacent pas un appel IA réel.

La fiche d’un incident affiche la comparaison technicien/IA, les décisions finales, le contexte figé et l’historique complet des analyses. Les trois cas obligatoires du WI-11 sont décrits dans [`docs/DEMO_CASES.md`](./docs/DEMO_CASES.md).

Le WI-13 ajoute une notification du navigateur à la réception d’une réponse réelle d’Ollama. Voir [`docs/DEFI_TECHNIQUE_B.md`](./docs/DEFI_TECHNIQUE_B.md) pour le fonctionnement et la procédure de démonstration.

## Configuration locale

Les variables locales se définissent dans `.env`. `PORT` configure le port du serveur et `DB_FILENAME` l’emplacement du fichier SQLite. Ne place aucune clé ou autre secret dans `.env.example` ni dans Git.

## Service IA

Le projet utilise Ollama en local pour le défi IA. Ollama permet d’exécuter un modèle sur la machine, sans carte bancaire ni clé API. Les variables `OLLAMA_BASE_URL` et `OLLAMA_MODEL` sont configurées dans `.env`.

Installation:
```powershell
irm https://ollama.com/install.ps1 | iex
```
Après l’installation d’Ollama, télécharger le modèle prévu par défaut :



```powershell
ollama pull llama3.2:3b
ollama serve
```

Ollama doit rester démarré pendant les tests de l’application. Si Ollama est indisponible, le serveur conserve une analyse avec l’état `failed` et peut afficher la réponse de démonstration enregistrée dans `src/services/ai-fallback.json`.

Variables disponibles :

- `AI_PROVIDER=ollama` : fournisseur actif;
- `OLLAMA_BASE_URL=http://127.0.0.1:11434` : URL de l’API Ollama locale;
- `OLLAMA_MODEL=llama3.2:3b` : modèle téléchargé;
- `AI_TIMEOUT_MS=30000` : délai maximal d’attente en millisecondes.

Le choix du service et sa justification sont documentés dans [`docs/choix-service-ia.md`](./docs/choix-service-ia.md).

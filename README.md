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

## Démarrer le serveur

```powershell
node src/server.js
```

Ouvre ensuite <http://localhost:3000>. Pour arrêter le serveur, utilise `Ctrl+C` dans le terminal.

La feuille de style Bulma est servie à <http://localhost:3000/bulma/bulma.min.css>. Les fichiers statiques de l’application se placent dans `public/`.

## Tests

Les tests du TP sont obligatoires. Pour le moment, ils peuvent être exécutés manuellement : démarrer le serveur, essayer les pages et les fonctionnalités dans un navigateur, puis noter les étapes, résultats attendus et résultats obtenus dans `docs/TEST_PLAN.md`.

Jest et Supertest ne sont nécessaires que si l’équipe choisit d’automatiser les tests. Le script `test` présent dans `package.json` est encore un script provisoire et ne lance pas de tests.

## Base de données

Knex est installé, mais sa configuration SQLite et les migrations/seeds doivent encore être préparées avant de pouvoir appliquer des changements à la base. N’exécute pas de commande de migration avant que le pilote SQLite compatible et les fichiers de migration soient en place.

## Configuration locale

Les variables locales se définissent dans `.env`. Seules les variables réellement utilisées par l’application doivent y être ajoutées. Ne place aucune clé ou autre secret dans `.env.example` ni dans Git.

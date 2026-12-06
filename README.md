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

## Configuration locale

Les variables locales se définissent dans `.env`. `PORT` configure le port du serveur et `DB_FILENAME` l’emplacement du fichier SQLite. Ne place aucune clé ou autre secret dans `.env.example` ni dans Git.

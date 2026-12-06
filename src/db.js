const path = require('node:path');
const knex = require('knex');

// DB_FILENAME permet aux tests d'utiliser une base temporaire.
const filename =
  process.env.DB_FILENAME || path.join(__dirname, '..', 'data', 'ai_incident.db');

module.exports = knex({
  client: 'sqlite3',
  connection: { filename },
  useNullAsDefault: true,
  pool: {
    // SQLite n'applique les clés étrangères (ON DELETE RESTRICT) que si on l'active.
    afterCreate: (conn, done) => conn.run('PRAGMA foreign_keys = ON', done)
  }
});
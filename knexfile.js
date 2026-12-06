const path = require('node:path');

require('dotenv').config();

module.exports = {
  development: {
    client: 'sqlite3',
    connection: {
      filename: path.resolve(__dirname, process.env.DB_FILENAME || 'data/ai_incident.db')
    },
    useNullAsDefault: true,
    pool: {
      afterCreate(connection, callback) {
        connection.run('PRAGMA foreign_keys = ON', (error) => {
          callback(error, connection);
        });
      }
    },
    migrations: {
      directory: path.join(__dirname, 'migrations'),
      tableName: 'knex_migrations'
    },
    seeds: {
      directory: path.join(__dirname, 'seeds')
    }
  }
};

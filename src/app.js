const express = require('express');
const path = require('node:path');
require('dotenv').config();

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/bulma', express.static(path.join(__dirname, '..', 'node_modules', 'bulma', 'css')));

app.get('/', (req, res) => res.redirect('/equipment'));
app.use(require('./routes'));

// 404 puis erreur générale
app.use((req, res) => res.status(404).json({ message: 'Ressource introuvable.' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Erreur interne du serveur.' });
});

module.exports = app;
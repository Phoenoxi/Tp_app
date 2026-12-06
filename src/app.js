const express = require('express');
const path = require('node:path');
require('dotenv').config();

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/bulma', express.static(path.join(__dirname, '..', 'node_modules', 'bulma', 'css')));

app.get('/', (req, res) => res.send('Serveur Express opérationnel'));

module.exports = app;

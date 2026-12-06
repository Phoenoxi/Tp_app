const express = require('express');
const path = require('node:path');
require('dotenv').config();

const app = express();

app.use(express.urlencoded({ extended: true })); //lit les données envoyées par les formulaires HTML
app.use(express.json());  // lit les données envoyées au format JSON.
app.use(express.static(path.join(__dirname, '..', 'public'))); //permet d’accéder aux fichiers dans public
app.use('/bulma', express.static(path.join(__dirname, '..', 'node_modules', 'bulma', 'css'))); // sert les fichiers CSS de Bulma sous l’adresse /bulma

app.get('/', (req, res) => res.send('Serveur Express opérationnel'));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Serveur démarré sur le port ${port}`));
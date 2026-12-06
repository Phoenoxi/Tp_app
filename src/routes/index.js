const path = require('node:path');
const express = require('express');

const router = express.Router();

router.get('/partials/navbar', (req, res) =>
  res.sendFile(path.join(__dirname, '..', 'views', 'partials', 'navbar.html'))
);
router.use(require('./equipmentRoutes'));
// WI-06 : router.use(require('./incidentRoutes'));

module.exports = router;
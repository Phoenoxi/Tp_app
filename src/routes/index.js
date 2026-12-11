const path = require('node:path');
const express = require('express');

const router = express.Router();

router.get('/partials/navbar', (req, res) =>
  res.sendFile(path.join(__dirname, '..', 'views', 'partials', 'navbar.html'))
);
router.use(require('./equipmentRoutes'));
router.use(require('./incidentRoutes'));
router.use(require('./equipmentRoutes'));
router.use(require('./incidentRoutes'));
router.use(require('./dashboardRoutes')); 

module.exports = router;
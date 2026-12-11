const express = require('express');
const c = require('../controllers/dashboardController');

const router = express.Router();

router.get('/dashboard', c.page);
router.get('/api/dashboard', c.stats);

module.exports = router;
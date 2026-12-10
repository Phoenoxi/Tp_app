const express = require('express');
const c = require('../controllers/incidentController');
const a = require('../controllers/analysisController');

const router = express.Router();

// Pages (/new avant /:id)
router.get('/incidents', c.pageIndex);
router.get('/incidents/new', c.pageCreate);
router.get('/incidents/:id', c.pageShow);
router.get('/incidents/:id/edit', c.pageEdit);

// API JSON (/options avant /:id)
router.get('/api/incidents/options', c.options);
router.get('/api/incidents', c.list);
router.get('/api/incidents/:id', c.get);
router.post('/api/incidents', c.create);
router.put('/api/incidents/:id', c.update);
router.delete('/api/incidents/:id', c.remove);
router.post('/api/incidents/:id/restore', c.restore);
router.get('/api/incidents/:id/analyses', a.list);
router.post('/api/incidents/:id/analyses', a.create);
router.get('/api/incidents/:id/analyses/:analysisId', a.get);
router.put('/api/incidents/:id/analyses/:analysisId/final', a.finalDecision);

module.exports = router;
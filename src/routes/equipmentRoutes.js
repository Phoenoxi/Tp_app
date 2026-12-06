const express = require('express');
const c = require('../controllers/equipmentController');

const router = express.Router();

// Pages (l'ordre compte : /new avant /:id)
router.get('/equipment', c.pageIndex);
router.get('/equipment/new', c.pageCreate);
router.get('/equipment/:id/edit', c.pageEdit);

// API JSON
router.get('/api/equipment', c.list);
router.get('/api/equipment/types', c.types);
router.get('/api/equipment/:id', c.get);
router.post('/api/equipment', c.create);
router.put('/api/equipment/:id', c.update);
router.delete('/api/equipment/:id', c.remove);

module.exports = router;
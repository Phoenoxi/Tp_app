const path = require('node:path');
const service = require('../services/incidentService');
const equipmentService = require('../services/equipmentService');
const { CATEGORIES, PRIORITIES, STATUSES } = require('../constants');

const view = (name) => path.join(__dirname, '..', 'views', 'incidents', name);

exports.pageIndex = (req, res) => res.sendFile(view('index.html'));
exports.pageCreate = (req, res) => res.sendFile(view('create.html'));
exports.pageShow = (req, res) => res.sendFile(view('show.html'));
exports.pageEdit = (req, res) => res.sendFile(view('edit.html'));

function handle(fn) {
  return async (req, res, next) => {
    try {
      await fn(req, res);
    } catch (err) {
      if (err instanceof service.ValidationError) return res.status(400).json({ message: 'Les données contiennent des erreurs.', errors: err.errors });
      if (err instanceof service.NotFoundError) return res.status(404).json({ message: err.message });
      if (err instanceof service.ConflictError) return res.status(409).json({ message: err.message });
      next(err);
    }
  };
}

// Listes de valeurs + équipements pour les formulaires et les filtres.
exports.options = handle(async (req, res) => {
  const equipment = await equipmentService.list();
  res.json({
    categories: CATEGORIES,
    priorities: PRIORITIES,
    statuses: STATUSES,
    equipment: equipment.map((e) => ({ id: e.id, name: e.name, type: e.type }))
  });
});
exports.list = handle(async (req, res) => res.json(await service.list(req.query)));
exports.get = handle(async (req, res) => res.json(await service.getById(req.params.id)));
exports.create = handle(async (req, res) => res.status(201).json(await service.create(req.body)));
exports.update = handle(async (req, res) => res.json(await service.update(req.params.id, req.body)));
exports.remove = handle(async (req, res) => res.json(await service.remove(req.params.id)));
exports.restore = handle(async (req, res) => res.json(await service.restore(req.params.id)));
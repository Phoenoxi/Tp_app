const path = require('node:path');
const service = require('../services/equipmentService');

const view = (name) => path.join(__dirname, '..', 'views', 'equipment', name);

// Pages HTML
exports.pageIndex = (req, res) => res.sendFile(view('index.html'));
exports.pageCreate = (req, res) => res.sendFile(view('create.html'));
exports.pageEdit = (req, res) => res.sendFile(view('edit.html'));

// Transforme les erreurs du service en réponses HTTP claires.
function handle(fn) {
  return async (req, res, next) => {
    try {
      await fn(req, res);
    } catch (err) {
      if (err instanceof service.ValidationError) return res.status(400).json({ message: 'Le formulaire contient des erreurs.', errors: err.errors });
      if (err instanceof service.NotFoundError) return res.status(404).json({ message: err.message });
      if (err instanceof service.EquipmentInUseError) return res.status(409).json({ message: err.message, incident_count: err.count });
      next(err);
    }
  };
}

exports.list = handle(async (req, res) => {
  res.json(await service.list({ search: req.query.q, type: req.query.type }));
});
exports.types = handle(async (req, res) => res.json(await service.listTypes()));
exports.get = handle(async (req, res) => res.json(await service.getById(req.params.id)));
exports.create = handle(async (req, res) => res.status(201).json(await service.create(req.body)));
exports.update = handle(async (req, res) => res.json(await service.update(req.params.id, req.body)));
exports.remove = handle(async (req, res) => {
  await service.remove(req.params.id);
  res.status(204).end();
});
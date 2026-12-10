const service = require('../services/analysisService');
const incidentService = require('../services/incidentService');
const aiService = require('../services/aiService');

function handle(fn) {
  return async (req, res, next) => {
    try {
      await fn(req, res);
    } catch (err) {
      if (err instanceof service.AnalysisValidationError) {
        return res.status(400).json({ message: 'Les données de l’analyse sont invalides.', errors: err.errors });
      }
      if (err instanceof incidentService.ValidationError) {
        return res.status(400).json({ message: 'Les données contiennent des erreurs.', errors: err.errors });
      }
      if (err instanceof incidentService.NotFoundError) {
        return res.status(404).json({ message: err.message });
      }
      if (err instanceof incidentService.ConflictError) {
        return res.status(409).json({ message: err.message });
      }
      if (err instanceof aiService.AiUnavailableError) {
        return res.status(503).json({
          message: err.message,
          analysis: err.analysis,
          fallback: err.fallback
        });
      }
      next(err);
    }
  };
}

exports.list = handle(async (req, res) => {
  res.json(await service.listByIncident(req.params.id));
});

exports.create = handle(async (req, res) => {
  res.status(201).json(await service.create(req.params.id, req.body));
});

exports.get = handle(async (req, res) => {
  const analysis = await service.getById(req.params.analysisId);
  if (analysis.incident_id !== Number(req.params.id)) {
    return res.status(404).json({ message: 'Analyse introuvable.' });
  }
  res.json(analysis);
});

exports.finalDecision = handle(async (req, res) => {
  res.json(await service.setFinalDecision(req.params.id, req.params.analysisId, req.body));
});

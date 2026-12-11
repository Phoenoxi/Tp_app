const path = require('node:path');
const service = require('../services/dashboardService');

exports.page = (req, res) => res.sendFile(path.join(__dirname, '..', 'views', 'dashboard', 'index.html'));

exports.stats = async (req, res, next) => {
  try {
    res.json(await service.getStats());
  } catch (err) {
    next(err);
  }
};
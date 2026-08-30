/**
 * Thermal Routing Optimizer Controller.
 */

const thermalRoutingService = require('../services/thermalRoutingService');

const routeController = {
  getLandmarks(req, res) {
    return res.json(thermalRoutingService.getLandmarks());
  },

  async calculateRoutes(req, res) {
    try {
      const { origin, destination, foodCargo, ambientTemp } = req.body;
      const result = await thermalRoutingService.calculateCandidateRoutes({
        origin,
        destination,
        foodCargo,
        ambientTemp
      });
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
};

module.exports = routeController;

/**
 * Thermal Microclimate & Road Segment Controller.
 */

const memoryStore = require('../services/dbFallback');
const mlClient = require('../services/mlClient');

const thermalController = {
  getThermalZones(req, res) {
    try {
      const zones = memoryStore.get('thermalZones');
      return res.json(zones);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  async predictMicroclimate(req, res) {
    try {
      const pred = await mlClient.predictThermal(req.body);
      return res.json(pred);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  async evaluateFoodRisk(req, res) {
    try {
      const risk = await mlClient.predictDegradation(req.body);
      return res.json(risk);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
};

module.exports = thermalController;

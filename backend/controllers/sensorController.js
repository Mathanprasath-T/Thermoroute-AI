/**
 * Sensor Telemetry Controller.
 */

const memoryStore = require('../services/dbFallback');

const sensorController = {
  getReadings(req, res) {
    try {
      const { vehicleId, deliveryId, limit = 50 } = req.query;
      let readings = memoryStore.get('sensorReadings');
      if (vehicleId) readings = readings.filter(r => r.vehicleId === vehicleId);
      if (deliveryId) readings = readings.filter(r => r.deliveryId === deliveryId);

      readings.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      return res.json(readings.slice(0, parseInt(limit)));
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  ingestReading(req, res) {
    try {
      const reading = {
        readingId: `RDG-${Date.now()}`,
        timestamp: new Date(),
        ...req.body
      };
      memoryStore.insert('sensorReadings', reading);
      return res.status(201).json(reading);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
};

module.exports = sensorController;

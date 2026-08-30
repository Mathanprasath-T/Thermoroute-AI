/**
 * Vehicle Fleet Controller.
 */

const memoryStore = require('../services/dbFallback');

const vehicleController = {
  getVehicles(req, res) {
    try {
      const vehicles = memoryStore.get('vehicles');
      return res.json(vehicles);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  getVehicleById(req, res) {
    try {
      const { id } = req.params;
      const vehicle = memoryStore.findById('vehicles', id, 'vehicleId');
      if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
      return res.json(vehicle);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  createVehicle(req, res) {
    try {
      const { name, type, capacityKg, sensorId } = req.body;
      const vehicleId = `VH-00${memoryStore.get('vehicles').length + 1}`;
      const newVehicle = {
        vehicleId,
        name: name || `Reefer Fleet ${vehicleId}`,
        type: type || 'Refrigerated Electric Van',
        capacityKg: capacityKg || 350,
        sensorId: sensorId || `SNS-${vehicleId}`,
        status: 'available',
        sensorStatus: 'active',
        batteryPct: 92,
        currentLocation: { lat: 11.6643, lng: 78.1460 },
        heading: 90,
        speedKmh: 0,
        currentTemperature: 4.0,
        currentHumidity: 58,
        activeDeliveryId: null,
        lastTelemetryAt: new Date()
      };
      memoryStore.insert('vehicles', newVehicle);
      return res.status(201).json(newVehicle);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
};

module.exports = vehicleController;

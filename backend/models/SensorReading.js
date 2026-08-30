const mongoose = require('mongoose');

const SensorReadingSchema = new mongoose.Schema({
  readingId: { type: String, required: true, unique: true },
  vehicleId: { type: String, required: true, index: true },
  deliveryId: { type: String, default: null, index: true },
  temperature: { type: Number, required: true },
  humidity: { type: Number, default: 55 },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  speedKmh: { type: Number, default: 25 },
  ambientRoadTemp: { type: Number, default: 34.0 },
  thermalRisk: { type: Number, default: 0.4 },
  isEstimatedFallback: { type: Boolean, default: false },
  sensorStatus: { type: String, default: 'active' },
  timestamp: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.model('SensorReading', SensorReadingSchema);

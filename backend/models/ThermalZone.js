const mongoose = require('mongoose');

const ThermalZoneSchema = new mongoose.Schema({
  zoneId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, default: '' },
  center: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  radiusMeters: { type: Number, default: 450 },
  polygonCoordinates: { type: Array, default: [] }, // Array of [lat, lng]
  currentTemperature: { type: Number, required: true },
  humidity: { type: Number, default: 52 },
  treeCoverPct: { type: Number, default: 12 },
  buildingDensityPct: { type: Number, default: 85 },
  surfaceType: { 
    type: String, 
    enum: ['asphalt', 'concrete', 'pavers', 'green'], 
    default: 'asphalt' 
  },
  solarExposure: { type: Number, default: 0.88 }, // 0.0 - 1.0
  windFactor: { type: Number, default: 1.5 },
  thermalRisk: { type: Number, required: true }, // 0.00 - 1.00
  riskCategory: { 
    type: String, 
    enum: ['Low', 'Moderate', 'High', 'Critical'], 
    default: 'Moderate' 
  },
  satelliteLst: { type: Number, default: 41.2 },
  historicalAvgTemp: { type: Number, default: 37.5 },
  lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ThermalZone', ThermalZoneSchema);

const mongoose = require('mongoose');

const RouteOptionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  distanceKm: { type: Number, required: true },
  durationMin: { type: Number, required: true },
  avgTemperature: { type: Number, required: true },
  thermalRisk: { type: Number, required: true },
  thermalExposureUnits: { type: Number, required: true },
  foodRiskCost: { type: Number, default: 0 },
  totalScore: { type: Number, default: 0 },
  isRecommended: { type: Boolean, default: false },
  explanation: { type: String, default: '' },
  waypoints: { type: Array, default: [] }, // Array of [lat, lng]
  segments: { type: Array, default: [] }
}, { _id: false });

const DeliverySchema = new mongoose.Schema({
  deliveryId: { type: String, required: true, unique: true },
  driverId: { type: String, required: true },
  driverName: { type: String, required: true },
  vehicleId: { type: String, required: true },
  vehicleName: { type: String, default: 'Smart Cold Van' },
  origin: {
    name: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  destination: {
    name: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  cargo: {
    foodId: { type: String, required: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    quantityKg: { type: Number, required: true },
    startingQuality: { type: Number, default: 98 },
    initialTemperature: { type: Number, default: 4.0 },
    optimalTemperatureMin: { type: Number, default: 0 },
    optimalTemperatureMax: { type: Number, default: 4 },
    criticalTemperature: { type: Number, default: 28 },
    thermalSensitivity: { type: Number, default: 0.92 },
    baseShelfLifeHours: { type: Number, default: 48 }
  },
  priority: { type: String, enum: ['standard', 'high', 'urgent'], default: 'high' },
  maxAcceptableTemperature: { type: Number, default: 10.0 },
  maxDeliveryTimeMin: { type: Number, default: 45 },
  
  // Routes
  recommendedRoute: { type: RouteOptionSchema, required: true },
  alternativeRoutes: [RouteOptionSchema],
  activeRoute: { type: RouteOptionSchema, required: true },
  currentWaypointIndex: { type: Number, default: 0 },
  
  // Real-time dynamic state
  status: { 
    type: String, 
    enum: ['pending', 'in_transit', 'completed', 'diverted', 'delayed', 'cancelled'], 
    default: 'pending' 
  },
  thermalBudgetRemaining: { type: Number, default: 100.0 }, // 100 -> 0%
  currentQualityScore: { type: Number, default: 98.0 }, // 100 -> 0
  spoilageRisk: { type: Number, default: 0.05 }, // 0.00 - 1.00
  spoilageRiskCategory: { 
    type: String, 
    enum: ['Low', 'Moderate', 'High', 'Critical'], 
    default: 'Low' 
  },
  estimatedShelfLifeHours: { type: Number, default: 48.0 },
  formattedShelfLife: { type: String, default: '48h 00m' },
  
  // Live Telemetry
  currentLocation: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  currentTemperature: { type: Number, default: 4.2 },
  currentAmbientRoadTemp: { type: Number, default: 34.5 },
  currentHumidity: { type: Number, default: 58 },
  currentSpeedKmh: { type: Number, default: 28 },
  currentThermalZoneName: { type: String, default: 'Standard Transit Corridor' },
  
  // Cooling Actions Applied
  coolingActions: [{
    action: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    appliedBy: { type: String, default: 'Driver' },
    status: { type: String, default: 'completed' }
  }],
  
  // History and summary stats
  temperatureHistory: [{
    temp: Number,
    roadTemp: Number,
    budget: Number,
    quality: Number,
    timestamp: { type: Date, default: Date.now }
  }],
  
  createdAt: { type: Date, default: Date.now },
  startedAt: { type: Date, default: null },
  completedAt: { type: Date, default: null }
});

module.exports = mongoose.model('Delivery', DeliverySchema);

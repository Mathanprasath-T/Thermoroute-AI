const mongoose = require('mongoose');

const VehicleSchema = new mongoose.Schema({
  vehicleId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['Refrigerated Electric Van', 'Insulated E-Cargo Bike', 'Standard Delivery Van', 'Smart Cold Box Fleet'], 
    default: 'Refrigerated Electric Van' 
  },
  capacityKg: { type: Number, default: 350 },
  sensorId: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['available', 'in_transit', 'maintenance', 'cooling'], 
    default: 'available' 
  },
  sensorStatus: { 
    type: String, 
    enum: ['active', 'offline', 'degraded'], 
    default: 'active' 
  },
  batteryPct: { type: Number, default: 85 },
  currentLocation: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  heading: { type: Number, default: 90 },
  speedKmh: { type: Number, default: 0 },
  currentTemperature: { type: Number, default: 4.2 },
  currentHumidity: { type: Number, default: 60 },
  activeDeliveryId: { type: String, default: null },
  lastTelemetryAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Vehicle', VehicleSchema);

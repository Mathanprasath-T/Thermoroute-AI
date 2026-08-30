const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema({
  alertId: { type: String, required: true, unique: true },
  deliveryId: { type: String, required: true, index: true },
  vehicleId: { type: String, required: true },
  driverId: { type: String, default: null },
  severity: { 
    type: String, 
    enum: ['INFO', 'WARNING', 'HIGH', 'CRITICAL'], 
    default: 'WARNING' 
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  zoneName: { type: String, default: '' },
  predictedTemperature: { type: Number, default: 38.5 },
  recommendedAction: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['active', 'acknowledged', 'resolved'], 
    default: 'active' 
  },
  isActionCompleted: { type: Boolean, default: false },
  actionCompletedAt: { type: Date, default: null },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Alert', AlertSchema);

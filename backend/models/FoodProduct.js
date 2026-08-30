const mongoose = require('mongoose');

const FoodProductSchema = new mongoose.Schema({
  foodId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['leafy_greens', 'berries', 'soft_vegetables', 'root_vegetables', 'dairy', 'herbs'], 
    required: true 
  },
  optimalTemperatureMin: { type: Number, required: true, default: 0 },
  optimalTemperatureMax: { type: Number, required: true, default: 4 },
  criticalTemperature: { type: Number, required: true, default: 28 },
  baseShelfLifeHours: { type: Number, required: true, default: 48 },
  thermalSensitivity: { type: Number, required: true, default: 0.90 }, // 0.0 - 1.0
  humidityOptimumMin: { type: Number, default: 85 },
  humidityOptimumMax: { type: Number, default: 95 },
  icon: { type: String, default: 'salad' },
  spoilageMechanism: { type: String, default: 'Rapid enzymatic breakdown, moisture wilting & cellular collapse' },
  coolingProtocol: { type: String, default: 'Reflective insulation blanket + active airflow circulation' }
});

module.exports = mongoose.model('FoodProduct', FoodProductSchema);

const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['dispatcher', 'driver', 'analyst', 'admin'], 
    default: 'dispatcher' 
  },
  phone: { type: String, default: '+1 (555) 019-2834' },
  avatar: { type: String, default: '' },
  assignedVehicleId: { type: String, default: null },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);

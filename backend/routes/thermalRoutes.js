const express = require('express');
const router = express.Router();
const thermalController = require('../controllers/thermalController');

router.get('/zones', thermalController.getThermalZones);
router.post('/predict', thermalController.predictMicroclimate);
router.post('/food-risk', thermalController.evaluateFoodRisk);

module.exports = router;

const express = require('express');
const router = express.Router();
const simulationController = require('../controllers/simulationController');

router.get('/state', simulationController.getState);
router.post('/temperature', simulationController.setTemperature);
router.post('/humidity', simulationController.setHumidity);
router.post('/heat-spike', simulationController.triggerHeatSpike);
router.post('/sensor-failure', simulationController.toggleSensorFailure);
router.post('/reset', simulationController.resetScenario);

module.exports = router;

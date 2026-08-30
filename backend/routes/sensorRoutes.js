const express = require('express');
const router = express.Router();
const sensorController = require('../controllers/sensorController');

router.get('/readings', sensorController.getReadings);
router.post('/readings', sensorController.ingestReading);

module.exports = router;

const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');

router.get('/overview', analyticsController.getOverview);
router.get('/thermal-trends', analyticsController.getThermalTrends);
router.get('/heat-zones', analyticsController.getHeatZonesRanked);
router.get('/report', analyticsController.generateAuditReport);

module.exports = router;


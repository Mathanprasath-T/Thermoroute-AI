const express = require('express');
const router = express.Router();
const routeController = require('../controllers/routeController');

router.get('/landmarks', routeController.getLandmarks);
router.post('/calculate', routeController.calculateRoutes);
router.post('/optimize', routeController.calculateRoutes);

module.exports = router;

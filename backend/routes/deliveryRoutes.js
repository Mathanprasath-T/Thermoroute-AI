const express = require('express');
const router = express.Router();
const deliveryController = require('../controllers/deliveryController');

router.get('/', deliveryController.getDeliveries);
router.post('/', deliveryController.createDelivery);
router.get('/:id', deliveryController.getDeliveryById);
router.post('/:id/start', deliveryController.startDelivery);
router.post('/:id/complete', deliveryController.completeDelivery);
router.post('/:id/cool', deliveryController.applyCoolingAction);
router.post('/:id/divert', deliveryController.divertRoute);
router.delete('/:id', deliveryController.deleteDelivery);

module.exports = router;

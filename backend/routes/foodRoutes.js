const express = require('express');
const router = express.Router();
const foodController = require('../controllers/foodController');

router.get('/', foodController.getFoodProducts);
router.get('/:id', foodController.getFoodById);

module.exports = router;

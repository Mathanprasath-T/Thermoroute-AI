/**
 * Food Product Thermal Profile Catalog Controller.
 */

const memoryStore = require('../services/dbFallback');

const foodController = {
  getFoodProducts(req, res) {
    try {
      const foodProducts = memoryStore.get('foodProducts');
      return res.json(foodProducts);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  getFoodById(req, res) {
    try {
      const { id } = req.params;
      const item = memoryStore.findById('foodProducts', id, 'foodId');
      if (!item) return res.status(404).json({ error: 'Food profile not found' });
      return res.json(item);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
};

module.exports = foodController;

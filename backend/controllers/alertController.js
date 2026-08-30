/**
 * Alert Management Controller.
 */

const memoryStore = require('../services/dbFallback');
const alertEngine = require('../services/alertEngine');

const alertController = {
  getAlerts(req, res) {
    try {
      const { status, deliveryId, severity } = req.query;
      let alerts = memoryStore.get('alerts');
      if (status) alerts = alerts.filter(a => a.status === status);
      if (deliveryId) alerts = alerts.filter(a => a.deliveryId === deliveryId);
      if (severity) alerts = alerts.filter(a => a.severity === severity);

      alerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      return res.json(alerts);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  getCoolingCatalog(req, res) {
    return res.json(alertEngine.getCoolingActionCatalog());
  },

  acknowledgeAlert(req, res) {
    try {
      const { id } = req.params;
      const alert = memoryStore.findById('alerts', id, 'alertId');
      if (!alert) return res.status(404).json({ error: 'Alert not found' });

      alert.status = 'acknowledged';
      memoryStore.update('alerts', { alertId: alert.alertId }, alert);
      return res.json({ message: 'Alert acknowledged', alert });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  resolveAlert(req, res) {
    try {
      const { id } = req.params;
      const alert = memoryStore.findById('alerts', id, 'alertId');
      if (!alert) return res.status(404).json({ error: 'Alert not found' });

      alert.status = 'resolved';
      alert.isActionCompleted = true;
      alert.actionCompletedAt = new Date();
      memoryStore.update('alerts', { alertId: alert.alertId }, alert);
      return res.json({ message: 'Alert resolved', alert });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
};

module.exports = alertController;

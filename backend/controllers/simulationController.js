/**
 * Simulation Control & Judge Interactive Demo Panel Controller.
 */

const simulator = require('../services/sensorSimulator');
const memoryStore = require('../services/dbFallback');
const seedDatabase = require('../seed/seedData');

const simulationController = {
  getState(req, res) {
    return res.json({
      isRunning: simulator.isRunning,
      ambientTemperature: simulator.globalAmbientOverride,
      humidity: simulator.globalHumidityOverride,
      heatSpikeActive: simulator.heatSpikeActive,
      sensorFailureMap: simulator.sensorFailureMap,
      activeCoolingMap: simulator.activeCoolingMap,
      disclaimer: 'DEMO SIMULATION MODE: Environmental and telemetry values are simulated for research & demonstration.'
    });
  },

  setTemperature(req, res) {
    const { temperature } = req.body;
    if (temperature !== undefined) {
      simulator.setAmbientTemperature(temperature);
    }
    return res.json({
      message: `Ambient temperature set to ${simulator.globalAmbientOverride}°C`,
      ambientTemperature: simulator.globalAmbientOverride
    });
  },

  setHumidity(req, res) {
    const { humidity } = req.body;
    if (humidity !== undefined) {
      simulator.setHumidity(humidity);
    }
    return res.json({
      message: `Humidity set to ${simulator.globalHumidityOverride}%`,
      humidity: simulator.globalHumidityOverride
    });
  },

  triggerHeatSpike(req, res) {
    const { active = true } = req.body;
    simulator.triggerHeatSpike(active);
    if (simulator.io) {
      simulator.io.emit('simulation:heat_spike', { active });
    }
    return res.json({
      message: `Heat spike ${active ? 'ACTIVATED (+5.5°C)' : 'DEACTIVATED'}`,
      heatSpikeActive: active
    });
  },

  toggleSensorFailure(req, res) {
    const { vehicleId = 'VH-001', isFailed = true } = req.body;
    simulator.toggleSensorFailure(vehicleId, isFailed);
    if (simulator.io) {
      simulator.io.emit('simulation:sensor_failure', {
        vehicleId,
        isFailed,
        statusText: isFailed ? 'SENSOR OFFLINE - Using ML Microclimate Predictive Estimate' : 'SENSOR ONLINE'
      });
    }
    return res.json({
      message: `Vehicle ${vehicleId} sensor failure status: ${isFailed}`,
      vehicleId,
      isFailed,
      status: isFailed ? 'offline_fallback' : 'active'
    });
  },

  async resetScenario(req, res) {
    try {
      console.log('[Simulation] Resetting demo scenario...');
      await seedDatabase(true);
      simulator.heatSpikeActive = false;
      simulator.sensorFailureMap = {};
      simulator.activeCoolingMap = {};
      simulator.globalAmbientOverride = 35.0;

      if (simulator.io) {
        simulator.io.emit('simulation:reset', { message: 'Demo scenario reset to initial state' });
      }

      return res.json({
        message: 'Demo scenario reset successfully. Ready for 2-3 minute Lettuce live demonstration.',
        activeDeliveryId: 'DEL-1001'
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
};

module.exports = simulationController;

/**
 * Real-Time IoT Sensor & Vehicle Telemetry Simulator.
 * Simulates GPS movement, ambient street microclimates, thermal budget degradation,
 * sensor hardware failure fallbacks, and real-time Socket.IO broadcasts.
 */

const memoryStore = require('./dbFallback');
const thermalBudgetEngine = require('./thermalBudgetEngine');
const alertEngine = require('./alertEngine');
const mlClient = require('./mlClient');

class SensorSimulator {
  constructor() {
    this.io = null;
    this.timer = null;
    this.isRunning = false;
    this.simSpeedMultiplier = 1; // 1x, 2x, 5x
    this.globalAmbientOverride = 35.0;
    this.globalHumidityOverride = 55.0;
    this.sensorFailureMap = {}; // vehicleId -> boolean
    this.heatSpikeActive = false;
    this.activeCoolingMap = {}; // deliveryId -> boolean
  }

  setSocketIO(io) {
    this.io = io;
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    console.log('[Simulator] Real-time IoT sensor simulation started.');
    this.timer = setInterval(() => this.tick(), 3000);
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.isRunning = false;
    console.log('[Simulator] Real-time simulation stopped.');
  }

  setAmbientTemperature(temp) {
    this.globalAmbientOverride = parseFloat(temp);
    console.log(`[Simulator] Global ambient temperature set to ${this.globalAmbientOverride}°C`);
  }

  setHumidity(humidity) {
    this.globalHumidityOverride = parseFloat(humidity);
  }

  triggerHeatSpike(active = true) {
    this.heatSpikeActive = active;
    console.log(`[Simulator] Heat spike ${active ? 'ACTIVATED (+5.5°C)' : 'DEACTIVATED'}`);
  }

  toggleSensorFailure(vehicleId, isFailed) {
    this.sensorFailureMap[vehicleId] = isFailed;
    console.log(`[Simulator] Vehicle ${vehicleId} sensor failure status: ${isFailed}`);
  }

  setCoolingActive(deliveryId, active = true) {
    this.activeCoolingMap[deliveryId] = active;
    console.log(`[Simulator] Delivery ${deliveryId} cooling active: ${active}`);
  }

  async tick() {
    const deliveries = memoryStore.find('deliveries', { status: 'in_transit' });
    if (deliveries.length === 0) return;

    for (const delivery of deliveries) {
      await this.simulateDeliveryStep(delivery);
    }
  }

  async simulateDeliveryStep(delivery) {
    const waypoints = delivery.activeRoute?.waypoints || [];
    if (waypoints.length === 0) return;

    let currentIndex = delivery.currentWaypointIndex || 0;
    
    // Check if delivery reached final destination
    if (currentIndex >= waypoints.length - 1) {
      delivery.status = 'completed';
      delivery.completedAt = new Date();
      delivery.currentSpeedKmh = 0;
      memoryStore.update('deliveries', { deliveryId: delivery.deliveryId }, delivery);
      
      // Update vehicle
      const vehicle = memoryStore.findOne('vehicles', { vehicleId: delivery.vehicleId });
      if (vehicle) {
        vehicle.status = 'available';
        vehicle.speedKmh = 0;
        memoryStore.update('vehicles', { vehicleId: vehicle.vehicleId }, vehicle);
      }

      if (this.io) {
        this.io.emit('delivery:completed', {
          deliveryId: delivery.deliveryId,
          completedAt: delivery.completedAt,
          finalQuality: delivery.currentQualityScore,
          remainingBudget: delivery.thermalBudgetRemaining,
          spoilageAvoidedPct: 34.2
        });
      }
      return;
    }

    // Step forward towards next waypoint
    currentIndex++;
    delivery.currentWaypointIndex = currentIndex;
    const currentCoord = waypoints[currentIndex];
    delivery.currentLocation = { lat: currentCoord[0], lng: currentCoord[1] };

    // 1. Determine Local Road Microclimate
    let localAmbient = this.globalAmbientOverride;
    if (this.heatSpikeActive) {
      localAmbient += 5.5; // Extreme asphalt heat wave
    }

    // Check proximity to high heat zones
    const zones = memoryStore.get('thermalZones');
    let activeZoneName = 'Standard Urban Corridor';
    let zoneRisk = 0.35;
    let zoneTemp = localAmbient;

    for (const zone of zones) {
      const dLat = Math.abs(zone.center.lat - currentCoord[0]);
      const dLng = Math.abs(zone.center.lng - currentCoord[1]);
      if (dLat < 0.005 && dLng < 0.005) {
        activeZoneName = zone.name;
        zoneRisk = zone.thermalRisk;
        zoneTemp = zone.currentTemperature + (this.heatSpikeActive ? 3.5 : 0);
        break;
      }
    }

    // If Route is the Green Canopy Route, apply microclimate shading
    if (delivery.activeRoute?.type === 'thermal_safe' || delivery.activeRoute?.id === 'ROUTE-THERMAL-SAFE') {
      zoneTemp = Math.max(30.0, zoneTemp - 4.5);
      zoneRisk = Math.max(0.15, zoneRisk - 0.35);
      activeZoneName = 'Green Canopy Protected Corridor';
    }

    delivery.currentAmbientRoadTemp = Math.round(zoneTemp * 10) / 10;
    delivery.currentThermalZoneName = activeZoneName;
    delivery.currentHumidity = this.globalHumidityOverride;
    delivery.currentSpeedKmh = Math.floor(22 + Math.random() * 12);

    // Check Sensor Hardware Status (Failure Simulation)
    const isSensorFailed = !!this.sensorFailureMap[delivery.vehicleId];
    let isEstimatedFallback = false;
    let measuredTemp = delivery.currentTemperature;

    if (isSensorFailed) {
      isEstimatedFallback = true;
      // Use ML microclimate predictive model instead of hardware reading
      const mlPred = await mlClient.predictThermal({
        regional_temp: this.globalAmbientOverride,
        humidity: this.globalHumidityOverride,
        solar_radiation: 0.88,
        tree_cover_pct: delivery.activeRoute?.type === 'thermal_safe' ? 55 : 10,
        building_density: 75,
        surface_type: delivery.activeRoute?.type === 'thermal_safe' ? 'green' : 'asphalt'
      });
      measuredTemp = Math.round((mlPred.predictedTemperature - 30.0) * 0.2 + 4.5 * 10) / 10;
    } else {
      // Normal reading: cargo core temp gently tracks ambient with thermal inertia
      const coolingActive = !!this.activeCoolingMap[delivery.deliveryId];
      if (coolingActive) {
        measuredTemp = Math.max(3.8, measuredTemp - 0.4);
      } else if (delivery.currentAmbientRoadTemp > 36.0) {
        measuredTemp = Math.min(18.0, measuredTemp + 0.3);
      } else {
        measuredTemp = Math.max(4.0, Math.min(12.0, measuredTemp + 0.1));
      }
      measuredTemp = Math.round(measuredTemp * 10) / 10;
    }

    delivery.currentTemperature = measuredTemp;

    // 2. Compute Dynamic Thermal Budget Decay
    const isCooling = !!this.activeCoolingMap[delivery.deliveryId];
    const stepDurationHours = (3.0 / 60.0); // 3 minutes simulated per tick
    
    const budgetResult = thermalBudgetEngine.calculateExposureStep({
      currentBudget: delivery.thermalBudgetRemaining,
      cargoTemp: measuredTemp,
      ambientRoadTemp: delivery.currentAmbientRoadTemp,
      durationHours: stepDurationHours,
      foodSensitivity: delivery.cargo?.thermalSensitivity || 0.92,
      criticalTemp: delivery.cargo?.criticalTemperature || 28.0,
      environmentalRisk: zoneRisk,
      coolingActive: isCooling
    });

    delivery.thermalBudgetRemaining = budgetResult.remainingBudget;

    // 3. Compute Food Quality Degradation & Remaining Shelf Life
    const elapsedMinutes = (currentIndex + 1) * 3;
    const foodEval = await thermalBudgetEngine.evaluateFoodState({
      foodCargo: delivery.cargo,
      currentBudget: delivery.thermalBudgetRemaining,
      currentTemp: measuredTemp,
      ambientRoadTemp: delivery.currentAmbientRoadTemp,
      elapsedHours: elapsedMinutes / 60.0,
      humidity: delivery.currentHumidity
    });

    delivery.currentQualityScore = foodEval.qualityScore;
    delivery.spoilageRisk = foodEval.spoilageRisk;
    delivery.spoilageRiskCategory = foodEval.spoilageRiskCategory;
    delivery.estimatedShelfLifeHours = foodEval.estimatedRemainingShelfLifeHours;
    delivery.formattedShelfLife = foodEval.formattedShelfLife;

    // Append to temperature history
    if (!delivery.temperatureHistory) delivery.temperatureHistory = [];
    delivery.temperatureHistory.push({
      temp: measuredTemp,
      roadTemp: delivery.currentAmbientRoadTemp,
      budget: delivery.thermalBudgetRemaining,
      quality: delivery.currentQualityScore,
      timestamp: new Date()
    });
    if (delivery.temperatureHistory.length > 50) {
      delivery.temperatureHistory.shift();
    }

    // 4. Evaluate and Trigger Proactive Cooling Alerts
    const newAlerts = alertEngine.evaluateAlerts({
      delivery,
      currentTemp: measuredTemp,
      ambientRoadTemp: delivery.currentAmbientRoadTemp,
      thermalBudget: delivery.thermalBudgetRemaining,
      zoneName: activeZoneName,
      thermalRisk: zoneRisk
    });

    for (const alt of newAlerts) {
      // Check if alert was already created recently
      const existing = memoryStore.findOne('alerts', { deliveryId: delivery.deliveryId, title: alt.title });
      if (!existing) {
        memoryStore.insert('alerts', alt);
        if (this.io) {
          this.io.emit('alert:new', alt);
        }
      }
    }

    // 5. Update Stores and Broadcast via Socket.IO
    memoryStore.update('deliveries', { deliveryId: delivery.deliveryId }, delivery);

    // Save Sensor Reading
    const sensorReading = {
      readingId: `RDG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      vehicleId: delivery.vehicleId,
      deliveryId: delivery.deliveryId,
      temperature: measuredTemp,
      humidity: delivery.currentHumidity,
      latitude: currentCoord[0],
      longitude: currentCoord[1],
      speedKmh: delivery.currentSpeedKmh,
      ambientRoadTemp: delivery.currentAmbientRoadTemp,
      thermalRisk: zoneRisk,
      isEstimatedFallback,
      sensorStatus: isSensorFailed ? 'offline' : 'active',
      timestamp: new Date()
    };
    memoryStore.insert('sensorReadings', sensorReading);

    // Update Vehicle
    const vehicle = memoryStore.findOne('vehicles', { vehicleId: delivery.vehicleId });
    if (vehicle) {
      vehicle.currentLocation = delivery.currentLocation;
      vehicle.currentTemperature = measuredTemp;
      vehicle.currentHumidity = delivery.currentHumidity;
      vehicle.speedKmh = delivery.currentSpeedKmh;
      vehicle.sensorStatus = isSensorFailed ? 'offline' : 'active';
      vehicle.lastTelemetryAt = new Date();
      memoryStore.update('vehicles', { vehicleId: vehicle.vehicleId }, vehicle);
    }

    // Emit Live Telemetry
    if (this.io) {
      this.io.emit('sensor:reading', sensorReading);
      this.io.emit('delivery:update', {
        deliveryId: delivery.deliveryId,
        currentLocation: delivery.currentLocation,
        currentTemperature: measuredTemp,
        currentAmbientRoadTemp: delivery.currentAmbientRoadTemp,
        currentThermalZoneName: activeZoneName,
        thermalBudgetRemaining: delivery.thermalBudgetRemaining,
        currentQualityScore: delivery.currentQualityScore,
        spoilageRisk: delivery.spoilageRisk,
        spoilageRiskCategory: delivery.spoilageRiskCategory,
        formattedShelfLife: delivery.formattedShelfLife,
        currentWaypointIndex: delivery.currentWaypointIndex,
        isEstimatedFallback,
        coolingActive: isCooling
      });
      if (vehicle) {
        this.io.emit('vehicle:update', vehicle);
      }
    }
  }
}

const simulator = new SensorSimulator();

module.exports = simulator;

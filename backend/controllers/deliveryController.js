/**
 * Delivery Management Controller.
 * Handles lifecycle: Create -> Plan & Score Routes -> Start -> Telemetry Tracking -> Divert / Cool -> Complete.
 */

const memoryStore = require('../services/dbFallback');
const thermalRoutingService = require('../services/thermalRoutingService');
const thermalBudgetEngine = require('../services/thermalBudgetEngine');
const simulator = require('../services/sensorSimulator');

const deliveryController = {
  getDeliveries(req, res) {
    try {
      const { status, driverId, vehicleId } = req.query;
      let query = {};
      if (status) query.status = status;
      if (driverId) query.driverId = driverId;
      if (vehicleId) query.vehicleId = vehicleId;

      const deliveries = memoryStore.find('deliveries', query);
      // Sort newest first
      deliveries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json(deliveries);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  getDeliveryById(req, res) {
    try {
      const { id } = req.params;
      const delivery = memoryStore.findById('deliveries', id, 'deliveryId');
      if (!delivery) {
        return res.status(404).json({ error: 'Delivery not found' });
      }
      return res.json(delivery);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  async createDelivery(req, res) {
    try {
      const {
        driverId,
        driverName,
        vehicleId,
        vehicleName,
        origin,
        destination,
        cargo,
        priority = 'high',
        maxAcceptableTemperature = 8.0,
        maxDeliveryTimeMin = 45,
        selectedRouteId
      } = req.body;

      if (!vehicleId || !cargo || !cargo.foodId) {
        return res.status(400).json({ error: 'Vehicle and Cargo are required.' });
      }

      // Fetch food profile details
      let foodProduct = memoryStore.findById('foodProducts', cargo.foodId, 'foodId');
      if (!foodProduct) {
        foodProduct = {
          name: cargo.name || 'Organic Lettuce',
          category: cargo.category || 'leafy_greens',
          thermalSensitivity: cargo.thermalSensitivity || 0.92,
          optimalTemperatureMin: 0,
          optimalTemperatureMax: 4,
          criticalTemperature: 28,
          baseShelfLifeHours: 48
        };
      }

      // Calculate candidate routes & multi-objective thermal score
      const routePlan = await thermalRoutingService.calculateCandidateRoutes({
        origin: origin || { name: 'Metro Cold Hub', lat: 11.6643, lng: 78.1460 },
        destination: destination || { name: 'Community Food Center', lat: 11.6785, lng: 78.1620 },
        foodCargo: { ...foodProduct, ...cargo },
        ambientTemp: simulator.globalAmbientOverride
      });

      let chosenRoute = routePlan.recommendedRoute;
      if (selectedRouteId) {
        const found = routePlan.allRoutes.find(r => r.id === selectedRouteId);
        if (found) chosenRoute = found;
      }

      const deliveryId = `DEL-${1000 + memoryStore.get('deliveries').length + 1}`;

      const newDelivery = {
        deliveryId,
        driverId: driverId || 'DRV-001',
        driverName: driverName || 'Marcus Rivera',
        vehicleId,
        vehicleName: vehicleName || 'Smart Refrigerated Van',
        origin: origin || { name: 'Metro Cold Hub (Origin)', lat: 11.6643, lng: 78.1460 },
        destination: destination || { name: 'Community Food Center', lat: 11.6785, lng: 78.1620 },
        cargo: {
          foodId: foodProduct.foodId || cargo.foodId,
          name: foodProduct.name,
          category: foodProduct.category,
          quantityKg: cargo.quantityKg || 40,
          startingQuality: cargo.startingQuality || 98.0,
          initialTemperature: cargo.initialTemperature || 4.0,
          optimalTemperatureMin: foodProduct.optimalTemperatureMin,
          optimalTemperatureMax: foodProduct.optimalTemperatureMax,
          criticalTemperature: foodProduct.criticalTemperature,
          thermalSensitivity: foodProduct.thermalSensitivity,
          baseShelfLifeHours: foodProduct.baseShelfLifeHours
        },
        priority,
        maxAcceptableTemperature,
        maxDeliveryTimeMin,
        recommendedRoute: routePlan.recommendedRoute,
        alternativeRoutes: routePlan.alternativeRoutes,
        activeRoute: chosenRoute,
        currentWaypointIndex: 0,
        status: 'pending',
        thermalBudgetRemaining: 100.0,
        currentQualityScore: cargo.startingQuality || 98.0,
        spoilageRisk: 0.05,
        spoilageRiskCategory: 'Low',
        estimatedShelfLifeHours: foodProduct.baseShelfLifeHours || 48.0,
        formattedShelfLife: `${foodProduct.baseShelfLifeHours || 48}h 00m`,
        currentLocation: { lat: chosenRoute.waypoints[0][0], lng: chosenRoute.waypoints[0][1] },
        currentTemperature: cargo.initialTemperature || 4.0,
        currentAmbientRoadTemp: chosenRoute.avgTemperature,
        currentHumidity: simulator.globalHumidityOverride,
        currentSpeedKmh: 0,
        currentThermalZoneName: 'Origin Hub Depot',
        coolingActions: [],
        temperatureHistory: [{
          temp: cargo.initialTemperature || 4.0,
          roadTemp: chosenRoute.avgTemperature,
          budget: 100.0,
          quality: cargo.startingQuality || 98.0,
          timestamp: new Date()
        }],
        createdAt: new Date(),
        startedAt: null,
        completedAt: null
      };

      memoryStore.insert('deliveries', newDelivery);

      // Update vehicle status
      const vehicle = memoryStore.findOne('vehicles', { vehicleId });
      if (vehicle) {
        vehicle.activeDeliveryId = deliveryId;
        memoryStore.update('vehicles', { vehicleId }, vehicle);
      }

      return res.status(201).json({
        message: 'Delivery created successfully with thermal route analysis',
        delivery: newDelivery,
        routePlan
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  startDelivery(req, res) {
    try {
      const { id } = req.params;
      const delivery = memoryStore.findById('deliveries', id, 'deliveryId');
      if (!delivery) {
        return res.status(404).json({ error: 'Delivery not found' });
      }

      delivery.status = 'in_transit';
      delivery.startedAt = new Date();
      delivery.currentSpeedKmh = 26;
      memoryStore.update('deliveries', { deliveryId: delivery.deliveryId }, delivery);

      const vehicle = memoryStore.findOne('vehicles', { vehicleId: delivery.vehicleId });
      if (vehicle) {
        vehicle.status = 'in_transit';
        vehicle.speedKmh = 26;
        memoryStore.update('vehicles', { vehicleId: vehicle.vehicleId }, vehicle);
      }

      if (simulator.io) {
        simulator.io.emit('delivery:started', { deliveryId: delivery.deliveryId });
      }

      return res.json({ message: 'Delivery started and IoT telemetry activated', delivery });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  completeDelivery(req, res) {
    try {
      const { id } = req.params;
      const delivery = memoryStore.findById('deliveries', id, 'deliveryId');
      if (!delivery) {
        return res.status(404).json({ error: 'Delivery not found' });
      }

      delivery.status = 'completed';
      delivery.completedAt = new Date();
      delivery.currentSpeedKmh = 0;
      memoryStore.update('deliveries', { deliveryId: delivery.deliveryId }, delivery);

      const vehicle = memoryStore.findOne('vehicles', { vehicleId: delivery.vehicleId });
      if (vehicle) {
        vehicle.status = 'available';
        vehicle.speedKmh = 0;
        vehicle.activeDeliveryId = null;
        memoryStore.update('vehicles', { vehicleId: vehicle.vehicleId }, vehicle);
      }

      if (simulator.io) {
        simulator.io.emit('delivery:completed', {
          deliveryId: delivery.deliveryId,
          finalQuality: delivery.currentQualityScore,
          remainingBudget: delivery.thermalBudgetRemaining
        });
      }

      return res.json({ message: 'Delivery completed', delivery });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  applyCoolingAction(req, res) {
    try {
      const { id } = req.params;
      const { action = 'Deploy Reflective Thermal Blanket', appliedBy = 'Driver' } = req.body;

      const delivery = memoryStore.findById('deliveries', id, 'deliveryId');
      if (!delivery) {
        return res.status(404).json({ error: 'Delivery not found' });
      }

      const coolingEntry = {
        action,
        timestamp: new Date(),
        appliedBy,
        status: 'completed'
      };

      if (!delivery.coolingActions) delivery.coolingActions = [];
      delivery.coolingActions.push(coolingEntry);

      // Temperature drops slightly and budget protection kicks in
      delivery.currentTemperature = Math.max(3.8, delivery.currentTemperature - 1.5);
      simulator.setCoolingActive(delivery.deliveryId, true);

      // Acknowledge related alerts
      const alerts = memoryStore.find('alerts', { deliveryId: delivery.deliveryId, status: 'active' });
      alerts.forEach(a => {
        a.status = 'acknowledged';
        a.isActionCompleted = true;
        a.actionCompletedAt = new Date();
        memoryStore.update('alerts', { alertId: a.alertId }, a);
      });

      memoryStore.update('deliveries', { deliveryId: delivery.deliveryId }, delivery);

      if (simulator.io) {
        simulator.io.emit('cooling:applied', {
          deliveryId: delivery.deliveryId,
          action,
          appliedBy,
          newTemperature: delivery.currentTemperature
        });
      }

      return res.json({
        message: `Cooling action applied: ${action}`,
        delivery,
        mitigationEffect: '65% solar heat load reduction applied.'
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  divertRoute(req, res) {
    try {
      const { id } = req.params;
      const delivery = memoryStore.findById('deliveries', id, 'deliveryId');
      if (!delivery) {
        return res.status(404).json({ error: 'Delivery not found' });
      }

      // Switch active route to the thermally safe route
      delivery.activeRoute = delivery.recommendedRoute;
      delivery.status = 'in_transit';
      delivery.currentWaypointIndex = Math.min(delivery.currentWaypointIndex || 0, delivery.activeRoute.waypoints.length - 2);

      const coolingEntry = {
        action: 'Divert to Green Canopy Thermal-Safe Route',
        timestamp: new Date(),
        appliedBy: 'Dispatcher / Driver',
        status: 'completed'
      };
      if (!delivery.coolingActions) delivery.coolingActions = [];
      delivery.coolingActions.push(coolingEntry);

      memoryStore.update('deliveries', { deliveryId: delivery.deliveryId }, delivery);

      if (simulator.io) {
        simulator.io.emit('delivery:diverted', {
          deliveryId: delivery.deliveryId,
          newRoute: delivery.activeRoute
        });
      }

      return res.json({
        message: 'Delivery diverted to Green Canopy Thermal-Safe Route',
        delivery
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  deleteDelivery(req, res) {
    try {
      const { id } = req.params;
      memoryStore.delete('deliveries', { deliveryId: id });
      return res.json({ message: 'Delivery removed' });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
};

module.exports = deliveryController;

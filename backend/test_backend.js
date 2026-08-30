/**
 * Automated test script for ThermoRoute Backend APIs.
 */

const assert = require('assert');
const memoryStore = require('./services/dbFallback');
const seedDatabase = require('./seed/seedData');
const thermalRoutingService = require('./services/thermalRoutingService');
const thermalBudgetEngine = require('./services/thermalBudgetEngine');
const alertEngine = require('./services/alertEngine');

async function runBackendTests() {
  console.log('\n--- Starting Backend Service Tests ---');

  // 1. Test Seed Data
  await seedDatabase(true);
  const users = memoryStore.get('users');
  const vehicles = memoryStore.get('vehicles');
  const foodProducts = memoryStore.get('foodProducts');
  const deliveries = memoryStore.get('deliveries');
  const zones = memoryStore.get('thermalZones');

  assert.strictEqual(users.length, 5, 'Should have 5 users');
  assert.strictEqual(vehicles.length, 5, 'Should have 5 vehicles');
  assert.strictEqual(foodProducts.length, 10, 'Should have 10 food products');
  assert.strictEqual(zones.length, 5, 'Should have 5 thermal zones');
  assert.strictEqual(deliveries.length, 20, 'Should have 20 deliveries');
  console.log('[PASS] Seed Data populated correctly.');

  // 2. Test Thermal Routing Calculation
  const lettuce = foodProducts.find(f => f.foodId === 'FOOD-LETTUCE');
  const routePlan = await thermalRoutingService.calculateCandidateRoutes({
    origin: { lat: 11.6643, lng: 78.1460 },
    destination: { lat: 11.6785, lng: 78.1620 },
    foodCargo: lettuce,
    ambientTemp: 36.0
  });

  assert(routePlan.recommendedRoute, 'Should provide recommended route');
  assert(routePlan.recommendedRoute.id === 'ROUTE-THERMAL-SAFE', 'Lettuce should select thermal safe route');
  assert(routePlan.metrics.exposureReductionPct > 20, 'Should reduce thermal exposure by over 20%');
  console.log(`[PASS] Thermal Route Selection: Recommended '${routePlan.recommendedRoute.name}' with ${routePlan.metrics.exposureReductionPct}% exposure reduction.`);

  // 3. Test Thermal Budget Decay
  const step = thermalBudgetEngine.calculateExposureStep({
    currentBudget: 100.0,
    cargoTemp: 6.0,
    ambientRoadTemp: 38.5,
    durationHours: 0.1,
    foodSensitivity: 0.94,
    criticalTemp: 28.0,
    environmentalRisk: 0.8
  });

  assert(step.remainingBudget < 100.0, 'Budget should decrease under heat stress');
  assert(step.isCriticalThermalZone === true, 'Should flag critical thermal zone');
  console.log(`[PASS] Thermal Budget Decay: 100% -> ${step.remainingBudget}% (penalty: ${step.penaltyApplied}%)`);

  // 4. Test Alert Engine
  const demoDelivery = deliveries.find(d => d.deliveryId === 'DEL-1001');
  const alerts = alertEngine.evaluateAlerts({
    delivery: demoDelivery,
    currentTemp: 8.5,
    ambientRoadTemp: 39.2,
    thermalBudget: 22.0,
    zoneName: 'Market Road Heat Corridor',
    thermalRisk: 0.85
  });

  assert(alerts.length > 0, 'Should trigger alerts for critical budget and high heat zone');
  console.log(`[PASS] Alert Engine: Generated ${alerts.length} alerts (${alerts.map(a => a.severity).join(', ')}).`);

  console.log('\n>>> All Backend Tests PASSED Successfully! <<<\n');
}

runBackendTests().catch(err => {
  console.error('[FAIL] Backend test error:', err);
  process.exit(1);
});

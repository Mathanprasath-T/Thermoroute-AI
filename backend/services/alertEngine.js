/**
 * Alert Engine & Proactive Cooling Recommendation System.
 * Detects thermal budget depletion, approaching heat islands, and triggers actionable passive cooling advice.
 */

const alertEngine = {
  /**
   * Evaluates delivery state and returns alerts if conditions are met
   */
  evaluateAlerts({
    delivery,
    currentTemp,
    ambientRoadTemp,
    thermalBudget,
    zoneName = '',
    thermalRisk = 0.5
  }) {
    const alerts = [];
    const foodName = delivery.cargo?.name || 'Perishable Cargo';

    // 1. Critical Budget Alert (< 25%)
    if (thermalBudget <= 25.0) {
      alerts.push({
        alertId: `ALT-CRIT-${Date.now()}`,
        deliveryId: delivery.deliveryId,
        vehicleId: delivery.vehicleId,
        driverId: delivery.driverId,
        severity: 'CRITICAL',
        title: 'Thermal Budget Critical (< 25%)',
        message: `Dynamic thermal budget for ${foodName} is depleted to ${thermalBudget}%. High risk of cell breakdown.`,
        zoneName,
        predictedTemperature: ambientRoadTemp,
        recommendedAction: 'Deploy reflective thermal blanket & divert to shaded corridor immediately.',
        triggerCondition: 'budget_depleted'
      });
    }
    // 2. High Heat Zone Approaching / Entered (> 37.5°C or thermal risk > 0.75)
    else if (ambientRoadTemp >= 37.5 || thermalRisk >= 0.75) {
      alerts.push({
        alertId: `ALT-WARN-ZONE-${Date.now()}`,
        deliveryId: delivery.deliveryId,
        vehicleId: delivery.vehicleId,
        driverId: delivery.driverId,
        severity: 'HIGH',
        title: `Vehicle in Severe Heat Zone: ${zoneName || 'Urban Heat Island'}`,
        message: `Street temperature reached ${ambientRoadTemp}°C on asphalt. Solar exposure is high.`,
        zoneName: zoneName || 'Market Road Heat Corridor',
        predictedTemperature: ambientRoadTemp,
        recommendedAction: 'Deploy reflective thermal blanket / Move cargo into insulated compartment.',
        triggerCondition: 'heat_zone_entry'
      });
    }
    // 3. Moderate Thermal Warning (budget < 60% and temp rising)
    else if (thermalBudget <= 60.0 && ambientRoadTemp > 34.0) {
      alerts.push({
        alertId: `ALT-WARN-BUDGET-${Date.now()}`,
        deliveryId: delivery.deliveryId,
        vehicleId: delivery.vehicleId,
        driverId: delivery.driverId,
        severity: 'WARNING',
        title: 'Thermal Exposure Warning',
        message: `Thermal budget for ${foodName} is at ${thermalBudget}%. Ambient temperature is ${ambientRoadTemp}°C.`,
        zoneName,
        predictedTemperature: ambientRoadTemp,
        recommendedAction: 'Activate auxiliary cooling fan and maintain steady speed.',
        triggerCondition: 'moderate_heat'
      });
    }

    return alerts;
  },

  /**
   * Returns cooling action details
   */
  getCoolingActionCatalog() {
    return [
      {
        id: 'REFLECTIVE_BLANKET',
        name: 'Deploy Reflective Thermal Blanket',
        description: 'Covers cargo crates with radiant barrier foil, reducing solar thermal transfer by up to 65%.',
        coolingEfficiencyPct: 65,
        targetRoles: ['Driver', 'Dispatcher']
      },
      {
        id: 'INSULATED_COMPARTMENT',
        name: 'Move to Insulated Compartment',
        description: 'Transfers high-risk crates into double-wall insulated core.',
        coolingEfficiencyPct: 80,
        targetRoles: ['Driver']
      },
      {
        id: 'AUXILIARY_FAN',
        name: 'Activate Auxiliary Cooling Fan',
        description: 'Increases convective air circulation to eliminate hot air pockets in cargo bed.',
        coolingEfficiencyPct: 40,
        targetRoles: ['Driver']
      },
      {
        id: 'DIVERT_ROUTE',
        name: 'Divert to Green Canopy Route',
        description: 'Reroutes vehicle away from asphalt corridors into shaded tree-covered boulevard.',
        coolingEfficiencyPct: 55,
        targetRoles: ['Dispatcher', 'Driver']
      },
      {
        id: 'COOLING_STOP',
        name: 'Designated Cool-Down Station Stop',
        description: 'Brief stop at refrigerated distribution hub to restore optimal core temperature.',
        coolingEfficiencyPct: 90,
        targetRoles: ['Dispatcher']
      }
    ];
  }
};

module.exports = alertEngine;

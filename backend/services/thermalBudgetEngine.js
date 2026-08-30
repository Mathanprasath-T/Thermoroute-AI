/**
 * Dynamic Thermal Exposure Budget & Spoilage Kinetic Engine.
 * Calculates dynamic thermal budget decay:
 * ExposurePenalty = temperatureFactor * duration * foodSensitivity * environmentalRisk
 */

const mlClient = require('./mlClient');

const thermalBudgetEngine = {
  /**
   * Computes budget decrement for an active interval of exposure
   * @param {Object} params 
   */
  calculateExposureStep({
    currentBudget = 100.0,
    cargoTemp = 4.0,
    ambientRoadTemp = 35.0,
    durationHours = 0.05, // e.g. 3 minutes step
    foodSensitivity = 0.92,
    criticalTemp = 28.0,
    environmentalRisk = 0.5,
    coolingActive = false
  }) {
    // 1. Effective thermal stress on cargo
    // If cargo temperature starts rising or ambient heat is intense
    const tempDeltaAboveOptimal = Math.max(0.0, cargoTemp - 4.0);
    const ambientInfiltration = Math.max(0.0, (ambientRoadTemp - 26.0) * 0.15);
    const effectiveThermalStress = tempDeltaAboveOptimal + ambientInfiltration;

    // 2. Base temperature factor
    const tempFactor = Math.max(0.2, effectiveThermalStress / 4.0);

    // 3. Critical threshold penalty multiplier
    const isCritical = ambientRoadTemp >= criticalTemp || cargoTemp >= 10.0;
    const criticalMultiplier = isCritical ? 2.2 : 1.0;

    // 4. Cooling mitigation factor (Reflective blanket / fan / insulation reduces penalty by 65%)
    const coolingMitigation = coolingActive ? 0.35 : 1.0;

    // 5. Exposure Penalty
    const rawPenalty = tempFactor * (durationHours * 20.0) * foodSensitivity * (1.0 + environmentalRisk) * criticalMultiplier * coolingMitigation;
    
    const penalty = Math.round(rawPenalty * 100) / 100;
    const updatedBudget = Math.round(Math.max(0.0, currentBudget - penalty) * 10) / 10;

    return {
      previousBudget: currentBudget,
      penaltyApplied: penalty,
      remainingBudget: updatedBudget,
      isCriticalThermalZone: isCritical,
      coolingMitigationApplied: coolingActive
    };
  },

  /**
   * Evaluates complete food state using ML service / physics model
   */
  async evaluateFoodState({
    foodCargo,
    currentBudget,
    currentTemp,
    ambientRoadTemp,
    elapsedHours = 0.3,
    humidity = 58.0
  }) {
    const sensitivity = foodCargo?.thermalSensitivity || 0.92;
    const criticalTemp = foodCargo?.criticalTemperature || 28.0;
    const baseShelfLife = foodCargo?.baseShelfLifeHours || 48.0;
    const startingQuality = foodCargo?.startingQuality || 98.0;

    const degradationResult = await mlClient.predictDegradation({
      category_id: foodCargo?.category || 'leafy_greens',
      thermal_sensitivity: sensitivity,
      critical_temperature: criticalTemp,
      base_shelf_life_hours: baseShelfLife,
      starting_quality: startingQuality,
      current_temperature: ambientRoadTemp, // or internal cargo temp
      exposure_duration_hours: elapsedHours,
      humidity_pct: humidity,
      thermal_budget_remaining: currentBudget
    });

    return degradationResult;
  }
};

module.exports = thermalBudgetEngine;

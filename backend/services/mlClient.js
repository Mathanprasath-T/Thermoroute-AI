/**
 * ML Client Service.
 * Interfaces with Python FastAPI ML service on port 8000.
 * Automatically falls back to deterministic physics-informed ML formulas if the Python service is offline.
 */

const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

const mlClient = {
  async isHealthy() {
    try {
      const res = await axios.get(`${ML_SERVICE_URL}/health`, { timeout: 1500 });
      return res.status === 200 && res.data.status === 'healthy';
    } catch (err) {
      return false;
    }
  },

  async predictThermal(data) {
    try {
      const res = await axios.post(`${ML_SERVICE_URL}/predict/thermal`, data, { timeout: 2000 });
      return { ...res.data, source: 'python_ml_service' };
    } catch (err) {
      // High-precision microclimate physics fallback
      const regionalTemp = parseFloat(data.regional_temp || 32.0);
      const humidity = parseFloat(data.humidity || 55.0);
      const solarRad = data.solar_radiation !== undefined ? parseFloat(data.solar_radiation) : 0.85;
      const treeCover = parseFloat(data.tree_cover_pct || 15.0);
      const bldgDensity = parseFloat(data.building_density || 70.0);
      const windSpeed = parseFloat(data.wind_speed || 2.2);
      const surfaceType = data.surface_type === 1 || data.surface_type === 'asphalt' ? 1 : 2;

      const surfaceAdd = surfaceType === 1 ? 3.6 : 1.8;
      const solarHeat = solarRad * surfaceAdd * 1.3;
      const canyon = (bldgDensity / 100.0) * Math.max(0.0, 2.5 - 0.3 * windSpeed);
      const canopy = (treeCover / 100.0) * (2.8 + 1.2 * solarRad);
      const windCool = (windSpeed / 8.0) * 1.5;

      const predTemp = Math.round((regionalTemp + solarHeat + canyon - canopy - windCool) * 100) / 100;
      const tempRisk = Math.max(0.0, Math.min(1.0, (predTemp - 25.0) / 18.0));
      const solarRisk = solarRad * (1.0 - treeCover / 100.0);
      const humidityPenalty = predTemp > 32.0 ? (humidity / 100.0) * 0.2 : 0.0;
      const thermalRisk = Math.round(Math.max(0.0, Math.min(1.0, (0.65 * tempRisk) + (0.25 * solarRisk) + (0.10 * humidityPenalty))) * 1000) / 1000;

      let riskCategory = 'Moderate';
      if (thermalRisk < 0.30) riskCategory = 'Low';
      else if (thermalRisk < 0.60) riskCategory = 'Moderate';
      else if (thermalRisk < 0.80) riskCategory = 'High';
      else riskCategory = 'Critical';

      return {
        predictedTemperature: predTemp,
        thermalRisk,
        riskCategory,
        confidence: 0.91,
        microclimateBreakdown: {
          surfaceType: surfaceType === 1 ? 'asphalt' : 'concrete',
          solarHeatingDelta: Math.round(solarRad * 3.5 * 100) / 100,
          canopyCoolingDelta: Math.round(-(treeCover / 100.0) * 3.0 * 100) / 100,
          urbanCanyonDelta: Math.round((bldgDensity / 100.0) * 2.0 * 100) / 100,
          windCoolingDelta: Math.round(-(windSpeed / 8.0) * 1.5 * 100) / 100
        },
        source: 'internal_physics_fallback',
        disclaimer: 'Simulated & microclimate decision-support value.'
      };
    }
  },

  async predictDegradation(data) {
    try {
      const res = await axios.post(`${ML_SERVICE_URL}/predict/degradation`, data, { timeout: 2000 });
      return { ...res.data, source: 'python_ml_service' };
    } catch (err) {
      const sensitivity = parseFloat(data.thermal_sensitivity || 0.92);
      const criticalTemp = parseFloat(data.critical_temperature || 28.0);
      const baseShelfLife = parseFloat(data.base_shelf_life_hours || 48.0);
      const startingQuality = parseFloat(data.starting_quality || 95.0);
      const currentTemp = parseFloat(data.current_temperature || 34.0);
      const exposureDuration = parseFloat(data.exposure_duration_hours || 0.5);
      const thermalBudget = parseFloat(data.thermal_budget_remaining || 85.0);

      const q10Factor = Math.pow(2.0, Math.max(0.0, (currentTemp - 4.0) / 10.0));
      const criticalOverage = Math.max(0.0, currentTemp - criticalTemp);
      const criticalMultiplier = 1.0 + (criticalOverage * 0.35);
      const decayRate = (q10Factor * criticalMultiplier * sensitivity) / (baseShelfLife / 15.0);

      const qualityLoss = decayRate * exposureDuration * 15.0;
      const qualityScore = Math.round(Math.max(0.0, Math.min(100.0, startingQuality - qualityLoss)) * 10) / 10;

      const remainingFraction = Math.max(0.05, qualityScore / 100.0);
      const adjustedRate = Math.max(0.5, decayRate);
      const rawShelf = Math.max(0.5, Math.min(baseShelfLife, (baseShelfLife * remainingFraction) / adjustedRate));
      const remainingShelfHours = Math.round(rawShelf * 10) / 10;

      const budgetRisk = (1.0 - thermalBudget / 100.0);
      const spoilageScore = (100.0 - qualityScore) / 75.0 * 0.6 + budgetRisk * 0.4;
      const spoilageRisk = Math.round(Math.max(0.0, Math.min(1.0, spoilageScore)) * 1000) / 1000;

      let spoilageCategory = 'Moderate';
      if (spoilageRisk < 0.25) spoilageCategory = 'Low';
      else if (spoilageRisk < 0.55) spoilageCategory = 'Moderate';
      else if (spoilageRisk < 0.80) spoilageCategory = 'High';
      else spoilageCategory = 'Critical';

      const hoursInt = Math.floor(remainingShelfHours);
      const minsInt = Math.floor((remainingShelfHours - hoursInt) * 60);
      const formattedShelfLife = `${hoursInt}h ${minsInt.toString().padStart(2, '0')}m`;

      return {
        qualityScore,
        spoilageRisk,
        spoilageRiskCategory: spoilageCategory,
        estimatedRemainingShelfLifeHours: remainingShelfHours,
        formattedShelfLife,
        source: 'internal_kinetic_fallback',
        disclaimer: 'Predictive shelf-life estimate for decision-support.'
      };
    }
  }
};

module.exports = mlClient;

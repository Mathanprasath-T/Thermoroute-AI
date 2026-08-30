"""
Unit and integration tests for ML microclimate & food degradation models.
"""

import os
import unittest
from services.thermal_prediction import predict_microclimate_thermal, get_thermal_model
from services.degradation_prediction import predict_food_degradation, get_degradation_model

class TestMLServices(unittest.TestCase):
    
    def test_thermal_prediction_basic(self):
        req = {
            "regional_temp": 34.5,
            "humidity": 50.0,
            "time_of_day": 13.0,
            "month": 7,
            "solar_radiation": 0.85,
            "tree_cover_pct": 10.0,
            "building_density": 80.0,
            "road_width": 12.0,
            "wind_speed": 1.5,
            "surface_type": 1 # asphalt
        }
        res = predict_microclimate_thermal(req)
        self.assertIn("predictedTemperature", res)
        self.assertIn("thermalRisk", res)
        self.assertIn("riskCategory", res)
        self.assertGreater(res["predictedTemperature"], 30.0)
        self.assertGreaterEqual(res["thermalRisk"], 0.0)
        self.assertLessEqual(res["thermalRisk"], 1.0)
        print(f"[PASS] Thermal Prediction: {res['predictedTemperature']}°C, Risk: {res['thermalRisk']} ({res['riskCategory']})")

    def test_canopy_cooling_effect(self):
        # Road with high tree cover vs road with no tree cover
        no_trees = predict_microclimate_thermal({
            "regional_temp": 35.0, "tree_cover_pct": 0.0, "building_density": 85.0, "surface_type": 1
        })
        high_trees = predict_microclimate_thermal({
            "regional_temp": 35.0, "tree_cover_pct": 60.0, "building_density": 20.0, "surface_type": 4
        })
        self.assertLess(high_trees["predictedTemperature"], no_trees["predictedTemperature"])
        self.assertLess(high_trees["thermalRisk"], no_trees["thermalRisk"])
        print(f"[PASS] Canopy Cooling: No Tree={no_trees['predictedTemperature']}°C vs Shaded={high_trees['predictedTemperature']}°C")

    def test_food_degradation_prediction(self):
        # Lettuce exposed to 38°C for 2 hours
        lettuce_req = {
            "category_id": 1, # Leafy
            "thermal_sensitivity": 0.95,
            "critical_temperature": 28.0,
            "base_shelf_life_hours": 48.0,
            "starting_quality": 95.0,
            "current_temperature": 38.0,
            "exposure_duration_hours": 2.0,
            "thermal_budget_remaining": 50.0
        }
        res = predict_food_degradation(lettuce_req)
        self.assertIn("qualityScore", res)
        self.assertIn("spoilageRisk", res)
        self.assertIn("formattedShelfLife", res)
        self.assertLess(res["qualityScore"], 95.0)
        self.assertIn(res["spoilageRiskCategory"], ["Low", "Moderate", "High", "Critical"])
        print(f"[PASS] Food Degradation: Quality={res['qualityScore']}/100, SpoilageRisk={res['spoilageRisk']}, ShelfLife={res['formattedShelfLife']}")

if __name__ == '__main__':
    unittest.main()

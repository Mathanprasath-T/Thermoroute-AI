"""
Service for food quality degradation, spoilage risk, and remaining shelf life estimation.
"""

import os
import joblib
import pandas as pd
import numpy as np
from typing import Dict, Any

MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'models', 'degradation_model.pkl')

_degradation_model_bundle = None

def get_degradation_model():
    global _degradation_model_bundle
    if _degradation_model_bundle is None:
        if os.path.exists(MODEL_PATH):
            _degradation_model_bundle = joblib.load(MODEL_PATH)
        else:
            _degradation_model_bundle = None
    return _degradation_model_bundle

def predict_food_degradation(input_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Predicts food quality score, spoilage risk, and remaining shelf life.
    Features expected:
    - category_id (int: 1=leafy, 2=berries, 3=soft veg, 4=root veg)
    - thermal_sensitivity (float, 0.0 - 1.0)
    - critical_temperature (float, °C)
    - base_shelf_life_hours (float, hours)
    - starting_quality (float, 0 - 100)
    - current_temperature (float, °C)
    - exposure_duration_hours (float, hours)
    - humidity_pct (float, %)
    - thermal_budget_remaining (float, 0 - 100)
    """
    cat_raw = input_data.get('category_id', 1)
    if isinstance(cat_raw, str):
        cat_map = {'leafy': 1, 'berries': 2, 'soft_veg': 3, 'root_veg': 4, 'dairy': 1}
        category_id = cat_map.get(cat_raw.lower(), 1)
    else:
        category_id = int(cat_raw)
        
    thermal_sensitivity = float(input_data.get('thermal_sensitivity', 0.92))
    critical_temp = float(input_data.get('critical_temperature', 28.0))
    base_shelf_life = float(input_data.get('base_shelf_life_hours', 48.0))
    starting_quality = float(input_data.get('starting_quality', 95.0))
    current_temp = float(input_data.get('current_temperature', 34.0))
    exposure_duration = float(input_data.get('exposure_duration_hours', 0.5))
    humidity = float(input_data.get('humidity_pct', 55.0))
    thermal_budget = float(input_data.get('thermal_budget_remaining', 85.0))
    
    bundle = get_degradation_model()
    
    if bundle is not None:
        feature_df = pd.DataFrame([{
            'category_id': category_id,
            'thermal_sensitivity': thermal_sensitivity,
            'critical_temperature': critical_temp,
            'base_shelf_life_hours': base_shelf_life,
            'starting_quality': starting_quality,
            'current_temperature': current_temp,
            'exposure_duration_hours': exposure_duration,
            'humidity_pct': humidity,
            'thermal_budget_remaining': thermal_budget
        }])
        
        raw_quality = float(bundle['quality_model'].predict(feature_df)[0])
        raw_shelf = float(bundle['shelf_model'].predict(feature_df)[0])
    else:
        # Kinetic fallback
        q10_factor = 2.0 ** max(0.0, (current_temp - 4.0) / 10.0)
        critical_overage = max(0.0, current_temp - critical_temp)
        critical_multiplier = 1.0 + (critical_overage * 0.35)
        decay_rate = (q10_factor * critical_multiplier * thermal_sensitivity) / (base_shelf_life / 15.0)
        
        quality_loss = decay_rate * exposure_duration * 15.0
        raw_quality = max(0.0, min(100.0, starting_quality - quality_loss))
        
        remaining_fraction = max(0.05, raw_quality / 100.0)
        adjusted_rate = max(0.5, decay_rate)
        raw_shelf = max(0.5, min(base_shelf_life, (base_shelf_life * remaining_fraction) / adjusted_rate))
        
    quality_score = round(max(0.0, min(100.0, raw_quality)), 1)
    remaining_shelf_hours = round(max(0.2, min(base_shelf_life, raw_shelf)), 1)
    
    # Calculate Spoilage Risk
    budget_risk_factor = (1.0 - thermal_budget / 100.0)
    spoilage_score = (100.0 - quality_score) / 75.0 * 0.6 + budget_risk_factor * 0.4
    spoilage_risk_num = round(max(0.0, min(1.0, spoilage_score)), 3)
    
    if spoilage_risk_num < 0.25:
        spoilage_category = "Low"
    elif spoilage_risk_num < 0.55:
        spoilage_category = "Moderate"
    elif spoilage_risk_num < 0.80:
        spoilage_category = "High"
    else:
        spoilage_category = "Critical"
        
    # Formatted shelf life string e.g. "21h 32m"
    hours_int = int(remaining_shelf_hours)
    mins_int = int((remaining_shelf_hours - hours_int) * 60)
    formatted_shelf_life = f"{hours_int}h {mins_int:02d}m"
    
    return {
        "qualityScore": quality_score,
        "spoilageRisk": spoilage_risk_num,
        "spoilageRiskCategory": spoilage_category,
        "estimatedRemainingShelfLifeHours": remaining_shelf_hours,
        "formattedShelfLife": formatted_shelf_life,
        "kineticMetrics": {
            "thermalBudgetRemaining": thermal_budget,
            "currentTemperature": current_temp,
            "criticalThreshold": critical_temp,
            "thermalSensitivity": thermal_sensitivity
        },
        "disclaimer": "Predictive shelf-life estimate for decision-support."
    }

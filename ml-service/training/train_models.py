"""
Training script for ThermoRoute ML Service.
Trains:
1. Microclimate Thermal Risk Model (RandomForestRegressor / GradientBoostingRegressor)
2. Food Degradation & Shelf-Life Model (GradientBoostingRegressor / RandomForestRegressor)
"""

import os
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score

try:
    from training.generate_dataset import generate_microclimate_dataset, generate_food_degradation_dataset
except ImportError:
    from generate_dataset import generate_microclimate_dataset, generate_food_degradation_dataset


def train_thermal_model(models_dir: str):
    print("\n--- Training Microclimate Thermal Model ---")
    df = generate_microclimate_dataset(num_samples=8000, random_state=42)
    
    feature_cols = [
        'regional_temp', 'humidity', 'time_of_day', 'month',
        'solar_radiation', 'tree_cover_pct', 'building_density',
        'road_width', 'wind_speed', 'surface_type',
        'historical_street_temp', 'satellite_lst'
    ]
    
    X = df[feature_cols]
    # Predicting both street temperature and thermal risk score
    y_temp = df['predicted_temperature']
    y_risk = df['thermal_risk']
    
    X_train, X_test, y_temp_train, y_temp_test, y_risk_train, y_risk_test = train_test_split(
        X, y_temp, y_risk, test_size=0.2, random_state=42
    )
    
    # Train Temperature Regressor (Random Forest)
    temp_model = RandomForestRegressor(n_estimators=100, max_depth=12, random_state=42, n_jobs=-1)
    temp_model.fit(X_train, y_temp_train)
    
    temp_preds = temp_model.predict(X_test)
    temp_r2 = r2_score(y_temp_test, temp_preds)
    temp_mae = mean_absolute_error(y_temp_test, temp_preds)
    print(f"Temperature Model R²: {temp_r2:.4f}, MAE: {temp_mae:.3f}°C")
    
    # Train Thermal Risk Regressor (Gradient Boosting)
    risk_model = GradientBoostingRegressor(n_estimators=100, max_depth=6, random_state=42)
    risk_model.fit(X_train, y_risk_train)
    
    risk_preds = risk_model.predict(X_test)
    risk_r2 = r2_score(y_risk_test, risk_preds)
    risk_mae = mean_absolute_error(y_risk_test, risk_preds)
    print(f"Thermal Risk Model R²: {risk_r2:.4f}, MAE: {risk_mae:.4f}")
    
    model_payload = {
        'temp_model': temp_model,
        'risk_model': risk_model,
        'feature_names': feature_cols,
        'metadata': {
            'type': 'RandomForest+GradientBoosting',
            'temp_r2': float(temp_r2),
            'temp_mae': float(temp_mae),
            'risk_r2': float(risk_r2),
            'risk_mae': float(risk_mae),
            'trained_samples': len(df)
        }
    }
    
    model_path = os.path.join(models_dir, 'thermal_model.pkl')
    joblib.dump(model_payload, model_path)
    print(f"Saved Thermal Model to {model_path}")
    return model_payload['metadata']

def train_degradation_model(models_dir: str):
    print("\n--- Training Food Degradation Model ---")
    df = generate_food_degradation_dataset(num_samples=8000, random_state=42)
    
    feature_cols = [
        'category_id', 'thermal_sensitivity', 'critical_temperature',
        'base_shelf_life_hours', 'starting_quality', 'current_temperature',
        'exposure_duration_hours', 'humidity_pct', 'thermal_budget_remaining'
    ]
    
    X = df[feature_cols]
    y_quality = df['quality_score']
    y_shelf = df['remaining_shelf_life_hours']
    y_risk = df['spoilage_risk']
    
    X_train, X_test, y_q_train, y_q_test, y_s_train, y_s_test, y_r_train, y_r_test = train_test_split(
        X, y_quality, y_shelf, y_risk, test_size=0.2, random_state=42
    )
    
    quality_model = RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42, n_jobs=-1)
    quality_model.fit(X_train, y_q_train)
    q_preds = quality_model.predict(X_test)
    q_r2 = r2_score(y_q_test, q_preds)
    q_mae = mean_absolute_error(y_q_test, q_preds)
    print(f"Quality Score Model R²: {q_r2:.4f}, MAE: {q_mae:.2f}")
    
    shelf_model = GradientBoostingRegressor(n_estimators=100, max_depth=6, random_state=42)
    shelf_model.fit(X_train, y_s_train)
    s_preds = shelf_model.predict(X_test)
    s_r2 = r2_score(y_s_test, s_preds)
    s_mae = mean_absolute_error(y_s_test, s_preds)
    print(f"Shelf Life Model R²: {s_r2:.4f}, MAE: {s_mae:.2f} hours")
    
    model_payload = {
        'quality_model': quality_model,
        'shelf_model': shelf_model,
        'feature_names': feature_cols,
        'metadata': {
            'type': 'RandomForest+GradientBoosting',
            'quality_r2': float(q_r2),
            'quality_mae': float(q_mae),
            'shelf_r2': float(s_r2),
            'shelf_mae': float(s_mae),
            'trained_samples': len(df)
        }
    }
    
    model_path = os.path.join(models_dir, 'degradation_model.pkl')
    joblib.dump(model_payload, model_path)
    print(f"Saved Food Degradation Model to {model_path}")
    return model_payload['metadata']

if __name__ == '__main__':
    models_dir = os.path.join(os.path.dirname(__file__), '..', 'models')
    os.makedirs(models_dir, exist_ok=True)
    
    thermal_meta = train_thermal_model(models_dir)
    degradation_meta = train_degradation_model(models_dir)
    
    summary = {
        'thermal_model': thermal_meta,
        'degradation_model': degradation_meta,
        'status': 'trained_and_ready'
    }
    
    with open(os.path.join(models_dir, 'model_metadata.json'), 'w') as f:
        json.dump(summary, f, indent=2)
    print("\nModel Training Complete! Metadata saved.")

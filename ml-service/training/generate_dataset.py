"""
Synthetic Dataset Generator for Microclimate Thermal Prediction and Food Degradation.
Generates physics-informed synthetic datasets simulating street-level urban heat islands,
surface materials, tree canopy cooling, and kinetic food degradation curves.
"""

import numpy as np
import pandas as pd
import os

def generate_microclimate_dataset(num_samples: int = 5000, random_state: int = 42) -> pd.DataFrame:
    np.random.seed(random_state)
    
    # 1. Environmental & Urban Features
    # Regional ambient temperature (°C)
    regional_temp = np.random.uniform(24.0, 42.0, num_samples)
    
    # Relative humidity (%)
    humidity = np.random.uniform(20.0, 85.0, num_samples)
    
    # Time of day (hour 0 - 23)
    time_of_day = np.random.uniform(0.0, 24.0, num_samples)
    
    # Month (1 - 12)
    month = np.random.randint(1, 13, num_samples)
    
    # Solar radiation factor (0.0 at night, up to 1.0 at solar noon)
    # Peak solar radiation around hour 13:00
    solar_radiation = np.clip(np.sin((time_of_day - 6) / 12 * np.pi), 0.0, 1.0)
    # Add slight cloud variance
    solar_radiation = np.clip(solar_radiation * np.random.uniform(0.7, 1.0, num_samples), 0.0, 1.0)
    
    # Tree canopy percentage (0% to 70%)
    tree_cover_pct = np.random.uniform(0.0, 70.0, num_samples)
    
    # Building density percentage (10% to 95%)
    building_density = np.random.uniform(10.0, 95.0, num_samples)
    
    # Road width (meters: 4m narrow alley to 35m multi-lane highway)
    road_width = np.random.uniform(4.0, 35.0, num_samples)
    
    # Wind speed (m/s: 0.2 to 8.0)
    wind_speed = np.random.uniform(0.2, 8.0, num_samples)
    
    # Surface type encoded: 1 = Asphalt, 2 = Concrete, 3 = Pavers/Cobblestone, 4 = Green/Grass verge
    surface_type = np.random.choice([1, 2, 3, 4], size=num_samples, p=[0.55, 0.25, 0.15, 0.05])
    
    # Surface albedo impact mapping
    surface_heat_addition = np.where(
        surface_type == 1, 3.5, # Dark asphalt absorbs maximum heat
        np.where(surface_type == 2, 1.8, # Concrete moderate
        np.where(surface_type == 3, 1.0, # Pavers
        -1.5)) # Vegetated verge
    )
    
    # Satellite-derived Land Surface Temperature (LST in °C)
    satellite_lst = regional_temp + (solar_radiation * surface_heat_addition * 2.2) + (building_density / 100.0 * 2.5) - (tree_cover_pct / 100.0 * 3.5) + np.random.normal(0, 0.8, num_samples)
    
    # Historical street baseline
    historical_street_temp = regional_temp + np.random.normal(0.5, 1.2, num_samples)
    
    # 2. Physics-Informed Street-Level Air Temperature Model
    # Microclimate effects:
    # + Solar radiation * surface thermal mass
    # + Urban canyon heat trapping from high building density with low wind
    # - Shading and evapotranspiration from tree canopy
    # - Wind ventilation cooling
    
    solar_heating_effect = solar_radiation * surface_heat_addition * 1.3
    urban_canyon_effect = (building_density / 100.0) * np.maximum(0.0, 2.5 - 0.3 * wind_speed)
    canopy_cooling_effect = (tree_cover_pct / 100.0) * (2.8 + 1.2 * solar_radiation)
    wind_cooling_effect = (wind_speed / 8.0) * 1.5
    
    predicted_temperature = (
        regional_temp
        + solar_heating_effect
        + urban_canyon_effect
        - canopy_cooling_effect
        - wind_cooling_effect
        + np.random.normal(0, 0.4, num_samples)
    )
    predicted_temperature = np.round(predicted_temperature, 2)
    
    # 3. Microclimate Thermal Risk (0.00 to 1.00)
    # Scaled by temperature exceedance above 28°C, humidity heat-index effect, and solar exposure
    temp_risk = np.clip((predicted_temperature - 25.0) / 18.0, 0.0, 1.0)
    solar_risk = solar_radiation * (1.0 - tree_cover_pct / 100.0)
    humidity_penalty = np.where(predicted_temperature > 32.0, (humidity / 100.0) * 0.2, 0.0)
    
    thermal_risk = np.clip((0.65 * temp_risk) + (0.25 * solar_risk) + (0.10 * humidity_penalty), 0.0, 1.0)
    thermal_risk = np.round(thermal_risk, 3)
    
    df = pd.DataFrame({
        'regional_temp': np.round(regional_temp, 2),
        'humidity': np.round(humidity, 1),
        'time_of_day': np.round(time_of_day, 2),
        'month': month,
        'solar_radiation': np.round(solar_radiation, 3),
        'tree_cover_pct': np.round(tree_cover_pct, 1),
        'building_density': np.round(building_density, 1),
        'road_width': np.round(road_width, 1),
        'wind_speed': np.round(wind_speed, 2),
        'surface_type': surface_type,
        'historical_street_temp': np.round(historical_street_temp, 2),
        'satellite_lst': np.round(satellite_lst, 2),
        'predicted_temperature': predicted_temperature,
        'thermal_risk': thermal_risk
    })
    
    return df

def generate_food_degradation_dataset(num_samples: int = 5000, random_state: int = 42) -> pd.DataFrame:
    np.random.seed(random_state)
    
    # Food categories:
    # 1: Leafy Greens (Lettuce, Spinach, Coriander) - high sensitivity 0.85-0.98, critical temp ~28-30°C
    # 2: Berries (Strawberry, Blueberry) - high sensitivity 0.75-0.90, critical temp ~25-28°C
    # 3: Soft Vegetables (Tomatoes, Bell Pepper) - medium sensitivity 0.50-0.70, critical temp ~32-35°C
    # 4: Root Vegetables (Potatoes, Onions) - low sensitivity 0.20-0.40, critical temp ~38-40°C
    
    category_id = np.random.choice([1, 2, 3, 4], size=num_samples, p=[0.35, 0.25, 0.25, 0.15])
    
    thermal_sensitivity = np.where(
        category_id == 1, np.random.uniform(0.85, 0.98, num_samples),
        np.where(category_id == 2, np.random.uniform(0.75, 0.90, num_samples),
        np.where(category_id == 3, np.random.uniform(0.50, 0.70, num_samples),
        np.random.uniform(0.20, 0.40, num_samples)))
    )
    
    critical_temperature = np.where(
        category_id == 1, np.random.uniform(28.0, 30.0, num_samples),
        np.where(category_id == 2, np.random.uniform(25.0, 28.0, num_samples),
        np.where(category_id == 3, np.random.uniform(32.0, 35.0, num_samples),
        np.random.uniform(38.0, 42.0, num_samples)))
    )
    
    base_shelf_life_hours = np.where(
        category_id == 1, np.random.uniform(36.0, 60.0, num_samples),
        np.where(category_id == 2, np.random.uniform(48.0, 72.0, num_samples),
        np.where(category_id == 3, np.random.uniform(96.0, 168.0, num_samples),
        np.random.uniform(240.0, 480.0, num_samples)))
    )
    
    starting_quality = np.random.uniform(85.0, 100.0, num_samples)
    current_temperature = np.random.uniform(15.0, 45.0, num_samples)
    exposure_duration_hours = np.random.uniform(0.1, 4.0, num_samples)
    humidity_pct = np.random.uniform(30.0, 90.0, num_samples)
    thermal_budget_remaining = np.random.uniform(10.0, 100.0, num_samples)
    
    # Physics-based kinetic decay:
    # Q10 temperature coefficient approximation (rate doubles every 10°C above optimal 4°C)
    q10_factor = 2.0 ** np.maximum(0.0, (current_temperature - 4.0) / 10.0)
    
    # Critical temperature penalty multiplier (rapid enzymatic/cellular breakdown)
    critical_overage = np.maximum(0.0, current_temperature - critical_temperature)
    critical_multiplier = 1.0 + (critical_overage * 0.35)
    
    # Decay rate per hour
    decay_rate = (q10_factor * critical_multiplier * thermal_sensitivity) / (base_shelf_life_hours / 15.0)
    
    quality_loss = decay_rate * exposure_duration_hours * 15.0
    quality_score = np.clip(starting_quality - quality_loss, 0.0, 100.0)
    quality_score = np.round(quality_score, 1)
    
    # Spoilage risk (0.0 to 1.0)
    spoilage_risk = np.clip((100.0 - quality_score) / 70.0 + (1.0 - thermal_budget_remaining / 100.0) * 0.3, 0.0, 1.0)
    spoilage_risk = np.round(spoilage_risk, 3)
    
    # Remaining shelf life
    remaining_fraction = np.maximum(0.05, quality_score / 100.0)
    adjusted_rate = np.maximum(0.5, decay_rate)
    remaining_shelf_life_hours = (base_shelf_life_hours * remaining_fraction) / adjusted_rate
    remaining_shelf_life_hours = np.clip(remaining_shelf_life_hours, 0.5, base_shelf_life_hours)
    remaining_shelf_life_hours = np.round(remaining_shelf_life_hours, 1)
    
    df = pd.DataFrame({
        'category_id': category_id,
        'thermal_sensitivity': np.round(thermal_sensitivity, 3),
        'critical_temperature': np.round(critical_temperature, 1),
        'base_shelf_life_hours': np.round(base_shelf_life_hours, 1),
        'starting_quality': np.round(starting_quality, 1),
        'current_temperature': np.round(current_temperature, 2),
        'exposure_duration_hours': np.round(exposure_duration_hours, 2),
        'humidity_pct': np.round(humidity_pct, 1),
        'thermal_budget_remaining': np.round(thermal_budget_remaining, 1),
        'quality_score': quality_score,
        'spoilage_risk': spoilage_risk,
        'remaining_shelf_life_hours': remaining_shelf_life_hours
    })
    
    return df

if __name__ == '__main__':
    data_dir = os.path.join(os.path.dirname(__file__), '..', 'data')
    os.makedirs(data_dir, exist_ok=True)
    
    print("Generating synthetic microclimate dataset...")
    df_micro = generate_microclimate_dataset(6000)
    micro_path = os.path.join(data_dir, 'synthetic_microclimate.csv')
    df_micro.to_csv(micro_path, index=False)
    print(f"Saved {len(df_micro)} microclimate samples to {micro_path}")
    
    print("Generating synthetic food degradation dataset...")
    df_food = generate_food_degradation_dataset(6000)
    food_path = os.path.join(data_dir, 'synthetic_food_degradation.csv')
    df_food.to_csv(food_path, index=False)
    print(f"Saved {len(df_food)} food degradation samples to {food_path}")

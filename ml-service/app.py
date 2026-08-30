"""
FastAPI Microclimate and Thermal Routing ML Service for ThermoRoute.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
import os
import uvicorn

from services.thermal_prediction import predict_microclimate_thermal, get_thermal_model
from services.degradation_prediction import predict_food_degradation, get_degradation_model

app = FastAPI(
    title="ThermoRoute ML Microclimate & Cold-Chain Service",
    description="Machine learning prediction API for street-level microclimate estimation and food shelf-life degradation.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ThermalPredictionRequest(BaseModel):
    regional_temp: float = Field(..., description="Regional ambient temperature in °C", ge=-10.0, le=60.0)
    humidity: Optional[float] = Field(55.0, description="Relative humidity %", ge=0.0, le=100.0)
    time_of_day: Optional[float] = Field(13.0, description="Hour of day (0.0 - 24.0)", ge=0.0, le=24.0)
    month: Optional[int] = Field(6, description="Month of year (1 - 12)", ge=1, le=12)
    solar_radiation: Optional[float] = Field(None, description="Solar radiation index (0.0 - 1.0)", ge=0.0, le=1.0)
    tree_cover_pct: Optional[float] = Field(15.0, description="Tree canopy coverage %", ge=0.0, le=100.0)
    building_density: Optional[float] = Field(70.0, description="Urban building density %", ge=0.0, le=100.0)
    road_width: Optional[float] = Field(14.0, description="Road width in meters", ge=2.0, le=60.0)
    wind_speed: Optional[float] = Field(2.5, description="Wind speed in m/s", ge=0.0, le=40.0)
    surface_type: Optional[Any] = Field(1, description="1=asphalt, 2=concrete, 3=pavers, 4=green")
    historical_street_temp: Optional[float] = Field(None, description="Historical baseline temp")
    satellite_lst: Optional[float] = Field(None, description="Satellite Land Surface Temp in °C")

class DegradationPredictionRequest(BaseModel):
    category_id: Optional[Any] = Field(1, description="Food category (1=leafy, 2=berries, 3=soft veg, 4=root veg)")
    thermal_sensitivity: Optional[float] = Field(0.92, description="Food thermal sensitivity (0.0 - 1.0)", ge=0.0, le=1.0)
    critical_temperature: Optional[float] = Field(28.0, description="Threshold temp where degradation accelerates", ge=0.0, le=60.0)
    base_shelf_life_hours: Optional[float] = Field(48.0, description="Baseline shelf life at optimal temperature", ge=1.0, le=1000.0)
    starting_quality: Optional[float] = Field(95.0, description="Starting quality score (0 - 100)", ge=0.0, le=100.0)
    current_temperature: Optional[float] = Field(34.0, description="Current measured or estimated temp in °C", ge=-20.0, le=60.0)
    exposure_duration_hours: Optional[float] = Field(0.5, description="Exposure duration in hours", ge=0.0, le=200.0)
    humidity_pct: Optional[float] = Field(55.0, description="Relative humidity %", ge=0.0, le=100.0)
    thermal_budget_remaining: Optional[float] = Field(85.0, description="Remaining thermal budget %", ge=0.0, le=100.0)

class RouteScoringRequest(BaseModel):
    routes: List[Dict[str, Any]]
    food_sensitivity: float = Field(0.85, ge=0.0, le=1.0)
    critical_temperature: float = Field(30.0, ge=0.0, le=60.0)

@app.get("/")
def root_info():
    return {
        "platform": "ThermoRoute Machine Learning Service",
        "status": "online",
        "frontendWebApp": "http://localhost:3000",
        "interactiveApiDocs": "http://localhost:8000/docs",
        "healthEndpoint": "http://localhost:8000/health",
        "message": "ThermoRoute ML Service is running. To open the interactive UI prototype, navigate to http://localhost:3000"
    }

@app.get("/health")
def health_check():
    thermal_loaded = get_thermal_model() is not None
    degradation_loaded = get_degradation_model() is not None
    return {
        "status": "healthy",
        "service": "ThermoRoute ML Service",
        "modelsLoaded": {
            "thermalModel": thermal_loaded,
            "degradationModel": degradation_loaded
        },
        "mode": "production_ml" if (thermal_loaded and degradation_loaded) else "fallback_mode"
    }

@app.post("/predict/thermal")
def predict_thermal(req: ThermalPredictionRequest):
    try:
        result = predict_microclimate_thermal(req.model_dump())
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Thermal prediction error: {str(e)}")

@app.post("/predict/degradation")
def predict_degradation(req: DegradationPredictionRequest):
    try:
        result = predict_food_degradation(req.model_dump())
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Food degradation prediction error: {str(e)}")

@app.post("/optimize/route")
def score_routes(req: RouteScoringRequest):
    """
    Score and compare multiple candidate routes based on:
    routeScore = distanceCost + travelTimeCost + thermalExposureCost + foodRiskCost
    """
    scored_routes = []
    best_route_id = None
    min_score = float('inf')
    
    for r in req.routes:
        route_id = r.get('id', 'route_unknown')
        distance_km = float(r.get('distanceKm', 5.0))
        duration_min = float(r.get('durationMin', 15.0))
        avg_temp = float(r.get('avgTemperature', 35.0))
        thermal_risk = float(r.get('thermalRisk', 0.5))
        
        # Scoring weights
        distance_cost = distance_km * 3.0
        time_cost = duration_min * 1.5
        
        # Thermal penalty multiplies with food sensitivity
        temp_overage = max(0.0, avg_temp - 24.0)
        thermal_exposure_units = temp_overage * (duration_min / 60.0) * (1.0 + thermal_risk) * 10.0
        thermal_cost = thermal_exposure_units * (req.food_sensitivity * 4.0)
        
        total_score = round(distance_cost + time_cost + thermal_cost, 2)
        
        route_eval = {
            "id": route_id,
            "name": r.get('name', route_id),
            "distanceKm": distance_km,
            "durationMin": duration_min,
            "avgTemperature": avg_temp,
            "thermalRisk": thermal_risk,
            "thermalExposureUnits": round(thermal_exposure_units, 1),
            "foodRiskCost": round(thermal_cost, 2),
            "totalScore": total_score,
            "isRecommended": False
        }
        scored_routes.append(route_eval)
        
        if total_score < min_score:
            min_score = total_score
            best_route_id = route_id
            
    for r in scored_routes:
        if r['id'] == best_route_id:
            r['isRecommended'] = True
            
    # Compute comparison explanation
    shortest = min(scored_routes, key=lambda x: x['distanceKm'])
    recommended = next(r for r in scored_routes if r['isRecommended'])
    
    dist_diff = round(recommended['distanceKm'] - shortest['distanceKm'], 2)
    exposure_diff_pct = 0.0
    if shortest['thermalExposureUnits'] > 0:
        exposure_diff_pct = round(((shortest['thermalExposureUnits'] - recommended['thermalExposureUnits']) / shortest['thermalExposureUnits']) * 100.0, 1)
        
    explanation = f"Route '{recommended['name']}' is recommended. It is {dist_diff} km longer but reduces predicted thermal exposure by {max(0.0, exposure_diff_pct)}%."
    
    return {
        "recommendedRouteId": best_route_id,
        "explanation": explanation,
        "exposureReductionPct": max(0.0, exposure_diff_pct),
        "routes": scored_routes
    }

if __name__ == '__main__':
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("app:app", host="0.0.0.0", port=port, reload=True)

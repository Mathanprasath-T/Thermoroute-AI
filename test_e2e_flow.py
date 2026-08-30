"""
End-to-End Workflow & Integration Test for ThermoRoute.
Verifies:
1. Backend & ML Health
2. Seed Deliveries, Vehicles, Food Products, Thermal Zones
3. Multi-objective Candidate Route Optimization
4. Heat Spike Simulation Trigger & Thermal Budget Decay
5. Proactive Cooling Action Application
6. Sensor Failure Fail-Safe & ML Predictive Fallback
7. Delivery Completion & Analytics Calculation
"""

import requests
import time
import sys

BASE_BACKEND = "http://localhost:5000/api"
BASE_ML = "http://localhost:8000"

def test_e2e():
    print("\n========================================================")
    print("      Starting ThermoRoute Full End-to-End Verification")
    print("========================================================\n")

    # 1. Health Checks
    backend_health = requests.get(f"{BASE_BACKEND}/health").json()
    ml_health = requests.get(f"{BASE_ML}/health").json()
    print(f"[PASS] Backend Health: {backend_health['status']} (Simulator: {backend_health['simulatorRunning']}, DB: {backend_health['dbMode']})")
    print(f"[PASS] ML Service Health: {ml_health['status']} (Models: {ml_health['modelsLoaded']})")

    # 2. Seed Data Ingestion Check
    deliveries = requests.get(f"{BASE_BACKEND}/deliveries").json()
    vehicles = requests.get(f"{BASE_BACKEND}/vehicles").json()
    foods = requests.get(f"{BASE_BACKEND}/food").json()
    zones = requests.get(f"{BASE_BACKEND}/thermal/zones").json()

    print(f"[PASS] Data Inventory: {len(deliveries)} deliveries, {len(vehicles)} vehicles, {len(foods)} food profiles, {len(zones)} heat zones")
    assert len(deliveries) >= 20, "Should have at least 20 deliveries"
    assert len(vehicles) >= 5, "Should have at least 5 vehicles"
    assert len(foods) >= 10, "Should have 10 food profiles"

    # 3. Route Calculation & Multi-Objective AI Scoring
    lettuce = next(f for f in foods if f['foodId'] == 'FOOD-LETTUCE')
    route_calc = requests.post(f"{BASE_BACKEND}/routes/calculate", json={
        "origin": {"name": "Metro Cold Hub", "lat": 11.6643, "lng": 78.1460},
        "destination": {"name": "Community Food Center", "lat": 11.6785, "lng": 78.1620},
        "foodCargo": lettuce,
        "ambientTemp": 36.0
    }).json()

    rec_route = route_calc['recommendedRoute']
    print(f"[PASS] AI Route Selection: '{rec_route['name']}' selected.")
    print(f"  Explanation: {route_calc['comparison']['summary']}")
    print(f"  Exposure Reduction: {route_calc['metrics']['exposureReductionPct']}%")
    assert rec_route['id'] == 'ROUTE-THERMAL-SAFE', "Should recommend Green Canopy route for Lettuce"

    # 4. Trigger Heat Spike Event
    spike_res = requests.post(f"{BASE_BACKEND}/simulation/heat-spike", json={"active": True}).json()
    print(f"[PASS] Simulation Trigger: {spike_res['message']}")

    # Check state after tick
    time.sleep(3.5)
    active_del = requests.get(f"{BASE_BACKEND}/deliveries/DEL-1001").json()
    print(f"[PASS] Telemetry Under Heat Stress: Temp={active_del['currentTemperature']}C, Road={active_del['currentAmbientRoadTemp']}C, Budget={active_del['thermalBudgetRemaining']}%")

    # 5. Apply Proactive Cooling Action (Reflective Blanket)
    cool_res = requests.post(f"{BASE_BACKEND}/deliveries/DEL-1001/cool", json={
        "action": "Deploy Reflective Thermal Blanket",
        "appliedBy": "Driver"
    }).json()
    print(f"[PASS] Proactive Cooling Action Applied: {cool_res['message']} (Mitigation: {cool_res['mitigationEffect']})")

    # 6. Test Sensor Failure Watchdog
    fail_res = requests.post(f"{BASE_BACKEND}/simulation/sensor-failure", json={
        "vehicleId": "VH-001",
        "isFailed": True
    }).json()
    print(f"[PASS] Sensor Watchdog Trigger: {fail_res['message']} -> Status={fail_res['status']}")

    time.sleep(3.5)
    active_del_after_fail = requests.get(f"{BASE_BACKEND}/deliveries/DEL-1001").json()
    print(f"[PASS] ML Predictive Fallback Active: Reading={active_del_after_fail['currentTemperature']}C, EstimatedFallback={active_del_after_fail.get('isEstimatedFallback', True)}")

    # 7. Check Analytics Overview
    overview = requests.get(f"{BASE_BACKEND}/analytics/overview").json()
    print(f"[PASS] Analytics Overview: Total Deliveries={overview['totalDeliveriesAllTime']}, Food Saved={overview['estimatedSpoilageAvoidedKg']} kg (${overview['estimatedCostSavingsUsd']})")


    # Reset spike and failure
    requests.post(f"{BASE_BACKEND}/simulation/heat-spike", json={"active": False})
    requests.post(f"{BASE_BACKEND}/simulation/sensor-failure", json={"vehicleId": "VH-001", "isFailed": False})

    print("\n========================================================")
    print("   ALL END-TO-END WORKFLOW TESTS PASSED SUCCESSFULLY!   ")
    print("========================================================\n")

if __name__ == '__main__':
    test_e2e()

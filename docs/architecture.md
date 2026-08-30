# System Architecture & Technical Specifications

## 1. High-Level Architecture Overview

**ThermoRoute** is an end-to-end full-stack platform designed to eliminate hidden food spoilage in urban last-mile delivery caused by microclimates, asphalt solar absorption, and urban heat islands.

```
┌──────────────────────────────────────────────────────────────┐
│                    React 18 Frontend UI                      │
│   (Vite + Tailwind CSS + Leaflet Maps + Recharts Charts)     │
└──────────────┬───────────────────────────────▲───────────────┘
               │ REST API Requests             │ Live Socket.IO Stream
               ▼                               │ (Telemetry, Alerts, Budgets)
┌──────────────────────────────────────────────┴───────────────┐
│                 Node.js + Express Backend                    │
│   (Controllers, Thermal Router, Budget Engine, Simulator)   │
└──────────────┬───────────────────────────────┬───────────────┘
               │                               │
               ▼ REST API                      ▼ Database Queries
┌──────────────────────────────┐ ┌─────────────────────────────┐
│  Python FastAPI ML Service   │ │ MongoDB Database /          │
│ • Random Forest Thermal      │ │ Resilient In-Memory Store   │
│ • Gradient Boosting Spoilage │ │ (Dual-Engine Fallback)      │
└──────────────────────────────┘ └─────────────────────────────┘
```

---

## 2. Microclimate Thermodynamics & Machine Learning Model

### Physical Foundation
Street-level air temperatures differ substantially from regional airport weather forecasts due to:
- **Surface Material & Albedo**: Dark asphalt absorbs up to 90% of solar radiation, raising local road air temperature by +3°C to +6°C.
- **Tree Canopy**: Leaves shade the pavement and provide evaporative cooling, lowering temperatures by -2°C to -4.5°C.
- **Urban Canyons**: High building density traps longwave radiation and restricts wind ventilation.

### ML Formulation
$$T_{\text{street}} = f(T_{\text{regional}}, \text{Humidity}, \text{Solar Radiation}, \text{Tree Canopy \%}, \text{Building Density \%}, \text{Surface Type}, \text{Wind Speed}, \text{Satellite LST})$$

- **Algorithm**: Ensemble Random Forest Regressor & Gradient Boosting Regressors trained on synthetic physics-informed microclimate observations ($R^2 > 0.98$).
- **Output**:
  - `predictedTemperature` (°C)
  - `thermalRisk` (0.00 to 1.00)
  - `confidence` (0.85 to 0.98)

---

## 3. Dynamic Thermal Exposure Budget Formulation

Each sensitive cargo shipment starts with a baseline budget:
$$\text{ThermalBudget}_0 = 100\%$$

For each interval of transit $\Delta t$:
$$\text{ExposurePenalty} = \text{TempFactor} \times \Delta t \times \text{FoodSensitivity} \times (1 + \text{EnvironmentalRisk}) \times \text{CriticalMultiplier} \times \text{CoolingMitigation}$$

Where:
- $\text{TempFactor} = \max(0.2, (T_{\text{cargo}} - 4.0)/4.0 + (T_{\text{road}} - 26.0) \times 0.15)$
- $\text{CriticalMultiplier} = 2.2$ if $T_{\text{road}} > T_{\text{critical}}$, else $1.0$
- $\text{CoolingMitigation} = 0.35$ when reflective blanket or fan is active
- $\text{RemainingBudget}_{t+1} = \max(0, \text{RemainingBudget}_t - \text{ExposurePenalty})$

---

## 4. Multi-Objective Thermal Path Optimization

Traditional navigation chooses the shortest distance path ($D$). ThermoRoute evaluates candidate paths ($R$) by minimizing total cost:
$$\text{Cost}(R) = w_1 \cdot \text{Distance}(R) + w_2 \cdot \text{Duration}(R) + w_3 \cdot \text{ThermalExposure}(R) \times S_{\text{food}}$$

When sensitive cargo (e.g. Lettuce, $S_{\text{food}} = 0.94$) is detected, the algorithm selects the **Thermally Optimized Route**, avoiding the Market Road asphalt heat island in favor of Green Canopy Boulevard, yielding a 46.8% reduction in thermal exposure with only 3 minutes of additional transit time.

---

## 5. IoT Sensor Watchdog & Fail-Safe Fallback

If vehicle hardware IoT sensors stop reporting or fail:
1. The backend watchdog immediately flags `SENSOR OFFLINE`.
2. The system switches in real-time to the **ML Microclimate Predictive Estimate** using coordinates and satellite-derived land surface conditions.
3. The driver cockpit and dispatcher dashboards display an amber warning, preventing silent sensor drift.

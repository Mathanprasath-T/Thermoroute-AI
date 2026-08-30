# ThermoRoute — Hyperlocal Cold-Chain Intelligence & Thermal Routing Platform

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB.svg?style=flat&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109+-009688.svg?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.2+-61DAFB.svg?style=flat&logo=react&logoColor=black)](https://reactjs.org)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933.svg?style=flat&logo=node.js&logoColor=white)](https://nodejs.org)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4+-38B2AC.svg?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **ThermoRoute** is a full-stack, production-style cold-chain intelligence platform that predicts street-level urban microclimate temperatures, allocates dynamic thermal exposure budgets to perishable food cargo, and recommends thermally-safe delivery routes to eliminate hidden spoilage during last-mile logistics.

---

## 1. The Problem: Hidden Last-Mile Spoilage

Traditional logistics routing algorithms optimize strictly for **shortest distance** or **fastest travel time**, using regional airport weather forecasts. However, street-level air temperatures in dense urban areas can vary by **+4°C to +8°C** due to:
- Dark asphalt solar radiation absorption (albedo < 0.15).
- Lack of tree canopy and evaporative shading.
- High building canyon density and thermal mass heat retention.
- Vehicle queueing in unshaded traffic corridors.

When delicate produce (e.g. crisphead lettuce, baby spinach, fresh strawberries) travels through asphalt heat islands, rapid cellular wilting and enzymatic decay deplete the food's shelf life before it reaches destination shelves.

---

## 2. The Solution: Hyperlocal Thermal Intelligence

ThermoRoute replaces blind routing with a biophysical microclimate model:
1. **Street-Level Microclimate Modeling**: Uses Machine Learning (Random Forest & Gradient Boosting) to estimate hyper-local air temperatures from solar exposure, tree canopy %, building density, surface material, and satellite Land Surface Temperature (LST).
2. **Dynamic Thermal Exposure Budget**: Assigns each cargo load a 100% decaying thermal budget that factors cargo temperature, duration, food sensitivity, and ambient road stress.
3. **Multi-Objective Thermal Routing**: Evaluates candidate paths to choose routes that trade slight distance additions for major reductions in thermal exposure (e.g. +0.6 km distance for **46.8% less heat load**).
4. **Proactive Cooling Actions**: Recommends passive cooling interventions (reflective thermal foil blankets, route diversions, auxiliary airflow) before cellular breakdown occurs.
5. **Fail-Safe Watchdog**: Automatically falls back to predictive ML microclimate calculations if IoT hardware sensors fail.

---

## 3. Technology Stack

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS (Dark-mode, glassmorphism, glowing telemetry indicators)
- **Maps**: Leaflet & React-Leaflet with OpenStreetMap & CartoDB Dark tiles (No paid API keys required)
- **Charts**: Recharts (Dynamic temperature curves, thermal budget degradation trends)
- **Icons**: Lucide React
- **Real-Time Stream**: Socket.IO Client

### Backend
- **Server**: Node.js + Express.js
- **Real-Time**: Socket.IO Server
- **Database**: MongoDB with Mongoose (with dual-engine in-memory resilient fallback for instant demo anywhere)
- **Authentication**: JWT & bcrypt with 1-click role demo profiles

### Machine Learning
- **Service**: Python FastAPI (Port 8000)
- **Models**: Scikit-Learn `RandomForestRegressor` and `GradientBoostingRegressor`
- **Dataset**: Physics-informed synthetic urban microclimate & Arrhenius food degradation data ($R^2 > 0.98$)

---

## 4. System Architecture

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

## 5. Quick Start & Installation

### Option A: Local Development Setup

#### 1. Start the Python ML Service
```bash
cd ml-service
python -m pip install -r requirements.txt
python -m training.train_models
python app.py
```
*The ML service will start on `http://localhost:8000`.*

#### 2. Start the Express Backend Server
```bash
cd backend
npm install
node server.js
```
*The backend server will start on `http://localhost:5000` with WebSocket support.*

#### 3. Start the React Frontend Web App
```bash
cd frontend
npm install
npm run dev
```
*Open `http://localhost:3000` (or the Vite dev port) in your browser.*

---

### Option B: Docker Compose (All-in-One)
```bash
docker compose up --build
```

---

## 6. The 2-Minute Judge Demo Experience

1. **Dispatcher View**: Open `http://localhost:3000`. You will see active delivery `DEL-1001` (40 kg Organic Lettuce on Reefer Van VH-001) in transit on the live interactive Leaflet map.
2. **AI Route Recommendation**: Open **Deliveries** &rarr; **Create Delivery**. Select **Organic Lettuce** &rarr; click **Calculate Candidate Routes**. Inspect the side-by-side comparison card:
   > *"Route B is 0.6 km longer (+3 min) but reduces predicted thermal exposure by 46.8% via tree-canopied corridors with 4.6°C cooler microclimates."*
3. **Simulate Heat Spike**: Open the **Demo Controls** floating panel &rarr; click **[ Simulate Heat Spike (+5.5°C) ]**. Observe street temperature surge to 39.4°C and dynamic budget depletion.
4. **Deploy Proactive Cooling**: Click **[ Deploy Blanket ]** to apply a solar-reflective thermal barrier, reducing heat exposure penalty by 65%.
5. **Sensor Failure Watchdog**: Click **[ Simulate Sensor Fail ]** to see the system instantly trigger the **ML Predictive Microclimate Fallback** mode.
6. **Driver & Analyst Views**: Use the top-nav Role Switcher to toggle between **Driver** (mobile-friendly cockpit) and **Analyst** (deep temperature verification & spoilage prevention charts).

---

## 7. Supported Food Categories & Degradation Profiles

| Food Product | Category | Optimal Temp Window | Critical Threshold | Base Shelf Life | Thermal Sensitivity |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Organic Crisphead Lettuce** | Leafy Greens | 0°C – 4°C | 28°C | 48 hours | 0.94 (Very High) |
| **Baby Leaf Spinach** | Leafy Greens | 0°C – 4°C | 26°C | 40 hours | 0.96 (Extreme) |
| **Fresh Coriander (Cilantro)**| Herbs | 0°C – 4°C | 25°C | 36 hours | 0.92 (Very High) |
| **Fresh Strawberries** | Berries | 0°C – 2°C | 24°C | 60 hours | 0.90 (Very High) |
| **Organic Blueberries** | Berries | 0°C – 4°C | 26°C | 96 hours | 0.82 (High) |
| **Vine-Ripened Tomatoes** | Soft Veg | 10°C – 14°C | 34°C | 168 hours | 0.60 (Moderate) |
| **Sweet Bell Peppers** | Soft Veg | 7°C – 10°C | 32°C | 192 hours | 0.55 (Moderate) |
| **Russet Table Potatoes** | Root Veg | 8°C – 12°C | 40°C | 480 hours | 0.25 (Low) |
| **Red Storage Onions** | Root Veg | 10°C – 15°C | 42°C | 600 hours | 0.20 (Low) |
| **Pasteurized Whole Milk** | Dairy | 2°C – 4°C | 20°C | 72 hours | 0.98 (Extreme) |

---

## 8. Scientific & Decision-Support Disclosure

> **Scientific Disclosure**: Street-level microclimate temperatures, Land Surface Temperature (LST) correlations, and kinetic shelf-life decay predictions are simulated estimations produced by our machine learning and physics models for logistics risk intelligence and decision-support. They do not replace certified food-safety laboratory testing.

---

## 9. License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

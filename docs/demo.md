# ThermoRoute 2–3 Minute Demonstration Guide

Follow this guide to demonstrate the platform innovation to hackathon judges in 2–3 minutes.

---

## The 2-Minute Demo Scenario: Sensitive Lettuce Delivery

### Step 1: Open the Dispatcher Dashboard (0:00 - 0:30)
1. Open the web interface at `http://localhost:3000`.
2. Notice the top statistics:
   - **Active Fleet**: 1 delivery in transit (`DEL-1001`, Marcus Rivera carrying 40 kg Organic Lettuce).
   - **Hyperlocal Thermal Risk Map**: Displays high-risk asphalt heat zones (Market Road in Red at 39.4°C) alongside shaded corridors (Green Canopy Blvd in Emerald at 33.8°C).

---

### Step 2: Review the Route Optimization Explanation (0:30 - 1:00)
1. Navigate to **Deliveries** or click **Create New Delivery**.
2. Select **Organic Crisphead Lettuce** (Thermal Sensitivity: 94%).
3. Click **Calculate Candidate Routes**.
4. The **AI Thermal Route Optimization Card** displays:
   > *"Route B (Green Canopy Blvd) is 0.6 km longer (+3 min) but reduces predicted thermal exposure by 46.8% via shaded tree canopies with 4.6°C cooler microclimates."*
5. Show how the AI makes trade-offs between shortest distance vs heat exposure.

---

### Step 3: Trigger Live Simulation Events (1:00 - 2:00)
1. Click the **Demo Controls** button in the top navigation or floating bottom-right drawer.
2. **Simulate a Heat Spike**:
   - Click `[ Simulate Heat Spike (+5.5°C) ]`.
   - Observe the street temperature spike on the active delivery telemetry.
   - The dynamic **Thermal Exposure Budget** gauge decays.
   - The **Alert Banner** immediately notifies: *"Vehicle in Severe Heat Zone"*.
3. **Trigger Proactive Cooling**:
   - Click `[ Deploy Blanket ]` or `[ Apply Cooling Action ]`.
   - Select **Deploy Reflective Thermal Blanket**.
   - Notice the cargo temperature drops and the exposure penalty is reduced by 65%.

---

### Step 4: Test Sensor Hardware Failure Fallback (2:00 - 2:30)
1. Click `[ Simulate Sensor Failure ]`.
2. Notice the instant fail-safe activation:
   - Amber alert: *"SENSOR OFFLINE — Switched to ML Predictive Model"*.
   - The system prevents silent data drift by computing street temperature from coordinates, building density, and satellite LST.

---

### Step 5: Switch to Driver Mobile Cockpit & Analyst Views (2:30 - 3:00)
1. Use the **Role Switcher** in the top navigation bar to click **Driver**.
   - See the mobile-optimized high-contrast cockpit with 1-tap touch actions.
2. Switch to **Analyst**:
   - Inspect the **Regional Forecast vs ML Microclimate vs Sensor Probe** graph.
   - Review the **Avoided Spoilage** and **Top Ranked Urban Heat Hotspots**.

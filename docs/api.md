# ThermoRoute REST API & WebSocket Specification

## Base URL
- Backend Server: `http://localhost:5000/api`
- Python ML Service: `http://localhost:8000`

---

## 1. Authentication Endpoints

### `POST /auth/login`
Logs in with credentials.
- **Request Body**:
  ```json
  { "email": "dispatcher@thermoroute.io", "password": "demo" }
  ```
- **Response (200)**:
  ```json
  { "token": "jwt_token_here", "user": { "userId": "USR-DISP-01", "role": "dispatcher" } }
  ```

### `POST /auth/demo-login`
Instant 1-click login for demonstration.
- **Request Body**:
  ```json
  { "role": "dispatcher" } // or "driver", "analyst"
  ```

---

## 2. Deliveries Endpoints

### `GET /deliveries`
Returns list of deliveries. Supports filters: `?status=in_transit`, `?driverId=...`.

### `POST /deliveries`
Creates a delivery order and computes multi-objective thermal routes.
- **Request Body**:
  ```json
  {
    "vehicleId": "VH-001",
    "driverName": "Marcus Rivera",
    "cargo": { "foodId": "FOOD-LETTUCE", "quantityKg": 40, "initialTemperature": 4.0 },
    "origin": { "name": "Metro Cold Hub", "lat": 11.6643, "lng": 78.1460 },
    "destination": { "name": "Community Food Center", "lat": 11.6785, "lng": 78.1620 }
  }
  ```

### `POST /deliveries/:id/start`
Starts live GPS and sensor simulation for the delivery.

### `POST /deliveries/:id/cool`
Applies proactive cooling intervention (e.g. `Deploy Reflective Thermal Blanket`).

### `POST /deliveries/:id/divert`
Diverts active vehicle onto the Green Canopy Thermal-Safe Route.

### `POST /deliveries/:id/complete`
Completes delivery and archives final metrics for analytics.

---

## 3. Thermal Microclimate & Route Optimization

### `POST /thermal/predict`
Calculates microclimate street temperature and thermal risk index.

### `POST /routes/calculate`
Evaluates candidate routes and generates explainable AI trade-off comparison.

---

## 4. Real-Time WebSocket (Socket.IO) Events

| Event Name | Direction | Payload Description |
| :--- | :--- | :--- |
| `sensor:reading` | Server &rarr; Client | Real-time GPS coordinates, temp, humidity, speed, risk |
| `delivery:update` | Server &rarr; Client | Dynamic thermal budget %, quality score, shelf life |
| `alert:new` | Server &rarr; Client | Critical & Warning cooling alert notifications |
| `simulation:heat_spike` | Server &rarr; Client | Heatwave trigger (+5.5°C) state update |
| `simulation:sensor_failure`| Server &rarr; Client | Sensor offline fallback notification |
| `delivery:completed` | Server &rarr; Client | Final quality and preserved budget summary |

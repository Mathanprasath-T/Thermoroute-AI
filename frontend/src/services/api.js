import axios from 'axios';

const api = axios.create({
  baseURL: 'https://thermoroute-ai-2.onrender.com/api',  // ✅ Updated to use your Render backend
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('thermoroute_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  demoLogin: (role) => api.post('/auth/demo-login', { role }),
  getMe: () => api.get('/auth/me')
};

export const deliveryAPI = {
  getAll: (params) => api.get('/deliveries', { params }),
  getById: (id) => api.get(`/deliveries/${id}`),
  create: (data) => api.post('/deliveries', data),
  start: (id) => api.post(`/deliveries/${id}/start`),
  complete: (id) => api.post(`/deliveries/${id}/complete`),
  applyCooling: (id, data) => api.post(`/deliveries/${id}/cool`, data),
  divert: (id) => api.post(`/deliveries/${id}/divert`),
  delete: (id) => api.delete(`/deliveries/${id}`)
};

export const vehicleAPI = {
  getAll: () => api.get('/vehicles'),
  getById: (id) => api.get(`/vehicles/${id}`),
  create: (data) => api.post('/vehicles', data)
};

export const foodAPI = {
  getAll: () => api.get('/food'),
  getById: (id) => api.get(`/food/${id}`)
};

export const thermalAPI = {
  getZones: () => api.get('/thermal/zones'),
  predict: (data) => api.post('/thermal/predict', data),
  foodRisk: (data) => api.post('/thermal/food-risk', data)
};

export const weatherAPI = {
  getCurrent: (lat, lon) => api.get('/weather/current', { params: { lat, lon } })
};

export const routeAPI = {
  getLandmarks: () => api.get('/routes/landmarks'),
  calculate: (data) => api.post('/routes/calculate', data),
  optimize: (data) => api.post('/routes/optimize', data)
};

export const sensorAPI = {
  getReadings: (params) => api.get('/sensors/readings', { params }),
  ingest: (data) => api.post('/sensors/readings', data)
};

export const alertAPI = {
  getAll: (params) => api.get('/alerts', { params }),
  getCoolingCatalog: () => api.get('/alerts/cooling-catalog'),
  acknowledge: (id) => api.put(`/alerts/${id}/acknowledge`),
  resolve: (id) => api.put(`/alerts/${id}/resolve`)
};

export const analyticsAPI = {
  getOverview: () => api.get('/analytics/overview'),
  getTrends: () => api.get('/analytics/thermal-trends'),
  getHeatZones: () => api.get('/analytics/heat-zones'),
  getAuditReport: (deliveryId) => api.get('/analytics/report', { params: { deliveryId } })
};

export const simulationAPI = {
  getState: () => api.get('/simulation/state'),
  setTemperature: (temperature) => api.post('/simulation/temperature', { temperature }),
  setHumidity: (humidity) => api.post('/simulation/humidity', { humidity }),
  triggerHeatSpike: (active) => api.post('/simulation/heat-spike', { active }),
  toggleSensorFailure: (vehicleId, isFailed) => api.post('/simulation/sensor-failure', { vehicleId, isFailed }),
  resetScenario: () => api.post('/simulation/reset')
};

export default api;

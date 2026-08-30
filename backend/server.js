/**
 * ThermoRoute Express + Socket.IO Backend Server.
 */

const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const axios = require('axios');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const authRoutes = require('./routes/authRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const foodRoutes = require('./routes/foodRoutes');
const thermalRoutes = require('./routes/thermalRoutes');
const routeRoutes = require('./routes/routeRoutes');
const sensorRoutes = require('./routes/sensorRoutes');
const alertRoutes = require('./routes/alertRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const simulationRoutes = require('./routes/simulationRoutes');

const seedDatabase = require('./seed/seedData');
const simulator = require('./services/sensorSimulator');

const app = express();
const server = http.createServer(app);

// Enable CORS for frontend
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Setup Socket.IO
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

simulator.setSocketIO(io);

io.on('connection', (socket) => {
  console.log(`[Socket.IO] Client connected: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/food', foodRoutes);
app.use('/api/thermal', thermalRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/sensors', sensorRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/simulation', simulationRoutes);

// OpenWeather data stays server-side so the API key is never exposed in the browser.
app.get('/api/weather/current', async (req, res) => {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) return res.status(503).json({ error: 'Weather service is not configured.' });
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return res.status(400).json({ error: 'Valid lat and lon query parameters are required.' });
  }

  try {
    const { data } = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: { lat, lon, units: 'metric', appid: apiKey },
      timeout: 10000
    });
    res.json({
      temperatureC: data.main.temp,
      feelsLikeC: data.main.feels_like,
      humidityPct: data.main.humidity,
      condition: data.weather?.[0]?.description || 'Unknown',
      observedAt: data.dt
    });
  } catch (error) {
    res.status(error.response?.status || 502).json({ error: 'Unable to retrieve current weather data.' });
  }
});

app.get('/api/weather/tiles/:z/:x/:y', async (req, res) => {
  const { z, x, y } = req.params;
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) return res.status(503).end();
  if (![z, x, y].every((value) => /^\d+$/.test(value))) return res.status(400).end();

  try {
    const response = await axios.get(`https://tile.openweathermap.org/map/temp_new/${z}/${x}/${y}.png`, {
      params: { appid: apiKey },
      responseType: 'arraybuffer',
      timeout: 10000
    });
    res.set('Cache-Control', 'public, max-age=600');
    res.type(response.headers['content-type'] || 'image/png').send(response.data);
  } catch (error) {
    res.status(error.response?.status || 502).end();
  }
});

// Root & Info endpoints
app.get('/', (req, res) => {
  res.json({
    platform: 'ThermoRoute Hyperlocal Cold-Chain Intelligence',
    status: 'online',
    frontendWebApp: 'http://localhost:3000',
    backendApi: 'http://localhost:5000/api',
    endpoints: {
      health: '/api/health',
      deliveries: '/api/deliveries',
      thermalZones: '/api/thermal/zones',
      vehicles: '/api/vehicles',
      foodCatalog: '/api/food',
      analytics: '/api/analytics/overview',
      simulationState: '/api/simulation/state'
    },
    message: 'To open the interactive user prototype, visit http://localhost:3000 in your browser.'
  });
});

app.get('/api', (req, res) => {
  res.json({
    platform: 'ThermoRoute API Gateway',
    status: 'online',
    frontendWebApp: 'http://localhost:3000',
    availableEndpoints: [
      '/api/health',
      '/api/auth/demo-login',
      '/api/deliveries',
      '/api/vehicles',
      '/api/food',
      '/api/thermal/zones',
      '/api/routes/calculate',
      '/api/alerts',
      '/api/analytics/overview',
      '/api/simulation/state'
    ],
    message: 'ThermoRoute REST APIs are ready. To view the UI, open http://localhost:3000'
  });
});

// Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'ThermoRoute Backend API',
    simulatorRunning: simulator.isRunning,
    dbMode: mongoose.connection.readyState === 1 ? 'mongodb' : 'in_memory_resilient_store',
    timestamp: new Date()
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'ThermoRoute Backend API',
    simulatorRunning: simulator.isRunning,
    dbMode: mongoose.connection.readyState === 1 ? 'mongodb' : 'in_memory_resilient_store',
    timestamp: new Date()
  });
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

async function startServer() {
  // Attempt MongoDB connection if configured
  if (MONGODB_URI) {
    try {
      await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 2500 });
      console.log('[MongoDB] Connected to database successfully.');
    } catch (err) {
      console.warn('[MongoDB] Connection unavailable. Falling back to In-Memory resilient data store.');
    }
  } else {
    console.log('[Database] Operating with resilient in-memory demo data store.');
  }

  // Seed default data & demo delivery scenario
  await seedDatabase();

  // Start real-time simulation engine
  simulator.start();

  server.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`  ThermoRoute Backend running on http://localhost:${PORT}`);
    console.log(`  WebSocket (Socket.IO) ready on port ${PORT}`);
    console.log(`  Demo Mode: Active with live sensor simulation`);
    console.log(`======================================================\n`);
  });
}

startServer();

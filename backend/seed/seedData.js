/**
 * Comprehensive Seed Data for ThermoRoute Platform.
 * Populates realistic urban microclimate zones, vehicle fleet, food library,
 * historical deliveries, and the primary live Lettuce demonstration scenario.
 */

const bcrypt = require('bcryptjs');
const memoryStore = require('../services/dbFallback');

async function seedDatabase(isReset = false) {
  if (isReset) {
    memoryStore.clear();
  }

  // 1. Users
  const passwordHash = await bcrypt.hash('demo123', 8);
  const users = [
    {
      userId: 'USR-DISP-01',
      name: 'Elena Vance',
      email: 'dispatcher@thermoroute.io',
      password: passwordHash,
      role: 'dispatcher',
      phone: '+1 (555) 234-5678',
      assignedVehicleId: null
    },
    {
      userId: 'USR-DRV-01',
      name: 'Marcus Rivera',
      email: 'driver@thermoroute.io',
      password: passwordHash,
      role: 'driver',
      phone: '+1 (555) 876-5432',
      assignedVehicleId: 'VH-001'
    },
    {
      userId: 'USR-ANL-01',
      name: 'Dr. Sarah Chen',
      email: 'analyst@thermoroute.io',
      password: passwordHash,
      role: 'analyst',
      phone: '+1 (555) 345-6789',
      assignedVehicleId: null
    },
    {
      userId: 'USR-DRV-02',
      name: 'David Kim',
      email: 'driver2@thermoroute.io',
      password: passwordHash,
      role: 'driver',
      phone: '+1 (555) 987-6543',
      assignedVehicleId: 'VH-002'
    },
    {
      userId: 'USR-ADMIN',
      name: 'System Admin',
      email: 'admin@thermoroute.io',
      password: passwordHash,
      role: 'admin',
      phone: '+1 (555) 000-1111',
      assignedVehicleId: null
    }
  ];

  users.forEach(u => memoryStore.insert('users', u));

  // 2. Vehicles
  const vehicles = [
    {
      vehicleId: 'VH-001',
      name: 'Reefer Electric Van #01',
      type: 'Refrigerated Electric Van',
      capacityKg: 400,
      sensorId: 'SNS-VH-001',
      status: 'in_transit',
      sensorStatus: 'active',
      batteryPct: 88,
      currentLocation: { lat: 11.6643, lng: 78.1460 },
      heading: 45,
      speedKmh: 24,
      currentTemperature: 4.2,
      currentHumidity: 58,
      activeDeliveryId: 'DEL-1001'
    },
    {
      vehicleId: 'VH-002',
      name: 'Insulated E-Cargo Bike #02',
      type: 'Insulated E-Cargo Bike',
      capacityKg: 120,
      sensorId: 'SNS-VH-002',
      status: 'available',
      sensorStatus: 'active',
      batteryPct: 94,
      currentLocation: { lat: 11.6620, lng: 78.1490 },
      heading: 90,
      speedKmh: 0,
      currentTemperature: 3.8,
      currentHumidity: 62,
      activeDeliveryId: null
    },
    {
      vehicleId: 'VH-003',
      name: 'Heavy Reefer Transporter #03',
      type: 'Refrigerated Electric Van',
      capacityKg: 650,
      sensorId: 'SNS-VH-003',
      status: 'available',
      sensorStatus: 'active',
      batteryPct: 76,
      currentLocation: { lat: 11.6520, lng: 78.1580 },
      heading: 180,
      speedKmh: 0,
      currentTemperature: 4.0,
      currentHumidity: 55,
      activeDeliveryId: null
    },
    {
      vehicleId: 'VH-004',
      name: 'Smart Cold Box Fleet #04',
      type: 'Standard Delivery Van',
      capacityKg: 300,
      sensorId: 'SNS-VH-004',
      status: 'available',
      sensorStatus: 'active',
      batteryPct: 90,
      currentLocation: { lat: 11.6850, lng: 78.1380 },
      heading: 270,
      speedKmh: 0,
      currentTemperature: 4.5,
      currentHumidity: 57,
      activeDeliveryId: null
    },
    {
      vehicleId: 'VH-005',
      name: 'Urban Rapid Carrier #05',
      type: 'Insulated E-Cargo Bike',
      capacityKg: 150,
      sensorId: 'SNS-VH-005',
      status: 'maintenance',
      sensorStatus: 'degraded',
      batteryPct: 42,
      currentLocation: { lat: 11.6710, lng: 78.1740 },
      heading: 0,
      speedKmh: 0,
      currentTemperature: 5.1,
      currentHumidity: 60,
      activeDeliveryId: null
    }
  ];

  vehicles.forEach(v => memoryStore.insert('vehicles', v));

  // 3. Food Products
  const foodProducts = [
    {
      foodId: 'FOOD-LETTUCE',
      name: 'Organic Crisphead Lettuce',
      category: 'leafy_greens',
      optimalTemperatureMin: 0,
      optimalTemperatureMax: 4,
      criticalTemperature: 28,
      baseShelfLifeHours: 48,
      thermalSensitivity: 0.94,
      humidityOptimumMin: 90,
      humidityOptimumMax: 98,
      icon: 'salad',
      spoilageMechanism: 'Rapid cellular wilting, moisture transpiration & vascular browning',
      coolingProtocol: 'Reflective foil blanket + high-humidity micro-insulation'
    },
    {
      foodId: 'FOOD-SPINACH',
      name: 'Baby Leaf Spinach',
      category: 'leafy_greens',
      optimalTemperatureMin: 0,
      optimalTemperatureMax: 4,
      criticalTemperature: 26,
      baseShelfLifeHours: 40,
      thermalSensitivity: 0.96,
      humidityOptimumMin: 90,
      humidityOptimumMax: 95,
      icon: 'leaf',
      spoilageMechanism: 'Accelerated chlorophyll breakdown and respiration spike',
      coolingProtocol: 'Pre-cooled gel packs + immediate canopy routing'
    },
    {
      foodId: 'FOOD-CORIANDER',
      name: 'Fresh Coriander (Cilantro)',
      category: 'herbs',
      optimalTemperatureMin: 0,
      optimalTemperatureMax: 4,
      criticalTemperature: 25,
      baseShelfLifeHours: 36,
      thermalSensitivity: 0.92,
      humidityOptimumMin: 85,
      humidityOptimumMax: 95,
      icon: 'sprout',
      spoilageMechanism: 'Leaf yellowing, essential oil evaporation and fungal decay',
      coolingProtocol: 'Insulated thermal tote + zero direct solar exposure'
    },
    {
      foodId: 'FOOD-STRAWBERRY',
      name: 'Fresh Strawberries',
      category: 'berries',
      optimalTemperatureMin: 0,
      optimalTemperatureMax: 2,
      criticalTemperature: 24,
      baseShelfLifeHours: 60,
      thermalSensitivity: 0.90,
      humidityOptimumMin: 90,
      humidityOptimumMax: 95,
      icon: 'cherry',
      spoilageMechanism: 'Botrytis cinerea mold growth, berry softening & sugar fermentation',
      coolingProtocol: 'Active refrigeration airflow + radiant barrier'
    },
    {
      foodId: 'FOOD-BLUEBERRY',
      name: 'Organic Blueberries',
      category: 'berries',
      optimalTemperatureMin: 0,
      optimalTemperatureMax: 4,
      criticalTemperature: 26,
      baseShelfLifeHours: 96,
      thermalSensitivity: 0.82,
      humidityOptimumMin: 85,
      humidityOptimumMax: 90,
      icon: 'circle-dot',
      spoilageMechanism: 'Skin shriveling and fungal decay',
      coolingProtocol: 'Vented cold container'
    },
    {
      foodId: 'FOOD-TOMATO',
      name: 'Vine-Ripened Tomatoes',
      category: 'soft_vegetables',
      optimalTemperatureMin: 10,
      optimalTemperatureMax: 14,
      criticalTemperature: 34,
      baseShelfLifeHours: 168,
      thermalSensitivity: 0.60,
      humidityOptimumMin: 85,
      humidityOptimumMax: 90,
      icon: 'apple',
      spoilageMechanism: 'Rapid softening, mealy texture & mold vulnerability above 35°C',
      coolingProtocol: 'Passive shade cover'
    },
    {
      foodId: 'FOOD-BELLPEPPER',
      name: 'Sweet Bell Peppers',
      category: 'soft_vegetables',
      optimalTemperatureMin: 7,
      optimalTemperatureMax: 10,
      criticalTemperature: 32,
      baseShelfLifeHours: 192,
      thermalSensitivity: 0.55,
      humidityOptimumMin: 85,
      humidityOptimumMax: 90,
      icon: 'flame',
      spoilageMechanism: 'Caloric respiration depletion and skin pitting',
      coolingProtocol: 'Standard insulated compartment'
    },
    {
      foodId: 'FOOD-POTATO',
      name: 'Russet Table Potatoes',
      category: 'root_vegetables',
      optimalTemperatureMin: 8,
      optimalTemperatureMax: 12,
      criticalTemperature: 40,
      baseShelfLifeHours: 480,
      thermalSensitivity: 0.25,
      humidityOptimumMin: 80,
      humidityOptimumMax: 90,
      icon: 'box',
      spoilageMechanism: 'Sprouting and solanine formation under extreme heat',
      coolingProtocol: 'Ventilated dry storage'
    },
    {
      foodId: 'FOOD-ONION',
      name: 'Red Storage Onions',
      category: 'root_vegetables',
      optimalTemperatureMin: 10,
      optimalTemperatureMax: 15,
      criticalTemperature: 42,
      baseShelfLifeHours: 600,
      thermalSensitivity: 0.20,
      humidityOptimumMin: 65,
      humidityOptimumMax: 75,
      icon: 'layers',
      spoilageMechanism: 'Neck rot and internal moisture condensation',
      coolingProtocol: 'Dry ventilation'
    },
    {
      foodId: 'FOOD-MILK',
      name: 'Pasteurized Organic Whole Milk',
      category: 'dairy',
      optimalTemperatureMin: 2,
      optimalTemperatureMax: 4,
      criticalTemperature: 20,
      baseShelfLifeHours: 72,
      thermalSensitivity: 0.98,
      humidityOptimumMin: 50,
      humidityOptimumMax: 80,
      icon: 'cup-soda',
      spoilageMechanism: 'Bacterial lactic fermentation and protein curdling',
      coolingProtocol: 'High-power active refrigeration only'
    }
  ];

  foodProducts.forEach(fp => memoryStore.insert('foodProducts', fp));

  // 4. Urban Thermal Risk Zones
  const thermalZones = [
    {
      zoneId: 'ZONE-01-MARKET',
      name: 'Market Road Asphalt Heat Island',
      description: 'Dense commercial street, dark asphalt, 92% building density, minimal tree cover.',
      center: { lat: 11.6715, lng: 78.1530 },
      radiusMeters: 550,
      polygonCoordinates: [
        [11.6690, 78.1500],
        [11.6740, 78.1510],
        [11.6735, 78.1560],
        [11.6685, 78.1550]
      ],
      currentTemperature: 39.4,
      humidity: 48,
      treeCoverPct: 6,
      buildingDensityPct: 92,
      surfaceType: 'asphalt',
      solarExposure: 0.94,
      windFactor: 0.9,
      thermalRisk: 0.88,
      riskCategory: 'Critical',
      satelliteLst: 43.8,
      historicalAvgTemp: 38.6
    },
    {
      zoneId: 'ZONE-02-INDUSTRIAL',
      name: 'Industrial Hwy Corridor',
      description: 'Wide multi-lane concrete expressway with zero overhead shading.',
      center: { lat: 11.6750, lng: 78.1575 },
      radiusMeters: 600,
      polygonCoordinates: [
        [11.6720, 78.1550],
        [11.6780, 78.1560],
        [11.6770, 78.1610],
        [11.6710, 78.1600]
      ],
      currentTemperature: 38.8,
      humidity: 50,
      treeCoverPct: 10,
      buildingDensityPct: 80,
      surfaceType: 'concrete',
      solarExposure: 0.90,
      windFactor: 1.8,
      thermalRisk: 0.79,
      riskCategory: 'High',
      satelliteLst: 42.1,
      historicalAvgTemp: 37.8
    },
    {
      zoneId: 'ZONE-03-GREENCANOPY',
      name: 'Green Canopy Boulevard (Cool Corridor)',
      description: 'Protected urban corridor with 65% mature neem and banyan tree canopy.',
      center: { lat: 11.6635, lng: 78.1545 },
      radiusMeters: 700,
      polygonCoordinates: [
        [11.6610, 78.1510],
        [11.6660, 78.1520],
        [11.6650, 78.1580],
        [11.6600, 78.1570]
      ],
      currentTemperature: 33.8,
      humidity: 64,
      treeCoverPct: 65,
      buildingDensityPct: 35,
      surfaceType: 'pavers',
      solarExposure: 0.35,
      windFactor: 2.4,
      thermalRisk: 0.24,
      riskCategory: 'Low',
      satelliteLst: 35.2,
      historicalAvgTemp: 33.5
    },
    {
      zoneId: 'ZONE-04-RIVERSIDE',
      name: 'Riverside Parkway',
      description: 'Waterfront avenue benefiting from natural water evaporative cooling breezes.',
      center: { lat: 11.6620, lng: 78.1490 },
      radiusMeters: 500,
      polygonCoordinates: [
        [11.6600, 78.1460],
        [11.6640, 78.1470],
        [11.6630, 78.1520],
        [11.6590, 78.1510]
      ],
      currentTemperature: 33.2,
      humidity: 68,
      treeCoverPct: 48,
      buildingDensityPct: 25,
      surfaceType: 'pavers',
      solarExposure: 0.42,
      windFactor: 3.1,
      thermalRisk: 0.20,
      riskCategory: 'Low',
      satelliteLst: 34.5,
      historicalAvgTemp: 33.0
    },
    {
      zoneId: 'ZONE-05-TECHHUB',
      name: 'Tech District Commercial Ring',
      description: 'Glass-clad high-rise commercial zone with reflected solar glare.',
      center: { lat: 11.6810, lng: 78.1550 },
      radiusMeters: 450,
      polygonCoordinates: [
        [11.6790, 78.1520],
        [11.6830, 78.1530],
        [11.6820, 78.1580],
        [11.6780, 78.1570]
      ],
      currentTemperature: 37.6,
      humidity: 52,
      treeCoverPct: 18,
      buildingDensityPct: 88,
      surfaceType: 'concrete',
      solarExposure: 0.82,
      windFactor: 1.2,
      thermalRisk: 0.68,
      riskCategory: 'High',
      satelliteLst: 40.5,
      historicalAvgTemp: 36.8
    }
  ];

  thermalZones.forEach(z => memoryStore.insert('thermalZones', z));

  // 5. Active Primary Demo Delivery: Lettuce on VH-001
  const waypointsSafe = [
    [11.6643, 78.1460], // Metro Cold Hub (Origin)
    [11.6620, 78.1490], // Riverside Way
    [11.6635, 78.1545], // Tree Canopy Blvd
    [11.6690, 78.1590], // East Park Lane
    [11.6740, 78.1610], // Garden Way
    [11.6785, 78.1620]  // Community Food Center (Destination)
  ];

  const waypointsShort = [
    [11.6643, 78.1460],
    [11.6680, 78.1495],
    [11.6715, 78.1530], // Market Rd Heat Island (39.4°C)
    [11.6750, 78.1575], // Industrial Hwy
    [11.6785, 78.1620]
  ];

  const demoDelivery = {
    deliveryId: 'DEL-1001',
    driverId: 'USR-DRV-01',
    driverName: 'Marcus Rivera',
    vehicleId: 'VH-001',
    vehicleName: 'Reefer Electric Van #01',
    origin: { name: 'Metro Cold Hub (Origin)', lat: 11.6643, lng: 78.1460 },
    destination: { name: 'Community Food Center', lat: 11.6785, lng: 78.1620 },
    cargo: {
      foodId: 'FOOD-LETTUCE',
      name: 'Organic Crisphead Lettuce',
      category: 'leafy_greens',
      quantityKg: 40,
      startingQuality: 98.0,
      initialTemperature: 4.0,
      optimalTemperatureMin: 0,
      optimalTemperatureMax: 4,
      criticalTemperature: 28,
      thermalSensitivity: 0.94,
      baseShelfLifeHours: 48
    },
    priority: 'high',
    maxAcceptableTemperature: 8.0,
    maxDeliveryTimeMin: 35,
    recommendedRoute: {
      id: 'ROUTE-THERMAL-SAFE',
      name: 'Thermally Optimized Route (Via Green Canopy Blvd)',
      distanceKm: 5.7,
      durationMin: 20,
      avgTemperature: 34.5,
      thermalRisk: 0.28,
      thermalExposureUnits: 22.4,
      foodRiskCost: 38.5,
      totalScore: 42.0,
      isRecommended: true,
      waypoints: waypointsSafe,
      explanation: 'Reduces predicted thermal exposure by 46.8% via tree-canopied corridors with 4.6°C cooler microclimates.'
    },
    alternativeRoutes: [
      {
        id: 'ROUTE-SHORTEST-DIRECT',
        name: 'Shortest Distance Route (Via Market Road)',
        distanceKm: 5.1,
        durationMin: 17,
        avgTemperature: 39.1,
        thermalRisk: 0.84,
        thermalExposureUnits: 42.1,
        foodRiskCost: 88.2,
        totalScore: 78.0,
        isRecommended: false,
        waypoints: waypointsShort,
        explanation: 'Fastest by 3 minutes, but exposes lettuce to extreme asphalt heat island (avg 39.1°C).'
      }
    ],
    activeRoute: {
      id: 'ROUTE-THERMAL-SAFE',
      name: 'Thermally Optimized Route (Via Green Canopy Blvd)',
      distanceKm: 5.7,
      durationMin: 20,
      avgTemperature: 34.5,
      thermalRisk: 0.28,
      thermalExposureUnits: 22.4,
      waypoints: waypointsSafe
    },
    currentWaypointIndex: 1,
    status: 'in_transit',
    thermalBudgetRemaining: 88.5,
    currentQualityScore: 96.2,
    spoilageRisk: 0.12,
    spoilageRiskCategory: 'Low',
    estimatedShelfLifeHours: 44.2,
    formattedShelfLife: '44h 12m',
    currentLocation: { lat: 11.6620, lng: 78.1490 },
    currentTemperature: 4.2,
    currentAmbientRoadTemp: 34.2,
    currentHumidity: 58,
    currentSpeedKmh: 24,
    currentThermalZoneName: 'Riverside Way Shade Corridor',
    coolingActions: [
      {
        action: 'Pre-Trip Thermal Barrier Inspection',
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
        appliedBy: 'Driver',
        status: 'completed'
      }
    ],
    temperatureHistory: [
      { temp: 4.0, roadTemp: 33.0, budget: 100.0, quality: 98.0, timestamp: new Date(Date.now() - 10 * 60 * 1000) },
      { temp: 4.1, roadTemp: 33.5, budget: 94.0, quality: 97.2, timestamp: new Date(Date.now() - 5 * 60 * 1000) },
      { temp: 4.2, roadTemp: 34.2, budget: 88.5, quality: 96.2, timestamp: new Date() }
    ],
    createdAt: new Date(Date.now() - 20 * 60 * 1000),
    startedAt: new Date(Date.now() - 15 * 60 * 1000),
    completedAt: null
  };

  memoryStore.insert('deliveries', demoDelivery);

  // 6. Historical Seed Deliveries (19 completed deliveries for analytics)
  const pastItems = [
    { food: foodProducts[0], kg: 35, budget: 82, quality: 91, avoided: 32 },
    { food: foodProducts[1], kg: 25, budget: 78, quality: 89, avoided: 28 },
    { food: foodProducts[3], kg: 50, budget: 75, quality: 88, avoided: 45 },
    { food: foodProducts[4], kg: 40, budget: 86, quality: 93, avoided: 30 },
    { food: foodProducts[5], kg: 80, budget: 90, quality: 95, avoided: 18 },
    { food: foodProducts[6], kg: 60, budget: 92, quality: 96, avoided: 15 },
    { food: foodProducts[7], kg: 120, budget: 95, quality: 98, avoided: 8 },
    { food: foodProducts[8], kg: 100, budget: 96, quality: 99, avoided: 6 },
    { food: foodProducts[9], kg: 90, budget: 84, quality: 92, avoided: 52 },
    { food: foodProducts[0], kg: 45, budget: 79, quality: 90, avoided: 36 }
  ];

  for (let i = 0; i < 19; i++) {
    const p = pastItems[i % pastItems.length];
    const pastDel = {
      deliveryId: `DEL-${1002 + i}`,
      driverId: i % 2 === 0 ? 'USR-DRV-01' : 'USR-DRV-02',
      driverName: i % 2 === 0 ? 'Marcus Rivera' : 'David Kim',
      vehicleId: `VH-00${(i % 4) + 1}`,
      vehicleName: `Fleet Reefer VH-00${(i % 4) + 1}`,
      origin: { name: 'Metro Cold Hub', lat: 11.6643, lng: 78.1460 },
      destination: { name: 'Community Food Center', lat: 11.6785, lng: 78.1620 },
      cargo: {
        foodId: p.food.foodId,
        name: p.food.name,
        category: p.food.category,
        quantityKg: p.kg,
        startingQuality: 98.0,
        initialTemperature: 4.0,
        thermalSensitivity: p.food.thermalSensitivity,
        baseShelfLifeHours: p.food.baseShelfLifeHours
      },
      status: 'completed',
      thermalBudgetRemaining: p.budget,
      currentQualityScore: p.quality,
      spoilageRisk: 0.1,
      spoilageRiskCategory: 'Low',
      estimatedShelfLifeHours: p.food.baseShelfLifeHours * 0.85,
      formattedShelfLife: `${Math.floor(p.food.baseShelfLifeHours * 0.85)}h 00m`,
      currentLocation: { lat: 11.6785, lng: 78.1620 },
      currentTemperature: 4.3,
      currentAmbientRoadTemp: 34.0,
      createdAt: new Date(Date.now() - (i + 1) * 86400000),
      startedAt: new Date(Date.now() - (i + 1) * 86400000 + 100000),
      completedAt: new Date(Date.now() - (i + 1) * 86400000 + 1800000)
    };
    memoryStore.insert('deliveries', pastDel);
  }

  // 7. Seed 500+ Historical Sensor Readings
  const baseTime = Date.now() - 24 * 3600 * 1000;
  for (let i = 0; i < 520; i++) {
    const timeOffset = baseTime + i * (24 * 3600 * 1000 / 520);
    const hour = new Date(timeOffset).getHours();
    const isDay = hour >= 9 && hour <= 17;
    const ambient = isDay ? 34.0 + Math.sin((hour - 9) / 8 * Math.PI) * 5.2 : 28.0;
    
    memoryStore.insert('sensorReadings', {
      readingId: `RDG-HIST-${i}`,
      vehicleId: 'VH-001',
      deliveryId: 'DEL-1001',
      temperature: Math.round((4.0 + Math.random() * 0.8) * 10) / 10,
      humidity: Math.round(55 + Math.random() * 10),
      latitude: 11.6643 + (i * 0.00003),
      longitude: 78.1460 + (i * 0.00003),
      speedKmh: Math.floor(20 + Math.random() * 15),
      ambientRoadTemp: Math.round(ambient * 10) / 10,
      thermalRisk: Math.round(Math.max(0.1, Math.min(0.9, (ambient - 28.0) / 14.0)) * 100) / 100,
      isEstimatedFallback: false,
      sensorStatus: 'active',
      timestamp: new Date(timeOffset)
    });
  }

  // 8. Sample Alert
  memoryStore.insert('alerts', {
    alertId: 'ALT-INIT-01',
    deliveryId: 'DEL-1001',
    vehicleId: 'VH-001',
    driverId: 'USR-DRV-01',
    severity: 'INFO',
    title: 'Thermal Corridor Established',
    message: 'Delivery is proceeding on Green Canopy Blvd. Predicted thermal exposure reduced by 46.8%.',
    zoneName: 'Green Canopy Boulevard',
    predictedTemperature: 34.5,
    recommendedAction: 'Maintain current speed and preserve thermal blanket barrier.',
    status: 'active',
    isActionCompleted: false,
    timestamp: new Date()
  });

  console.log(`[SeedData] Loaded 5 Users, 5 Vehicles, 10 Food Profiles, 5 Thermal Zones, 20 Deliveries, and ${memoryStore.get('sensorReadings').length} Sensor Readings.`);
}

module.exports = seedDatabase;

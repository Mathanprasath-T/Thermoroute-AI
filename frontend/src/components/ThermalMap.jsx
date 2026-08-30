import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, Polygon, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Flame, Trees, Navigation, ShieldCheck, Thermometer, AlertTriangle } from 'lucide-react';

// Custom Map Auto-Center Helper
function ChangeView({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, zoom || 14);
    }
  }, [center, zoom, map]);
  return null;
}

// Custom Leaflet DivIcons
const createVehicleIcon = (temp, isSafe, isFailed) => {
  return L.divIcon({
    className: 'custom-vehicle-marker',
    html: `
      <div style="
        position: relative;
        display: flex;
        align-items: center;
        gap: 4px;
        background: ${isFailed ? '#7c2d12' : '#0b1329'};
        border: 2px solid ${isFailed ? '#f97316' : (isSafe ? '#10b981' : '#06b6d4')};
        padding: 4px 8px;
        border-radius: 9999px;
        color: white;
        font-family: monospace;
        font-size: 11px;
        font-weight: bold;
        box-shadow: 0 0 15px ${isFailed ? 'rgba(249, 115, 22, 0.6)' : (isSafe ? 'rgba(16, 185, 129, 0.5)' : 'rgba(6, 182, 212, 0.5)')};
        white-space: nowrap;
      ">
        <span style="
          width: 8px;
          height: 8px;
          border-radius: 9999px;
          background: ${isFailed ? '#fb923c' : (isSafe ? '#34d399' : '#22d3ee')};
          display: inline-block;
          animation: pulse 1.5s infinite;
        "></span>
        <span>🚚 ${temp}°C</span>
      </div>
    `,
    iconSize: [85, 28],
    iconAnchor: [42, 14]
  });
};

const createLandmarkIcon = (type, title) => {
  const isOrigin = type === 'origin';
  return L.divIcon({
    className: 'custom-landmark-marker',
    html: `
      <div style="
        background: ${isOrigin ? '#06b6d4' : '#10b981'};
        color: #070b14;
        font-family: monospace;
        font-size: 10px;
        font-weight: 800;
        padding: 3px 6px;
        border-radius: 6px;
        border: 2px solid white;
        box-shadow: 0 4px 12px rgba(0,0,0,0.5);
        white-space: nowrap;
      ">
        ${isOrigin ? '🏭 ' + title : '🎯 ' + title}
      </div>
    `,
    iconSize: [110, 24],
    iconAnchor: [55, 12]
  });
};

export default function ThermalMap({
  vehicles = [],
  activeDelivery = null,
  thermalZones = [],
  showCandidateRoutes = true,
  selectedRoute = null,
  height = '500px'
}) {
  const defaultCenter = [11.6685, 11.6685 ? 78.1540 : 78.1540];

  const mapCenter = activeDelivery?.currentLocation
    ? [activeDelivery.currentLocation.lat, activeDelivery.currentLocation.lng]
    : (vehicles.length > 0 && vehicles[0].currentLocation
      ? [vehicles[0].currentLocation.lat, vehicles[0].currentLocation.lng]
      : defaultCenter);

  // Define route paths
  const recommendedWaypoints = activeDelivery?.recommendedRoute?.waypoints || [
    [11.6643, 78.1460],
    [11.6620, 78.1490],
    [11.6635, 78.1545],
    [11.6690, 78.1590],
    [11.6740, 78.1610],
    [11.6785, 78.1620]
  ];

  const alternativeWaypoints = activeDelivery?.alternativeRoutes?.[0]?.waypoints || [
    [11.6643, 78.1460],
    [11.6680, 78.1495],
    [11.6715, 78.1530],
    [11.6750, 78.1575],
    [11.6785, 78.1620]
  ];

  return (
    <div className="w-full rounded-2xl overflow-hidden border border-dark-700/80 shadow-card-glass relative" style={{ height }}>
      {/* Map Header Overlay */}
      <div className="absolute top-3 left-3 z-[1000] bg-dark-900/90 backdrop-blur-md p-2.5 rounded-xl border border-dark-700/80 text-xs flex flex-wrap items-center gap-3 shadow-lg">
        <div className="flex items-center gap-1.5 font-mono font-semibold text-slate-200">
          <Thermometer className="w-3.5 h-3.5 text-cyan-400" />
          <span>Street-Level Thermal Layer</span>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-mono border-l border-dark-700 pl-3">
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block"></span> Low Risk (33-35°C)
          </span>
          <span className="flex items-center gap-1 text-orange-400">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500/80 inline-block"></span> High (36-38°C)
          </span>
          <span className="flex items-center gap-1 text-rose-400">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block animate-pulse"></span> Critical (&gt;39°C)
          </span>
        </div>
      </div>

      <MapContainer
        center={mapCenter}
        zoom={14}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%', background: '#0b1329' }}
      >
        <ChangeView center={mapCenter} zoom={14} />

        {/* Dark Matter Base Tile Layer (Free CartoDB / OSM) */}
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CartoDB</a> &copy; OpenStreetMap'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          maxZoom={19}
        />

        <TileLayer
          attribution='Weather data &copy; <a href="https://openweathermap.org/">OpenWeather</a>'
          url="/api/weather/tiles/{z}/{x}/{y}"
          opacity={0.55}
          maxZoom={19}
        />

        {/* 1. Thermal Microclimate Risk Zones (Circles / Polygons) */}
        {thermalZones.map((zone) => {
          let fillColor = '#10b981';
          let strokeColor = '#059669';
          if (zone.riskCategory === 'Critical' || zone.thermalRisk > 0.8) {
            fillColor = '#ef4444';
            strokeColor = '#b91c1c';
          } else if (zone.riskCategory === 'High' || zone.thermalRisk > 0.6) {
            fillColor = '#f97316';
            strokeColor = '#ea580c';
          } else if (zone.riskCategory === 'Moderate') {
            fillColor = '#f59e0b';
            strokeColor = '#d97706';
          }

          return (
            <React.Fragment key={zone.zoneId}>
              <Circle
                center={[zone.center.lat, zone.center.lng]}
                radius={zone.radiusMeters || 450}
                pathOptions={{
                  fillColor,
                  fillOpacity: 0.22,
                  color: strokeColor,
                  weight: 2,
                  dashArray: zone.riskCategory === 'Critical' ? '4, 4' : null
                }}
              >
                <Popup className="dark-popup">
                  <div className="p-1 space-y-1 font-sans text-xs">
                    <p className="font-bold text-white flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-rose-400" /> {zone.name}
                    </p>
                    <p className="text-slate-300 font-mono">Microclimate Temp: <strong className="text-rose-300">{zone.currentTemperature}°C</strong></p>
                    <p className="text-slate-400 font-mono">Surface: {zone.surfaceType} &bull; Tree Cover: {zone.treeCoverPct}%</p>
                    <p className="text-slate-400 font-mono">Risk Index: <span className="font-bold text-amber-400">{zone.thermalRisk} ({zone.riskCategory})</span></p>
                  </div>
                </Popup>
              </Circle>
            </React.Fragment>
          );
        })}

        {/* 2. Candidate Route Overlays */}
        {showCandidateRoutes && (
          <>
            {/* Recommended Thermal-Safe Route (Green Canopy) */}
            <Polyline
              positions={recommendedWaypoints}
              pathOptions={{
                color: '#10b981',
                weight: 5,
                opacity: 0.9,
                dashArray: null
              }}
            >
              <Tooltip sticky>
                <div className="font-mono text-xs">
                  <strong className="text-emerald-400">Recommended Route (Thermal Safe)</strong>
                  <br />Avg Temp: 34.5°C &bull; Exposure: -46.8%
                </div>
              </Tooltip>
            </Polyline>

            {/* Alternative Shortest Route (High Heat Asphalt) */}
            <Polyline
              positions={alternativeWaypoints}
              pathOptions={{
                color: '#f43f5e',
                weight: 3.5,
                opacity: 0.75,
                dashArray: '6, 8'
              }}
            >
              <Tooltip sticky>
                <div className="font-mono text-xs">
                  <strong className="text-rose-400">Shortest Route (High Heat Hazard)</strong>
                  <br />Avg Temp: 39.1°C &bull; Market Rd Heat Island
                </div>
              </Tooltip>
            </Polyline>
          </>
        )}

        {/* 3. Landmark Origin and Destination Pins */}
        <Marker
          position={[11.6643, 78.1460]}
          icon={createLandmarkIcon('origin', 'Cold Hub Depot')}
        >
          <Popup>
            <div className="text-xs font-mono">
              <strong>Metro Cold Hub Depot</strong>
              <p>Pre-cooling loading facility</p>
            </div>
          </Popup>
        </Marker>

        <Marker
          position={[11.6785, 78.1620]}
          icon={createLandmarkIcon('dest', 'Food Center')}
        >
          <Popup>
            <div className="text-xs font-mono">
              <strong>Community Food Center</strong>
              <p>Delivery Destination</p>
            </div>
          </Popup>
        </Marker>

        {/* 4. Fleet Vehicles & Active Delivery Markers */}
        {vehicles.map((v) => {
          const isCurrentActive = activeDelivery && activeDelivery.vehicleId === v.vehicleId;
          const pos = isCurrentActive && activeDelivery.currentLocation
            ? [activeDelivery.currentLocation.lat, activeDelivery.currentLocation.lng]
            : [v.currentLocation.lat, v.currentLocation.lng];

          const temp = isCurrentActive ? activeDelivery.currentTemperature : v.currentTemperature;
          const isSafe = temp <= 6.0;
          const isFailed = v.sensorStatus === 'offline' || (isCurrentActive && activeDelivery.isEstimatedFallback);

          return (
            <Marker
              key={v.vehicleId}
              position={pos}
              icon={createVehicleIcon(temp, isSafe, isFailed)}
            >
              <Popup>
                <div className="p-1 space-y-1 font-mono text-xs">
                  <div className="flex items-center justify-between gap-2 border-b border-dark-700 pb-1">
                    <strong className="text-white">{v.name}</strong>
                    <span className={`text-[10px] px-1.5 rounded ${isFailed ? 'bg-amber-900 text-amber-200' : 'bg-emerald-900 text-emerald-200'}`}>
                      {isFailed ? 'ML Fallback' : 'Sensor OK'}
                    </span>
                  </div>
                  <p>Cargo Temp: <strong className={isSafe ? 'text-emerald-400' : 'text-rose-400'}>{temp}°C</strong></p>
                  <p>Speed: {v.speedKmh || 24} km/h &bull; Battery: {v.batteryPct}%</p>
                  {isCurrentActive && (
                    <p className="text-cyan-300">Active Delivery: {activeDelivery.deliveryId} ({activeDelivery.cargo?.name})</p>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

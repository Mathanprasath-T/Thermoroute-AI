import React, { useState, useEffect } from 'react';
import { deliveryAPI, vehicleAPI, thermalAPI, weatherAPI } from '../services/api';
import { useSocket } from '../context/SocketContext';
import ThermalMap from '../components/ThermalMap';
import { MapPin, Layers, Thermometer, ShieldCheck, Flame, Compass } from 'lucide-react';

export default function MapPage() {
  const { latestReading, deliveryUpdates } = useSocket();
  const [vehicles, setVehicles] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [thermalZones, setThermalZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    Promise.all([
      vehicleAPI.getAll(),
      deliveryAPI.getAll(),
      thermalAPI.getZones()
    ]).then(([veh, del, zn]) => {
      setVehicles(veh.data);
      setDeliveries(del.data);
      setThermalZones(zn.data);
      setLoading(false);
    }).catch(console.error);

    weatherAPI.getCurrent(11.6685, 78.1540)
      .then(({ data }) => setWeather(data))
      .catch(() => setWeather(null));
  }, []);

  const activeDelivery = deliveries.find(d => d.status === 'in_transit') || deliveries[0];
  const liveActiveDelivery = activeDelivery && deliveryUpdates[activeDelivery.deliveryId]
    ? { ...activeDelivery, ...deliveryUpdates[activeDelivery.deliveryId] }
    : activeDelivery;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Full Interactive Thermal Risk Map</h2>
          <p className="text-xs text-slate-400 font-mono">
            Real-time urban heat islands, street-level air temperatures, moving vehicles, and candidate delivery corridors.
          </p>
          {weather && (
            <p className="mt-1 text-xs font-mono text-cyan-300">
              Live ambient: {weather.temperatureC.toFixed(1)}°C · Feels like {weather.feelsLikeC.toFixed(1)}°C · {weather.condition}
            </p>
          )}
        </div>
      </div>

      <div className="glass-panel p-2 rounded-3xl border border-dark-700/80">
        <ThermalMap
          vehicles={vehicles}
          activeDelivery={liveActiveDelivery}
          thermalZones={thermalZones}
          showCandidateRoutes={true}
          height="calc(100vh - 190px)"
        />
      </div>
    </div>
  );
}

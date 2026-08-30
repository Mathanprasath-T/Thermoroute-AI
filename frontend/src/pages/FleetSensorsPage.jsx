import React, { useState, useEffect } from 'react';
import { vehicleAPI, sensorAPI } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { useSimulation } from '../context/SimulationContext';
import {
  Cpu,
  Radio,
  Battery,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Activity,
  Zap,
  Flame,
  Truck
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export default function FleetSensorsPage() {
  const { latestReading } = useSocket();
  const { sensorOffline, toggleSensorFailure } = useSimulation();

  const [vehicles, setVehicles] = useState([]);
  const [readings, setReadings] = useState([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState('VH-001');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [vehRes, rdgRes] = await Promise.all([
        vehicleAPI.getAll(),
        sensorAPI.getReadings({ vehicleId: selectedVehicleId, limit: 30 })
      ]);
      setVehicles(vehRes.data);
      setReadings(rdgRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedVehicleId]);

  const chartData = readings.slice().reverse().map(r => ({
    time: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    temp: r.temperature,
    ambient: r.ambientRoadTemp || 34.0,
    speed: r.speedKmh || 25,
    humidity: r.humidity || 55
  }));

  const activeVehicle = vehicles.find(v => v.vehicleId === selectedVehicleId) || vehicles[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Fleet IoT Sensor &amp; Telemetry Hub</h2>
          <p className="text-xs text-slate-400 font-mono">
            Real-time multi-sensor telemetry, hardware heartbeat, and predictive ML offline fallback watchdog
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleSensorFailure('VH-001')}
            className={`px-4 py-2 rounded-xl text-xs font-bold font-mono border transition-all ${
              sensorOffline
                ? 'bg-amber-950/80 border-amber-500 text-amber-300 shadow-glow-amber'
                : 'bg-dark-850 hover:bg-dark-800 border-dark-700 text-slate-300'
            }`}
          >
            {sensorOffline ? '⚠️ Sensor Offline: ML Fallback Active' : 'Simulate Sensor Failure'}
          </button>
        </div>
      </div>

      {sensorOffline && (
        <div className="p-4 rounded-2xl bg-amber-950/80 border border-amber-500/60 text-amber-200 text-xs font-mono flex items-start gap-3 animate-in fade-in">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-white block">SENSOR HARDWARE OFFLINE DETECTED (VH-001)</strong>
            <span>
              Telemetry hardware disconnected. System automatically switched from IoT probe readings to the ML Microclimate Predictive Model. Decisions proceed uninterrupted without silent data drift.
            </span>
          </div>
        </div>
      )}

      {/* Fleet Vehicles Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {vehicles.map((v) => {
          const isSelected = selectedVehicleId === v.vehicleId;
          const isFailed = v.vehicleId === 'VH-001' && sensorOffline;

          return (
            <div
              key={v.vehicleId}
              onClick={() => setSelectedVehicleId(v.vehicleId)}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                isSelected
                  ? 'bg-dark-850 border-cyan-500 shadow-glow-cyan'
                  : 'bg-dark-900/60 border-dark-700/80 hover:border-dark-600'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white">{v.vehicleId}</span>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                  isFailed ? 'bg-amber-950 text-amber-300 border border-amber-500/40' :
                  (v.status === 'in_transit' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40' : 'bg-emerald-950 text-emerald-300 border border-emerald-500/40')
                }`}>
                  {isFailed ? 'Offline ML' : v.status.replace('_', ' ')}
                </span>
              </div>
              <h4 className="text-xs font-semibold text-slate-200 truncate">{v.name}</h4>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">{v.type}</p>

              <div className="flex items-center justify-between text-xs font-mono text-slate-300 mt-3 pt-2 border-t border-dark-700/60">
                <span className="flex items-center gap-1">
                  <Battery className="w-3.5 h-3.5 text-emerald-400" /> {v.batteryPct}%
                </span>
                <span className="font-bold text-cyan-300">{v.currentTemperature?.toFixed(1)}°C</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Vehicle Telemetry Details & Graphs */}
      {activeVehicle && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 glass-panel p-5 rounded-3xl border border-dark-700/80 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  <span>Real-Time Sensor Telemetry Stream &bull; {activeVehicle.name}</span>
                </h3>
                <p className="text-xs text-slate-400 font-mono">Sensor ID: {activeVehicle.sensorId}</p>
              </div>
              <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Telemetry Active
              </span>
            </div>

            <div className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e336a" opacity={0.4} />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} />
                  <YAxis stroke="#64748b" fontSize={10} domain={[0, 45]} />
                  <Tooltip contentStyle={{ backgroundColor: '#0b1329', borderColor: '#1e336a', borderRadius: '0.75rem', fontSize: '11px', fontFamily: 'monospace' }} />
                  <Area type="monotone" dataKey="temp" name="Cargo Temperature (°C)" stroke="#06b6d4" strokeWidth={2.5} fillOpacity={1} fill="url(#tempGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-4 glass-panel p-5 rounded-3xl border border-dark-700/80 space-y-3">
            <h4 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
              Telemetry Diagnostics
            </h4>

            <div className="space-y-2 text-xs font-mono">
              <div className="p-3 rounded-xl bg-dark-900/80 border border-dark-700 flex justify-between">
                <span className="text-slate-400">Sensor Status:</span>
                <span className={`font-bold ${sensorOffline ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {sensorOffline ? 'Offline (Predictive Fallback)' : 'Hardware Healthy'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-dark-900/80 border border-dark-700 flex justify-between">
                <span className="text-slate-400">Current Speed:</span>
                <span className="text-white font-bold">{activeVehicle.speedKmh || 24} km/h</span>
              </div>
              <div className="p-3 rounded-xl bg-dark-900/80 border border-dark-700 flex justify-between">
                <span className="text-slate-400">Refrigeration Battery:</span>
                <span className="text-emerald-400 font-bold">{activeVehicle.batteryPct}%</span>
              </div>
              <div className="p-3 rounded-xl bg-dark-900/80 border border-dark-700 flex justify-between">
                <span className="text-slate-400">Current Location:</span>
                <span className="text-slate-200">{activeVehicle.currentLocation.lat.toFixed(4)}, {activeVehicle.currentLocation.lng.toFixed(4)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

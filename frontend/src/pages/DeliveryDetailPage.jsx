import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { deliveryAPI, thermalAPI } from '../services/api';
import { useSocket } from '../context/SocketContext';
import ThermalMap from '../components/ThermalMap';
import ThermalBudgetGauge from '../components/ThermalBudgetGauge';
import QualityScoreCard from '../components/QualityScoreCard';
import CoolingActionModal from '../components/CoolingActionModal';
import ScientificDisclaimer from '../components/ScientificDisclaimer';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import {
  ArrowLeft,
  Truck,
  ShieldCheck,
  CheckCircle2,
  Compass,
  Thermometer,
  Clock,
  Navigation,
  Flame,
  Activity,
  AlertTriangle
} from 'lucide-react';

export default function DeliveryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { deliveryUpdates } = useSocket();

  const [delivery, setDelivery] = useState(null);
  const [thermalZones, setThermalZones] = useState([]);
  const [coolingModalOpen, setCoolingModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchDelivery = async () => {
    try {
      const [delRes, zoneRes] = await Promise.all([
        deliveryAPI.getById(id),
        thermalAPI.getZones()
      ]);
      setDelivery(delRes.data);
      setThermalZones(zoneRes.data);
    } catch (err) {
      console.error('Failed to load delivery details', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDelivery();
  }, [id]);

  if (loading || !delivery) {
    return (
      <div className="p-12 text-center text-slate-400 font-mono text-xs">
        Loading delivery telemetry...
      </div>
    );
  }

  // Merge live socket updates if this delivery is active
  const liveDelivery = deliveryUpdates[delivery.deliveryId]
    ? { ...delivery, ...deliveryUpdates[delivery.deliveryId] }
    : delivery;

  const chartData = liveDelivery.temperatureHistory?.map((h, i) => ({
    time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    cargoTemp: h.temp,
    roadTemp: h.roadTemp,
    budget: h.budget,
    quality: h.quality
  })) || [];

  const handleStart = async () => {
    await deliveryAPI.start(delivery.deliveryId);
    fetchDelivery();
  };

  const handleComplete = async () => {
    await deliveryAPI.complete(delivery.deliveryId);
    fetchDelivery();
  };

  const handleDivert = async () => {
    await deliveryAPI.divert(delivery.deliveryId);
    fetchDelivery();
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/deliveries"
            className="p-2 rounded-xl bg-dark-850 hover:bg-dark-800 border border-dark-700 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white tracking-tight">
                {liveDelivery.cargo?.name || 'Perishable Cargo'}
              </h2>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full uppercase ${
                liveDelivery.status === 'in_transit' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40 animate-pulse' :
                (liveDelivery.status === 'pending' ? 'bg-amber-950 text-amber-300 border border-amber-500/40' : 'bg-emerald-950 text-emerald-300 border border-emerald-500/40')
              }`}>
                {liveDelivery.status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              ID: {liveDelivery.deliveryId} &bull; Vehicle: {liveDelivery.vehicleName} &bull; Driver: {liveDelivery.driverName}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {liveDelivery.status === 'pending' && (
            <button
              onClick={handleStart}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:opacity-95 text-white text-xs font-bold font-mono shadow-glow-emerald"
            >
              Start Delivery
            </button>
          )}

          {liveDelivery.status === 'in_transit' && (
            <>
              <button
                onClick={() => setCoolingModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:opacity-95 text-white text-xs font-bold font-mono shadow-glow-cyan flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Apply Cooling</span>
              </button>

              <button
                onClick={handleDivert}
                className="px-3.5 py-2 rounded-xl bg-dark-850 hover:bg-dark-800 border border-cyan-500/40 text-cyan-300 text-xs font-bold font-mono flex items-center gap-1.5"
              >
                <Compass className="w-4 h-4" />
                <span>Divert Route</span>
              </button>

              <button
                onClick={handleComplete}
                className="px-3.5 py-2 rounded-xl bg-dark-800 hover:bg-dark-700 border border-dark-600 text-slate-200 text-xs font-bold font-mono flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Complete</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Grid: Telemetry Cards & Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: Interactive Map & Live Path */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-panel p-4 rounded-3xl border border-dark-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Navigation className="w-4 h-4 text-cyan-400" />
                <span>Live Route Telemetry &amp; Microclimate Heat Zones</span>
              </h3>
              <span className="text-[10px] font-mono text-cyan-300">
                Speed: {liveDelivery.currentSpeedKmh || 24} km/h
              </span>
            </div>

            <ThermalMap
              vehicles={[{
                vehicleId: liveDelivery.vehicleId,
                name: liveDelivery.vehicleName,
                currentLocation: liveDelivery.currentLocation,
                currentTemperature: liveDelivery.currentTemperature,
                batteryPct: 88,
                speedKmh: liveDelivery.currentSpeedKmh
              }]}
              activeDelivery={liveDelivery}
              thermalZones={thermalZones}
              showCandidateRoutes={true}
              height="400px"
            />
          </div>

          {/* Time-Series Charts (Recharts) */}
          <div className="glass-panel p-5 rounded-3xl border border-dark-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-mono font-bold uppercase text-slate-300 tracking-wider flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-teal-400" />
                <span>Temperature vs Thermal Budget Degradation Trend</span>
              </h4>
              <span className="text-[10px] font-mono text-slate-400">Live IoT Curve</span>
            </div>

            <div className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e336a" opacity={0.4} />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} fontStyle="italic" />
                  <YAxis yAxisId="left" stroke="#06b6d4" fontSize={10} domain={[0, 45]} label={{ value: '°C', angle: -90, position: 'insideLeft', fill: '#06b6d4' }} />
                  <YAxis yAxisId="right" orientation="right" stroke="#10b981" fontSize={10} domain={[0, 100]} label={{ value: '% Budget', angle: 90, position: 'insideRight', fill: '#10b981' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0b1329', borderColor: '#1e336a', borderRadius: '0.75rem', fontSize: '11px', fontFamily: 'monospace' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                  <Line yAxisId="left" type="monotone" dataKey="cargoTemp" name="Cargo Temp (°C)" stroke="#22d3ee" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line yAxisId="left" type="monotone" dataKey="roadTemp" name="Ambient Road (°C)" stroke="#f97316" strokeWidth={1.5} strokeDasharray="4 4" />
                  <Line yAxisId="right" type="monotone" dataKey="budget" name="Thermal Budget (%)" stroke="#10b981" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Metrics & Cooling Action History */}
        <div className="lg:col-span-5 space-y-4">
          <ThermalBudgetGauge
            budget={liveDelivery.thermalBudgetRemaining}
            label="Thermal Exposure Budget Remaining"
          />

          <QualityScoreCard
            quality={liveDelivery.currentQualityScore}
            spoilageRisk={liveDelivery.spoilageRiskCategory}
            shelfLife={liveDelivery.formattedShelfLife}
            cargoName={liveDelivery.cargo?.name}
            foodProfile={liveDelivery.cargo}
          />

          {/* Environmental & Road Telemetry Summary */}
          <div className="glass-panel p-4 rounded-2xl border border-dark-700/80 space-y-2.5 text-xs font-mono">
            <h5 className="text-xs font-bold text-white uppercase tracking-wider border-b border-dark-700/60 pb-1.5">
              Live Microclimate Telemetry
            </h5>

            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Street Microclimate:</span>
              <span className="text-cyan-300 font-semibold">{liveDelivery.currentThermalZoneName || 'Standard Corridor'}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Road Surface Temp:</span>
              <span className="text-amber-300 font-bold">{liveDelivery.currentAmbientRoadTemp?.toFixed(1) || '34.5'}°C</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Relative Humidity:</span>
              <span>{liveDelivery.currentHumidity || 58}%</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Selected Path:</span>
              <span className="text-emerald-400 font-bold">{liveDelivery.activeRoute?.name || 'Green Canopy Boulevard'}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Total Distance:</span>
              <span>{liveDelivery.activeRoute?.distanceKm || 5.7} km (ETA: {liveDelivery.activeRoute?.durationMin || 20} mins)</span>
            </div>
          </div>

          {/* Cooling Interventions Applied Log */}
          <div className="glass-panel p-4 rounded-2xl border border-dark-700/80 space-y-2.5">
            <h5 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
              Cooling Interventions Log ({liveDelivery.coolingActions?.length || 0})
            </h5>

            {liveDelivery.coolingActions && liveDelivery.coolingActions.length > 0 ? (
              <div className="space-y-2">
                {liveDelivery.coolingActions.map((action, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-dark-900/80 border border-teal-500/30 text-xs font-mono flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-slate-200">{action.action}</p>
                      <p className="text-[10px] text-slate-400">
                        Applied by {action.appliedBy} &bull; {new Date(action.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs font-mono text-slate-500 italic">No interventions applied yet.</p>
            )}
          </div>
        </div>
      </div>

      <ScientificDisclaimer />

      <CoolingActionModal
        isOpen={coolingModalOpen}
        onClose={() => setCoolingModalOpen(false)}
        deliveryId={liveDelivery.deliveryId}
        onActionComplete={() => fetchDelivery()}
      />
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import { useSimulation } from '../context/SimulationContext';
import { deliveryAPI } from '../services/api';
import ThermalBudgetGauge from '../components/ThermalBudgetGauge';
import {
  Smartphone,
  ShieldAlert,
  Flame,
  CheckCircle2,
  Navigation,
  Compass,
  Thermometer,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Sparkles
} from 'lucide-react';

export default function DriverViewPage() {
  const { latestReading, deliveryUpdates } = useSocket();
  const { heatSpikeActive, sensorOffline } = useSimulation();

  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionNotice, setActionNotice] = useState(null);

  const fetchActiveDelivery = async () => {
    try {
      const res = await deliveryAPI.getAll({ status: 'in_transit' });
      if (res.data && res.data.length > 0) {
        setDelivery(res.data[0]);
      } else {
        const all = await deliveryAPI.getAll();
        if (all.data.length > 0) setDelivery(all.data[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveDelivery();
  }, []);

  const liveDelivery = delivery && deliveryUpdates[delivery.deliveryId]
    ? { ...delivery, ...deliveryUpdates[delivery.deliveryId] }
    : delivery;

  const handleApplyCooling = async () => {
    if (!liveDelivery) return;
    try {
      await deliveryAPI.applyCooling(liveDelivery.deliveryId, {
        action: 'Deploy Reflective Thermal Blanket',
        appliedBy: 'Driver'
      });
      setActionNotice('Reflective blanket deployed! -65% solar heat load active.');
      fetchActiveDelivery();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAcceptDivert = async () => {
    if (!liveDelivery) return;
    try {
      await deliveryAPI.divert(liveDelivery.deliveryId);
      setActionNotice('Route diverted to Green Canopy Boulevard.');
      fetchActiveDelivery();
    } catch (err) {
      console.error(err);
    }
  };

  const handleComplete = async () => {
    if (!liveDelivery) return;
    try {
      await deliveryAPI.complete(liveDelivery.deliveryId);
      setActionNotice('Delivery marked as completed! Freshness preserved.');
      fetchActiveDelivery();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-400 font-mono text-xs">Loading driver interface...</div>;
  }

  if (!liveDelivery) {
    return (
      <div className="p-8 text-center space-y-3 glass-panel rounded-3xl max-w-md mx-auto">
        <Smartphone className="w-10 h-10 text-cyan-400 mx-auto" />
        <h3 className="text-base font-bold text-white">No Assigned Deliveries</h3>
        <p className="text-xs text-slate-400">All deliveries are currently completed or pending dispatch.</p>
      </div>
    );
  }

  const isHeatWarning = (liveDelivery.currentAmbientRoadTemp > 37.0) || heatSpikeActive || (liveDelivery.thermalBudgetRemaining < 50);

  return (
    <div className="max-w-md mx-auto space-y-4 pb-12">
      {/* Driver Mobile Header */}
      <div className="glass-panel p-4 rounded-3xl border border-cyan-500/40 shadow-xl flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-cyan-600/30 border border-cyan-400/40 flex items-center justify-center text-cyan-300 font-bold text-sm">
            🚚
          </div>
          <div>
            <h3 className="text-sm font-bold text-white leading-tight">
              {liveDelivery.driverName || 'Marcus Rivera'}
            </h3>
            <p className="text-[10px] text-cyan-400 font-mono">
              Vehicle: {liveDelivery.vehicleName} &bull; {liveDelivery.deliveryId}
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/30">
          DRIVER VIEW
        </span>
      </div>

      {actionNotice && (
        <div className="p-3 rounded-2xl bg-teal-950/90 border border-teal-500/50 text-teal-300 text-xs font-mono flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Main Destination Card */}
      <div className="glass-panel p-5 rounded-3xl border border-dark-700/80 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span>NEXT DESTINATION</span>
          <span className="text-cyan-400 font-bold flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> ETA: 18 min
          </span>
        </div>

        <h2 className="text-xl font-black text-white tracking-tight">
          {liveDelivery.destination?.name || 'Community Food Center'}
        </h2>

        <div className="p-3 rounded-2xl bg-dark-950/70 border border-dark-700/60 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-400 block">CARGO LOAD</span>
            <span className="text-sm font-bold text-slate-100">{liveDelivery.cargo?.name} ({liveDelivery.cargo?.quantityKg} kg)</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-mono text-slate-400 block">OPTIMAL WINDOW</span>
            <span className="text-xs font-bold text-emerald-400 font-mono">
              {liveDelivery.cargo?.optimalTemperatureMin || 0}°C - {liveDelivery.cargo?.optimalTemperatureMax || 4}°C
            </span>
          </div>
        </div>
      </div>

      {/* Live Core Temperature & Street Thermal Risk */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass-panel p-4 rounded-3xl border border-dark-700/80 text-center">
          <span className="text-[10px] font-mono text-slate-400 block mb-1">CARGO TEMPERATURE</span>
          <div className="text-3xl font-black font-mono text-teal-300">
            {liveDelivery.currentTemperature?.toFixed(1) || '4.2'}°C
          </div>
          <span className={`text-[10px] font-mono font-bold mt-1 inline-block ${
            liveDelivery.currentTemperature <= 6.0 ? 'text-emerald-400' : 'text-rose-400'
          }`}>
            {liveDelivery.currentTemperature <= 6.0 ? '✓ Inside Target' : '⚠️ Temperature Rising'}
          </span>
        </div>

        <div className="glass-panel p-4 rounded-3xl border border-dark-700/80 text-center">
          <span className="text-[10px] font-mono text-slate-400 block mb-1">STREET THERMAL RISK</span>
          <div className="text-3xl font-black font-mono text-amber-300">
            {liveDelivery.currentAmbientRoadTemp?.toFixed(1) || '34.5'}°C
          </div>
          <span className="text-[10px] font-mono text-amber-400 font-bold mt-1 inline-block">
            {liveDelivery.currentThermalZoneName || 'Road Microclimate'}
          </span>
        </div>
      </div>

      {/* Thermal Budget Gauge */}
      <ThermalBudgetGauge
        budget={liveDelivery.thermalBudgetRemaining}
        label="Dynamic Thermal Budget Remaining"
      />

      {/* High-Heat Warning & Action Required Box */}
      {isHeatWarning && (
        <div className="p-4 rounded-3xl bg-rose-950/80 border border-rose-500/60 shadow-glow-rose space-y-2 animate-pulse">
          <div className="flex items-center gap-2 text-rose-300 font-bold text-xs uppercase font-mono">
            <Flame className="w-4 h-4 text-rose-400" />
            <span>⚠️ ACTION REQUIRED — High Heat Exposure</span>
          </div>
          <p className="text-xs text-slate-200">
            Vehicle approaching intense asphalt heat zone ({liveDelivery.currentAmbientRoadTemp}°C). Rapid thermal budget depletion detected.
          </p>
        </div>
      )}

      {/* Large Touchable Action Buttons for Drivers */}
      <div className="space-y-2.5 pt-2">
        <button
          onClick={handleApplyCooling}
          className="w-full py-4 px-4 rounded-2xl bg-gradient-to-r from-teal-600 via-cyan-600 to-teal-500 hover:opacity-95 text-white font-extrabold text-sm font-mono shadow-glow-cyan flex items-center justify-center gap-2 transition-all active:scale-95"
        >
          <ShieldCheck className="w-5 h-5" />
          <span>DEPLOY REFLECTIVE THERMAL COVER</span>
        </button>

        <button
          onClick={handleAcceptDivert}
          className="w-full py-3.5 px-4 rounded-2xl bg-dark-850 hover:bg-dark-800 border border-cyan-500/50 text-cyan-300 font-bold text-xs font-mono flex items-center justify-center gap-2 transition-all active:scale-95"
        >
          <Compass className="w-4 h-4 text-cyan-400" />
          <span>ACCEPT SAFER CANOPY ROUTE</span>
        </button>

        <button
          onClick={handleComplete}
          className="w-full py-3 px-4 rounded-2xl bg-dark-900 hover:bg-dark-850 border border-dark-700 text-slate-300 font-semibold text-xs font-mono flex items-center justify-center gap-2 transition-all"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>MARK DELIVERY AS COMPLETED</span>
        </button>
      </div>
    </div>
  );
}

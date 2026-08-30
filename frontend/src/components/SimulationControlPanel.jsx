import React, { useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { useSocket } from '../context/SocketContext';
import { deliveryAPI } from '../services/api';
import {
  Sliders,
  Flame,
  AlertTriangle,
  RefreshCw,
  Sun,
  Droplets,
  ShieldCheck,
  Compass,
  X,
  Sparkles,
  Zap
} from 'lucide-react';

export default function SimulationControlPanel({ isOpen, onClose, activeDeliveryId = 'DEL-1001' }) {
  const {
    ambientTemp,
    humidity,
    heatSpikeActive,
    sensorOffline,
    isResetting,
    updateTemperature,
    updateHumidity,
    toggleHeatSpike,
    toggleSensorFailure,
    resetScenario
  } = useSimulation();

  const [coolingLoading, setCoolingLoading] = useState(false);
  const [divertLoading, setDivertLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState(null);

  const handleApplyCooling = async () => {
    if (!activeDeliveryId) return;
    setCoolingLoading(true);
    try {
      await deliveryAPI.applyCooling(activeDeliveryId, {
        action: 'Deploy Reflective Thermal Blanket',
        appliedBy: 'Driver'
      });
      setActionMsg('Reflective thermal blanket deployed (-65% solar heat load).');
      setTimeout(() => setActionMsg(null), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setCoolingLoading(false);
    }
  };

  const handleDivertRoute = async () => {
    if (!activeDeliveryId) return;
    setDivertLoading(true);
    try {
      await deliveryAPI.divert(activeDeliveryId);
      setActionMsg('Route diverted to thermally optimized green corridor.');
      setTimeout(() => setActionMsg(null), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setDivertLoading(false);
    }
  };

  const [presetScenario, setPresetScenario] = useState('lettuce_heatwave');

  const handleSelectPreset = async (preset) => {
    setPresetScenario(preset);
    if (preset === 'lettuce_heatwave') {
      await updateTemperature(39.0);
      await updateHumidity(50.0);
      setActionMsg('Preset loaded: 40kg Lettuce in severe asphalt heatwave (39.0°C).');
    } else if (preset === 'strawberry_canyon') {
      await updateTemperature(37.5);
      await updateHumidity(70.0);
      setActionMsg('Preset loaded: Delicate Strawberries in high-humidity urban canyon.');
    } else if (preset === 'potato_hardy') {
      await updateTemperature(33.0);
      await updateHumidity(60.0);
      setActionMsg('Preset loaded: Low-sensitivity root vegetable transit.');
    } else if (preset === 'probe_disconnect') {
      await toggleSensorFailure('VH-001');
      setActionMsg('Preset loaded: Simulated hardware IoT failure with ML fallback.');
    }
    setTimeout(() => setActionMsg(null), 4000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 w-96 max-w-[calc(100vw-2rem)] bg-dark-900/95 backdrop-blur-xl border border-cyan-500/40 rounded-3xl p-5 shadow-2xl shadow-cyan-950/60 animate-in slide-in-from-bottom-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-dark-700">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-cyan-950/80 border border-cyan-500/30 text-cyan-400">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
              <span>Demo & Simulation Studio</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/30">Live</span>
            </h4>
            <p className="text-[10px] text-slate-400 font-mono">Real-time microclimate physics control</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-dark-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {actionMsg && (
        <div className="mt-3 p-2 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-mono animate-in fade-in">
          {actionMsg}
        </div>
      )}

      {/* Scenario Presets Selector */}
      <div className="my-3 space-y-1">
        <label className="block text-[11px] font-mono text-cyan-300 font-semibold uppercase">
          Quick Demonstration Scenario:
        </label>
        <select
          value={presetScenario}
          onChange={(e) => handleSelectPreset(e.target.value)}
          className="w-full bg-dark-950 border border-cyan-500/40 rounded-xl px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none"
        >
          <option value="lettuce_heatwave">Scenario 1: Lettuce Asphalt Heatwave (39°C)</option>
          <option value="strawberry_canyon">Scenario 2: Strawberries High-Humidity (37.5°C)</option>
          <option value="potato_hardy">Scenario 3: Hardy Potatoes Transit (33°C)</option>
          <option value="probe_disconnect">Scenario 4: IoT Hardware Disconnection</option>
        </select>
      </div>

      {/* Sliders */}
      <div className="space-y-4 my-3">

        {/* Ambient Temperature */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-slate-300 flex items-center gap-1">
              <Sun className="w-3.5 h-3.5 text-amber-400" /> Regional Ambient Temp:
            </span>
            <span className="text-amber-300 font-bold">{(Number(ambientTemp) || 35.0).toFixed(1)}°C</span>
          </div>
          <input
            type="range"
            min="26"
            max="45"
            step="0.5"
            value={ambientTemp || 35}
            onChange={(e) => updateTemperature(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-dark-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-500">
            <span>26°C (Mild)</span>
            <span>36°C (Hot)</span>
            <span>45°C (Heatwave)</span>
          </div>
        </div>

        {/* Humidity Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-slate-300 flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 text-cyan-400" /> Relative Humidity:
            </span>
            <span className="text-cyan-300 font-bold">{(Number(humidity) || 55.0).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min="20"
            max="95"
            step="1"
            value={humidity || 55}
            onChange={(e) => updateHumidity(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-dark-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
        </div>
      </div>

      {/* Real-time Scenario Trigger Buttons */}
      <div className="space-y-2 pt-2 border-t border-dark-700/80">
        <p className="text-[11px] font-mono uppercase text-slate-400 tracking-wider">
          Instant Demonstration Events
        </p>

        <div className="grid grid-cols-2 gap-2">
          {/* Heat Spike Trigger */}
          <button
            onClick={toggleHeatSpike}
            className={`p-2.5 rounded-xl border text-xs font-bold font-mono flex items-center justify-center gap-1.5 transition-all ${
              heatSpikeActive
                ? 'bg-rose-950/80 border-rose-500 text-rose-300 shadow-glow-rose'
                : 'bg-dark-850 hover:bg-dark-800 border-dark-700 text-slate-300'
            }`}
          >
            <Flame className="w-4 h-4 text-rose-400" />
            <span>{heatSpikeActive ? 'Heat Spike ON (+5.5°C)' : 'Simulate Heat Spike'}</span>
          </button>

          {/* Sensor Failure Toggle */}
          <button
            onClick={() => toggleSensorFailure('VH-001')}
            className={`p-2.5 rounded-xl border text-xs font-bold font-mono flex items-center justify-center gap-1.5 transition-all ${
              sensorOffline
                ? 'bg-amber-950/80 border-amber-500 text-amber-300 shadow-glow-amber'
                : 'bg-dark-850 hover:bg-dark-800 border-dark-700 text-slate-300'
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>{sensorOffline ? 'Sensor OFFLINE (ML)' : 'Simulate Sensor Fail'}</span>
          </button>

          {/* Deploy Reflective Blanket */}
          <button
            onClick={handleApplyCooling}
            disabled={coolingLoading}
            className="p-2.5 rounded-xl bg-dark-850 hover:bg-dark-800 border border-teal-500/40 text-teal-300 text-xs font-bold font-mono flex items-center justify-center gap-1.5 transition-all"
          >
            <ShieldCheck className="w-4 h-4 text-teal-400" />
            <span>Deploy Blanket</span>
          </button>

          {/* Divert Route */}
          <button
            onClick={handleDivertRoute}
            disabled={divertLoading}
            className="p-2.5 rounded-xl bg-dark-850 hover:bg-dark-800 border border-cyan-500/40 text-cyan-300 text-xs font-bold font-mono flex items-center justify-center gap-1.5 transition-all"
          >
            <Compass className="w-4 h-4 text-cyan-400" />
            <span>Divert Route</span>
          </button>
        </div>

        {/* Reset Demo Scenario */}
        <button
          onClick={resetScenario}
          disabled={isResetting}
          className="w-full mt-2 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600/30 to-teal-600/30 hover:bg-cyan-500/20 border border-cyan-500/50 text-cyan-300 text-xs font-bold font-mono flex items-center justify-center gap-2 transition-all shadow-glow-cyan"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
          <span>{isResetting ? 'Resetting Demo...' : 'Reset 2-Minute Demo Scenario'}</span>
        </button>
      </div>
    </div>
  );
}

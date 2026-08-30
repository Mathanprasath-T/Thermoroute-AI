import React, { useState, useEffect } from 'react';
import { thermalAPI } from '../services/api';
import {
  Flame,
  Trees,
  Sun,
  Wind,
  Building,
  Layers,
  Sparkles,
  Calculator,
  Search,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export default function ThermalZonesPage() {
  const [zones, setThermalZones] = useState([]);
  const [loading, setLoading] = useState(true);

  // Microclimate Predictor Form
  const [regTemp, setRegTemp] = useState(35.0);
  const [treeCover, setTreeCover] = useState(15);
  const [bldgDensity, setBldgDensity] = useState(85);
  const [surfaceType, setSurfaceType] = useState('asphalt');
  const [windSpeed, setWindSpeed] = useState(2.2);
  const [predictedResult, setPredictedResult] = useState(null);
  const [isPredicting, setIsPredicting] = useState(false);

  useEffect(() => {
    thermalAPI.getZones().then(res => {
      setThermalZones(res.data);
      setLoading(false);
    }).catch(console.error);
  }, []);

  const handlePredict = async (e) => {
    e.preventDefault();
    setIsPredicting(true);
    try {
      const res = await thermalAPI.predict({
        regional_temp: parseFloat(regTemp),
        tree_cover_pct: parseFloat(treeCover),
        building_density: parseFloat(bldgDensity),
        surface_type: surfaceType,
        wind_speed: parseFloat(windSpeed),
        solar_radiation: 0.90
      });
      setPredictedResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsPredicting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          Hyperlocal Microclimate &amp; Urban Thermal Risk Zones
        </h2>
        <p className="text-xs text-slate-400 font-mono">
          Street-level thermal variations modeled from surface albedo, tree canopy shading, building density, and wind ventilation.
        </p>
      </div>

      {/* Interactive Microclimate AI Estimator */}
      <div className="glass-panel p-6 rounded-3xl border border-cyan-500/40 shadow-xl space-y-4">
        <div className="flex items-center gap-2.5 border-b border-dark-700/60 pb-3">
          <div className="p-2 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Microclimate AI Estimation Studio</h3>
            <p className="text-xs text-slate-400 font-mono">
              Simulate street-level temperature using the trained Random Forest / Microclimate Model
            </p>
          </div>
        </div>

        <form onSubmit={handlePredict} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Regional Temp (°C)</label>
            <input
              type="number"
              step="0.5"
              value={regTemp}
              onChange={(e) => setRegTemp(e.target.value)}
              className="w-full bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-xs font-mono text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Tree Canopy (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={treeCover}
              onChange={(e) => setTreeCover(e.target.value)}
              className="w-full bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-xs font-mono text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Building Density (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={bldgDensity}
              onChange={(e) => setBldgDensity(e.target.value)}
              className="w-full bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-xs font-mono text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Surface Material</label>
            <select
              value={surfaceType}
              onChange={(e) => setSurfaceType(e.target.value)}
              className="w-full bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-xs font-mono text-white"
            >
              <option value="asphalt">Dark Asphalt (Low Albedo)</option>
              <option value="concrete">Concrete Pavement</option>
              <option value="pavers">Permeable Pavers</option>
              <option value="green">Vegetated / Shaded</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isPredicting}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-500 hover:opacity-95 text-white text-xs font-bold font-mono shadow-glow-cyan transition-all"
            >
              {isPredicting ? 'Predicting...' : 'Predict Street Temp'}
            </button>
          </div>
        </form>

        {predictedResult && (
          <div className="p-4 rounded-2xl bg-dark-950/80 border border-cyan-500/40 grid grid-cols-1 sm:grid-cols-3 gap-4 animate-in fade-in">
            <div>
              <span className="text-[10px] font-mono text-slate-400 block">Predicted Street Temperature</span>
              <span className="text-2xl font-black font-mono text-amber-300">
                {predictedResult.predictedTemperature}°C
              </span>
              <span className="text-[10px] font-mono text-slate-400 block">
                Regional: {regTemp}°C ({predictedResult.predictedTemperature > regTemp ? `+${(predictedResult.predictedTemperature - regTemp).toFixed(1)}°C urban heat` : `${(predictedResult.predictedTemperature - regTemp).toFixed(1)}°C shaded`})
              </span>
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-400 block">Thermal Risk Score</span>
              <span className="text-2xl font-black font-mono text-cyan-300">
                {predictedResult.thermalRisk}
              </span>
              <span className={`text-[10px] font-mono font-bold block ${
                predictedResult.riskCategory === 'Critical' ? 'text-rose-400' : 'text-emerald-400'
              }`}>
                Category: {predictedResult.riskCategory}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-400 block">Model Confidence</span>
              <span className="text-2xl font-black font-mono text-emerald-400">
                {(predictedResult.confidence * 100).toFixed(1)}%
              </span>
              <span className="text-[10px] font-mono text-slate-400 block">
                Random Forest Regressor
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Urban Thermal Zones Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {zones.map((zone) => {
          let badgeColor = 'bg-emerald-950 text-emerald-300 border-emerald-500/40';
          if (zone.riskCategory === 'Critical') {
            badgeColor = 'bg-rose-950 text-rose-300 border-rose-500/60 animate-pulse';
          } else if (zone.riskCategory === 'High') {
            badgeColor = 'bg-orange-950 text-orange-300 border-orange-500/50';
          } else if (zone.riskCategory === 'Moderate') {
            badgeColor = 'bg-amber-950 text-amber-300 border-amber-500/40';
          }

          return (
            <div key={zone.zoneId} className="glass-panel p-5 rounded-3xl border border-dark-700/80 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${badgeColor}`}>
                    {zone.riskCategory} Risk ({zone.thermalRisk})
                  </span>
                  <h4 className="text-base font-bold text-white mt-1.5">{zone.name}</h4>
                </div>
                <div className="text-right font-mono">
                  <span className="text-lg font-black text-rose-300">{zone.currentTemperature}°C</span>
                  <p className="text-[10px] text-slate-400">Surface Temp</p>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{zone.description}</p>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono text-slate-300 bg-dark-900/60 p-3 rounded-2xl border border-dark-700/60">
                <div>
                  <span className="text-slate-400 text-[10px] block">Tree Canopy</span>
                  <span className="font-semibold text-emerald-400">{zone.treeCoverPct}%</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">Building Density</span>
                  <span className="font-semibold text-slate-200">{zone.buildingDensityPct}%</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">Surface Type</span>
                  <span className="font-semibold capitalize text-cyan-300">{zone.surfaceType}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">Satellite LST</span>
                  <span className="font-semibold text-amber-300">{zone.satelliteLst || 41.2}°C</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

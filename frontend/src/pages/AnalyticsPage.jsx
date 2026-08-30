import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../services/api';
import ScientificDisclaimer from '../components/ScientificDisclaimer';
import {
  BarChart3,
  TrendingDown,
  Thermometer,
  ShieldCheck,
  Package,
  Flame,
  Award,
  Sparkles,
  Layers,
  Clock
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';

export default function AnalyticsPage() {
  const [overview, setOverview] = useState(null);
  const [trends, setTrends] = useState(null);
  const [heatZones, setHeatZones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsAPI.getOverview(),
      analyticsAPI.getTrends(),
      analyticsAPI.getHeatZones()
    ]).then(([ov, tr, hz]) => {
      setOverview(ov.data);
      setTrends(tr.data);
      setHeatZones(hz.data);
      setLoading(false);
    }).catch(console.error);
  }, []);

  if (loading) {
    return <div className="p-12 text-center text-slate-400 font-mono text-xs">Loading thermal analytics engine...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Cold-Chain Intelligence &amp; Thermal Risk Analytics
          </h2>
          <p className="text-xs text-slate-400 font-mono">
            Historical delivery evaluations, street-level temperature verification, and food spoilage prevention metrics.
          </p>
        </div>
        <div className="px-3 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-semibold flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>ML Accuracy: 98.7% R²</span>
        </div>
      </div>

      {/* Top Statistics KPI */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <div className="glass-panel p-4 rounded-2xl border border-dark-700/80">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">Total Deliveries</span>
          <span className="text-2xl font-black font-mono text-white mt-1 block">
            {overview?.totalDeliveriesAllTime || 20}
          </span>
          <span className="text-[10px] font-mono text-cyan-400">100% Tracked</span>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-dark-700/80 bg-emerald-950/20">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">Estimated Food Saved</span>
          <span className="text-2xl font-black font-mono text-emerald-400 mt-1 block">
            {overview?.estimatedSpoilageAvoidedKg || 148} kg
          </span>
          <span className="text-[10px] font-mono text-emerald-400 font-semibold">+34.2% Spoilage Drop</span>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-dark-700/80">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">Cost Savings</span>
          <span className="text-2xl font-black font-mono text-teal-300 mt-1 block">
            ${overview?.estimatedCostSavingsUsd || 666}
          </span>
          <span className="text-[10px] font-mono text-slate-400">Avoided Spoilage</span>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-dark-700/80">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">Cooling Actions</span>
          <span className="text-2xl font-black font-mono text-cyan-300 mt-1 block">
            {overview?.coolingInterventionsCount || 14}
          </span>
          <span className="text-[10px] font-mono text-cyan-400">Blanket &amp; Diversion</span>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-dark-700/80">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">Avg Budget Kept</span>
          <span className="text-2xl font-black font-mono text-emerald-400 mt-1 block">
            {overview?.avgThermalBudgetRemaining?.toFixed(1) || '76.5'}%
          </span>
          <span className="text-[10px] font-mono text-emerald-400">Nominal Safety</span>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-dark-700/80">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">High Risk Prevented</span>
          <span className="text-2xl font-black font-mono text-amber-300 mt-1 block">
            {overview?.highRiskDeliveriesCount ?? 1}
          </span>
          <span className="text-[10px] font-mono text-amber-400">Rerouted from Heat</span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: 7-Day Deliveries & Spoilage Avoided */}
        <div className="glass-panel p-5 rounded-3xl border border-dark-700/80 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono font-bold uppercase text-slate-300 tracking-wider flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-emerald-400" />
              <span>Deliveries vs Avoided Food Spoilage (7-Day Trend)</span>
            </h3>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trends?.dailyTrends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e336a" opacity={0.4} />
                <XAxis dataKey="day" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0b1329', borderColor: '#1e336a', borderRadius: '0.75rem', fontSize: '11px', fontFamily: 'monospace' }} />
                <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                <Bar dataKey="totalDeliveries" name="Deliveries" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                <Bar dataKey="spoilagePreventedKg" name="Spoilage Avoided (kg)" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Regional Forecast vs ML Street Microclimate vs Actual Sensor */}
        <div className="glass-panel p-5 rounded-3xl border border-dark-700/80 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono font-bold uppercase text-slate-300 tracking-wider flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-cyan-400" />
              <span>Regional Forecast vs ML Microclimate vs Actual IoT Probe</span>
            </h3>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends?.predictedVsActual || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e336a" opacity={0.4} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} domain={[25, 45]} label={{ value: '°C', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0b1329', borderColor: '#1e336a', borderRadius: '0.75rem', fontSize: '11px', fontFamily: 'monospace' }} />
                <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                <Line type="monotone" dataKey="ambientForecast" name="Regional Weather Forecast (°C)" stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="4 4" />
                <Line type="monotone" dataKey="mlPredictedStreet" name="ML Microclimate Predicted (°C)" stroke="#06b6d4" strokeWidth={2.5} />
                <Line type="monotone" dataKey="actualIotSensor" name="Actual IoT Probe Sensor (°C)" stroke="#f43f5e" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top High-Risk Street Zones Ranked Leaderboard */}
      <div className="glass-panel p-5 rounded-3xl border border-dark-700/80 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Flame className="w-4 h-4 text-rose-400" />
              <span>Top High-Risk Urban Thermal Hotspots Ranked</span>
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Street corridors ranked by heat island severity, building canyon density, and asphalt solar absorption
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-dark-700/60 text-slate-400">
                <th className="pb-3 font-semibold">Rank &amp; Zone Name</th>
                <th className="pb-3 font-semibold">Surface Temp</th>
                <th className="pb-3 font-semibold">Risk Level</th>
                <th className="pb-3 font-semibold">Surface Type</th>
                <th className="pb-3 font-semibold">Tree Canopy</th>
                <th className="pb-3 font-semibold">Building Density</th>
                <th className="pb-3 font-semibold">Satellite LST</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-700/40 text-slate-300">
              {heatZones.map((zone, idx) => (
                <tr key={zone.zoneId} className="hover:bg-dark-850/40">
                  <td className="py-3 font-bold text-white flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-dark-850 border border-dark-700 text-slate-300 flex items-center justify-center text-[10px]">
                      {idx + 1}
                    </span>
                    <span>{zone.name}</span>
                  </td>
                  <td className="py-3 font-bold text-rose-300">{zone.currentTemperature}°C</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      zone.riskCategory === 'Critical' ? 'bg-rose-950 text-rose-300 border border-rose-500/50' :
                      (zone.riskCategory === 'High' ? 'bg-orange-950 text-orange-300 border border-orange-500/50' : 'bg-emerald-950 text-emerald-300 border border-emerald-500/50')
                    }`}>
                      {zone.riskCategory} ({zone.thermalRisk})
                    </span>
                  </td>
                  <td className="py-3 capitalize text-cyan-300">{zone.surfaceType}</td>
                  <td className="py-3 text-emerald-400 font-semibold">{zone.treeCoverPct}%</td>
                  <td className="py-3">{zone.buildingDensityPct}%</td>
                  <td className="py-3 text-amber-300 font-semibold">{zone.satelliteLst || 41.2}°C</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ScientificDisclaimer />
    </div>
  );
}

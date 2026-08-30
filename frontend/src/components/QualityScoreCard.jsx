import React from 'react';
import { Clock, Activity, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function QualityScoreCard({
  quality = 96,
  spoilageRisk = 'Low',
  shelfLife = '44h 12m',
  cargoName = 'Perishable Cargo',
  foodProfile = null
}) {
  const qualityVal = Math.max(0, Math.min(100, Number(quality) || 0));

  let badgeColor = 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40';
  if (spoilageRisk === 'Critical') {
    badgeColor = 'bg-rose-950/90 text-rose-300 border-rose-500/60 animate-pulse';
  } else if (spoilageRisk === 'High') {
    badgeColor = 'bg-orange-950/80 text-orange-300 border-orange-500/50';
  } else if (spoilageRisk === 'Moderate') {
    badgeColor = 'bg-amber-950/80 text-amber-300 border-amber-500/40';
  }

  return (
    <div className="glass-panel p-4 rounded-2xl border border-dark-700/80 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400" />
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono">
            Kinetic Degradation & Shelf Life
          </h4>
        </div>
        <span className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${badgeColor}`}>
          Risk: {spoilageRisk}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-1">
        {/* Quality Score */}
        <div className="p-3 rounded-xl bg-dark-900/60 border border-dark-700/60">
          <p className="text-[10px] uppercase font-mono text-slate-400 mb-0.5">Cargo Quality</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-extrabold font-mono text-white">
              {qualityVal.toFixed(1)}
            </span>
            <span className="text-xs text-slate-400 font-mono">/ 100</span>
          </div>
          <div className="w-full h-1.5 bg-dark-800 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${qualityVal}%` }}
            />
          </div>
        </div>

        {/* Remaining Shelf Life */}
        <div className="p-3 rounded-xl bg-dark-900/60 border border-dark-700/60">
          <p className="text-[10px] uppercase font-mono text-slate-400 mb-0.5">Remaining Shelf Life</p>
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-teal-400 shrink-0" />
            <span className="text-xl font-extrabold font-mono text-teal-300 truncate">
              {shelfLife}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-mono mt-1.5 truncate">
            Based on dynamic Arrhenius decay
          </p>
        </div>
      </div>

      {foodProfile && (
        <div className="pt-2 border-t border-dark-700/40 text-[11px] flex items-center justify-between text-slate-400 font-mono">
          <span>Opt: {foodProfile.optimalTemperatureMin}°C - {foodProfile.optimalTemperatureMax}°C</span>
          <span className="text-rose-400 font-medium">Critical: &gt;{foodProfile.criticalTemperature}°C</span>
          <span>Sensitivity: {((foodProfile.thermalSensitivity || 0.9) * 100).toFixed(0)}%</span>
        </div>
      )}
    </div>
  );
}

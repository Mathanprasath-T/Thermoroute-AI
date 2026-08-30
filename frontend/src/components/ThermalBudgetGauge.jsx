import React from 'react';
import { ShieldCheck, AlertTriangle, Flame, Zap } from 'lucide-react';

export default function ThermalBudgetGauge({ budget = 100, label = 'Thermal Budget Remaining', size = 'normal' }) {
  const normalizedBudget = Math.max(0, Math.min(100, Number(budget) || 0));

  // Determine status color and badge
  let color = 'from-emerald-500 to-teal-400';
  let textColor = 'text-emerald-400';
  let borderColor = 'border-emerald-500/30';
  let bgColor = 'bg-emerald-950/30';
  let riskLevel = 'Safe Condition';
  let Icon = ShieldCheck;

  if (normalizedBudget < 25) {
    color = 'from-rose-600 via-red-500 to-amber-500';
    textColor = 'text-rose-400';
    borderColor = 'border-rose-500/50';
    bgColor = 'bg-rose-950/40';
    riskLevel = 'Critical Depletion';
    Icon = Flame;
  } else if (normalizedBudget < 60) {
    color = 'from-amber-500 to-orange-400';
    textColor = 'text-amber-400';
    borderColor = 'border-amber-500/40';
    bgColor = 'bg-amber-950/30';
    riskLevel = 'Moderate Risk';
    Icon = AlertTriangle;
  } else if (normalizedBudget < 85) {
    color = 'from-cyan-500 to-teal-400';
    textColor = 'text-cyan-400';
    borderColor = 'border-cyan-500/30';
    bgColor = 'bg-cyan-950/30';
    riskLevel = 'Nominal Buffer';
    Icon = Zap;
  }

  if (size === 'compact') {
    return (
      <div className="space-y-1">
        <div className="flex justify-between text-xs font-mono">
          <span className="text-slate-400">{label}</span>
          <span className={`font-bold ${textColor}`}>{normalizedBudget.toFixed(1)}%</span>
        </div>
        <div className="w-full h-2 bg-dark-800 rounded-full overflow-hidden p-0.5 border border-dark-700">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-500`}
            style={{ width: `${normalizedBudget}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`p-4 rounded-2xl border ${borderColor} ${bgColor} backdrop-blur-md relative overflow-hidden transition-all duration-300`}>
      {/* Background glow */}
      <div className={`absolute -right-8 -bottom-8 w-24 h-24 rounded-full blur-2xl opacity-20 bg-gradient-to-tr ${color}`} />

      <div className="flex items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg bg-dark-900/80 border ${borderColor}`}>
            <Icon className={`w-4 h-4 ${textColor} ${normalizedBudget < 25 ? 'animate-pulse' : ''}`} />
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono">
              {label}
            </h4>
            <span className={`text-[10px] font-medium ${textColor}`}>
              {riskLevel}
            </span>
          </div>
        </div>
        <div className="text-right">
          <span className={`text-2xl font-extrabold font-mono tracking-tight ${textColor}`}>
            {normalizedBudget.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Dynamic Multi-segment Progress Bar */}
      <div className="space-y-1.5 mt-3">
        <div className="w-full h-3.5 bg-dark-950 rounded-full overflow-hidden p-0.5 border border-dark-700/80 shadow-inner">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-500 shadow-sm relative`}
            style={{ width: `${normalizedBudget}%` }}
          >
            {/* Shimmer pulse effect */}
            <div className="absolute inset-0 bg-white/20 animate-pulse-slow rounded-full" />
          </div>
        </div>

        <div className="flex justify-between text-[10px] font-mono text-slate-400 px-0.5">
          <span>0% (Spoilage Danger)</span>
          <span>50%</span>
          <span>100% (Full Freshness)</span>
        </div>
      </div>
    </div>
  );
}

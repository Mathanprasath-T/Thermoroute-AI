import React from 'react';
import { AlertTriangle, Flame, ShieldAlert, CheckCircle, ArrowRight } from 'lucide-react';

export default function AlertBanner({ alerts = [], onQuickAction }) {
  if (!alerts || alerts.length === 0) return null;

  const topAlert = alerts[0];

  const isCritical = topAlert.severity === 'CRITICAL' || topAlert.severity === 'HIGH';

  return (
    <div className={`p-4 rounded-2xl border mb-4 backdrop-blur-md transition-all ${
      isCritical
        ? 'bg-rose-950/70 border-rose-500/60 shadow-glow-rose'
        : 'bg-amber-950/60 border-amber-500/50'
    }`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-xl shrink-0 ${isCritical ? 'bg-rose-900/90 text-rose-300' : 'bg-amber-900/90 text-amber-300'}`}>
            {isCritical ? <Flame className="w-5 h-5 animate-pulse" /> : <AlertTriangle className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                isCritical ? 'bg-rose-900 text-rose-200 border border-rose-500/40' : 'bg-amber-900 text-amber-200 border border-amber-500/40'
              }`}>
                {topAlert.severity} ALERT
              </span>
              <h4 className="text-sm font-bold text-white tracking-tight">{topAlert.title}</h4>
            </div>
            <p className="text-xs text-slate-200 mt-1">{topAlert.message}</p>
            <p className="text-[11px] text-cyan-300 font-mono mt-1">
              Recommended Action: <span className="font-semibold text-white">{topAlert.recommendedAction}</span>
            </p>
          </div>
        </div>

        <button
          onClick={() => onQuickAction && onQuickAction(topAlert)}
          className={`px-4 py-2 rounded-xl text-xs font-bold font-mono shrink-0 flex items-center gap-1.5 transition-all shadow-md ${
            isCritical
              ? 'bg-gradient-to-r from-rose-600 to-amber-600 hover:opacity-95 text-white shadow-glow-rose'
              : 'bg-gradient-to-r from-amber-600 to-teal-600 hover:opacity-95 text-white'
          }`}
        >
          <span>Apply Cooling Action</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

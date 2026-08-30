import React from 'react';
import { CheckCircle2, ShieldAlert, Sparkles, Navigation, Clock, Thermometer, ArrowRight, X } from 'lucide-react';

export default function RouteComparisonModal({
  isOpen,
  onClose,
  routePlan,
  selectedRouteId,
  onSelectRoute,
  onConfirmDelivery
}) {
  if (!isOpen || !routePlan) return null;

  const { recommendedRoute, allRoutes = [], comparison, metrics } = routePlan;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-dark-900 border border-dark-700 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-dark-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title & Explainable Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-2xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">
              AI Thermal Route Optimization & Comparison
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Multi-objective path optimizer factoring microclimate thermodynamics & food sensitivity
            </p>
          </div>
        </div>

        {/* Highlight Recommendation Box */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/60 via-dark-850 to-cyan-950/60 border border-emerald-500/40 mb-6">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm mb-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>AI Recommendation Insight</span>
          </div>
          <p className="text-sm text-slate-200 font-medium leading-relaxed">
            "{comparison?.summary || `Route B is 0.6 km longer (+3 min) but reduces predicted thermal exposure by 46.8%.`}"
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-xs font-mono">
            <div className="p-2 rounded-lg bg-dark-900/60 border border-dark-700">
              <span className="text-slate-400 block text-[10px]">Exposure Saved</span>
              <span className="text-emerald-400 font-bold text-sm">+{metrics?.exposureReductionPct || 46.8}%</span>
            </div>
            <div className="p-2 rounded-lg bg-dark-900/60 border border-dark-700">
              <span className="text-slate-400 block text-[10px]">Street Temp Delta</span>
              <span className="text-teal-300 font-bold text-sm">-{metrics?.tempDeltaDegrees || 4.6}°C Cooler</span>
            </div>
            <div className="p-2 rounded-lg bg-dark-900/60 border border-dark-700">
              <span className="text-slate-400 block text-[10px]">Distance Delta</span>
              <span className="text-slate-200 font-bold text-sm">+{metrics?.distanceDeltaKm || 0.6} km</span>
            </div>
            <div className="p-2 rounded-lg bg-dark-900/60 border border-dark-700">
              <span className="text-slate-400 block text-[10px]">Extra Travel Time</span>
              <span className="text-slate-200 font-bold text-sm">+{metrics?.timeDeltaMin || 3} min</span>
            </div>
          </div>
        </div>

        {/* Candidate Routes Cards */}
        <div className="space-y-3 mb-6">
          <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
            Candidate Routes Evaluated
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allRoutes.map((route) => {
              const isSelected = selectedRouteId ? selectedRouteId === route.id : route.isRecommended;
              const isRec = route.isRecommended;

              return (
                <div
                  key={route.id}
                  onClick={() => onSelectRoute(route.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? (isRec
                          ? 'bg-emerald-950/30 border-emerald-500 shadow-glow-emerald'
                          : 'bg-dark-800 border-cyan-500 shadow-glow-cyan')
                      : 'bg-dark-850/60 border-dark-700/80 hover:border-dark-600'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full uppercase ${
                        isRec
                          ? 'bg-emerald-900/80 text-emerald-300 border border-emerald-500/40'
                          : 'bg-rose-900/80 text-rose-300 border border-rose-500/40'
                      }`}>
                        {isRec ? '★ Recommended' : 'Direct Shortest'}
                      </span>
                      <h5 className="font-bold text-sm text-white mt-1.5">{route.name}</h5>
                    </div>
                    <div className="text-right font-mono">
                      <span className="text-xs font-bold text-slate-200">{route.distanceKm} km</span>
                      <p className="text-[10px] text-slate-400">{route.durationMin} mins</p>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs font-mono border-t border-dark-700/60 pt-2.5 text-slate-300">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Avg Road Temp:</span>
                      <span className={route.avgTemperature > 37 ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                        {route.avgTemperature}°C
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Thermal Risk Level:</span>
                      <span className={route.thermalRisk > 0.7 ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                        {route.thermalRiskCategory || (route.thermalRisk > 0.7 ? 'Critical' : 'Low')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Thermal Exposure Score:</span>
                      <span className="text-cyan-300 font-bold">{route.thermalExposureUnits} units</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400 mt-3 pt-2 border-t border-dark-700/40 italic">
                    {route.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Explainable AI Checklist */}
        <div className="p-4 rounded-2xl bg-dark-950/60 border border-dark-700/80 mb-6 space-y-2">
          <h5 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
            Why This Route?
          </h5>
          <ul className="space-y-1 text-xs text-slate-300">
            {comparison?.whyThisRoute?.map((reason, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <span className="text-emerald-400 font-bold">{reason}</span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] font-mono text-cyan-400 pt-1">
            Primary Driver: {comparison?.primaryReason}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-dark-700/60">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-dark-700 hover:bg-dark-800 text-slate-300 text-xs font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirmDelivery}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 via-teal-500 to-emerald-500 hover:opacity-95 text-white text-xs font-bold shadow-glow-cyan transition-all"
          >
            <span>Confirm & Launch Delivery</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

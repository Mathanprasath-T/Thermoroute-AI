import React, { useState, useEffect } from 'react';
import { foodAPI } from '../services/api';
import { Salad, ShieldAlert, Thermometer, Clock, Sparkles, Droplets, Info } from 'lucide-react';

export default function FoodCargoPage() {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    foodAPI.getAll().then(res => {
      setFoods(res.data);
      setLoading(false);
    }).catch(console.error);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">Food Cargo Thermal Profiles Library</h2>
        <p className="text-xs text-slate-400 font-mono">
          Biophysical thermal sensitivities, critical degradation thresholds, and kinetic shelf-life decay parameters.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {foods.map((food) => {
          const sensitivityPct = ((food.thermalSensitivity || 0.9) * 100).toFixed(0);
          let sensBadge = 'bg-emerald-950 text-emerald-300 border-emerald-500/40';
          if (food.thermalSensitivity > 0.85) {
            sensBadge = 'bg-rose-950 text-rose-300 border-rose-500/50';
          } else if (food.thermalSensitivity > 0.5) {
            sensBadge = 'bg-amber-950 text-amber-300 border-amber-500/40';
          }

          return (
            <div key={food.foodId} className="glass-panel p-5 rounded-3xl border border-dark-700/80 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${sensBadge}`}>
                      Sensitivity: {sensitivityPct}%
                    </span>
                    <h4 className="text-base font-bold text-white mt-1.5">{food.name}</h4>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-dark-900 text-slate-400 border border-dark-700 capitalize">
                    {food.category?.replace('_', ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono text-slate-300 bg-dark-900/60 p-3 rounded-2xl border border-dark-700/60 my-3">
                  <div>
                    <span className="text-slate-400 text-[10px] block">Optimal Window</span>
                    <span className="font-semibold text-emerald-400">
                      {food.optimalTemperatureMin}°C - {food.optimalTemperatureMax}°C
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Critical Threshold</span>
                    <span className="font-semibold text-rose-400">&gt;{food.criticalTemperature}°C</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Base Shelf Life</span>
                    <span className="font-semibold text-teal-300">{food.baseShelfLifeHours} hours</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Optimum Humidity</span>
                    <span className="font-semibold text-slate-200">{food.humidityOptimumMin || 85}% - {food.humidityOptimumMax || 95}%</span>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <p className="text-slate-300">
                    <strong className="text-slate-400 font-mono text-[11px] block">Degradation Mechanism:</strong>
                    {food.spoilageMechanism}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-dark-700/60 text-[11px] font-mono text-cyan-300">
                <span className="text-slate-400 block text-[10px]">Recommended Mitigation:</span>
                {food.coolingProtocol}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

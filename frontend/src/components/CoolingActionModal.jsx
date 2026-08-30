import React, { useState } from 'react';
import { ShieldCheck, Snowflake, Wind, Compass, MapPin, X, CheckCircle2 } from 'lucide-react';
import { deliveryAPI } from '../services/api';

export default function CoolingActionModal({ isOpen, onClose, deliveryId, onActionComplete }) {
  const [selectedAction, setSelectedAction] = useState('REFLECTIVE_BLANKET');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const catalog = [
    {
      id: 'REFLECTIVE_BLANKET',
      title: 'Deploy Reflective Thermal Blanket',
      desc: 'Wraps perishable cargo in solar-reflective barrier material, cutting solar radiant gain by 65%.',
      icon: ShieldCheck,
      color: 'text-teal-400',
      badge: 'Immediate Field Action'
    },
    {
      id: 'INSULATED_COMPARTMENT',
      title: 'Move to Double-Wall Insulated Box',
      desc: 'Transfers highest-sensitivity crates (Lettuce / Berries) into sealed insulated core.',
      icon: Snowflake,
      color: 'text-cyan-400',
      badge: 'High Thermal Protection'
    },
    {
      id: 'AUXILIARY_FAN',
      title: 'Activate Auxiliary Airflow Fan',
      desc: 'Engages high-efficiency convection fans to break hot air stratification pockets.',
      icon: Wind,
      color: 'text-sky-400',
      badge: 'Airflow Optimization'
    },
    {
      id: 'DIVERT_ROUTE',
      title: 'Divert to Green Canopy Thermal-Safe Route',
      desc: 'Reroutes vehicle away from high heat island into shaded, tree-lined avenue.',
      icon: Compass,
      color: 'text-emerald-400',
      badge: 'Route Diversion'
    }
  ];

  const handleSubmit = async () => {
    if (!deliveryId) return;
    setLoading(true);
    const chosen = catalog.find(c => c.id === selectedAction);
    try {
      if (selectedAction === 'DIVERT_ROUTE') {
        await deliveryAPI.divert(deliveryId);
      } else {
        await deliveryAPI.applyCooling(deliveryId, {
          action: chosen.title,
          appliedBy: 'Driver'
        });
      }
      setSuccess(true);
      if (onActionComplete) onActionComplete(chosen.title);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1200);
    } catch (err) {
      console.error('Cooling action error', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-dark-900 border border-dark-700 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-dark-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-2xl bg-teal-950/80 border border-teal-500/40 text-teal-400">
            <Snowflake className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">
              Proactive Cooling & Thermal Mitigation
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Mitigate street-level heat load to protect perishable shelf-life
            </p>
          </div>
        </div>

        {success ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
            <h4 className="text-lg font-bold text-white">Cooling Action Applied!</h4>
            <p className="text-xs text-slate-300 font-mono">
              Thermal budget decay penalty reduced. Telemetry updated.
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-2.5 my-4">
              {catalog.map((item) => {
                const isSelected = selectedAction === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedAction(item.id)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start gap-3.5 ${
                      isSelected
                        ? 'bg-dark-800 border-teal-500 shadow-glow-cyan'
                        : 'bg-dark-850/60 border-dark-700/80 hover:border-dark-600'
                    }`}
                  >
                    <div className={`p-2 rounded-xl bg-dark-900 border border-dark-700 shrink-0 ${item.color}`}>
                      <item.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h5 className="text-xs font-bold text-white">{item.title}</h5>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-dark-900 text-slate-300 border border-dark-700">
                          {item.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-dark-700/60">
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-dark-700 hover:bg-dark-800 text-slate-300 text-xs font-semibold"
              >
                Dismiss
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:opacity-95 text-white text-xs font-bold font-mono shadow-glow-cyan transition-all"
              >
                {loading ? 'Applying Action...' : 'Apply & Confirm Action'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

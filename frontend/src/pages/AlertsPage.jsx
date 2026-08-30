import React, { useState, useEffect } from 'react';
import { alertAPI } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { useSimulation } from '../context/SimulationContext';
import CoolingActionModal from '../components/CoolingActionModal';
import {
  BellRing,
  Flame,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export default function AlertsPage() {
  const { activeAlerts } = useSocket();
  const [alerts, setAlerts] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [coolingModalOpen, setCoolingModalOpen] = useState(false);
  const [selectedDeliveryId, setSelectedDeliveryId] = useState('DEL-1001');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [altRes, catRes] = await Promise.all([
        alertAPI.getAll(),
        alertAPI.getCoolingCatalog()
      ]);
      setAlerts(altRes.data);
      setCatalog(catRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAcknowledge = async (alertId) => {
    await alertAPI.acknowledge(alertId);
    loadData();
  };

  const handleResolve = async (alertId) => {
    await alertAPI.resolve(alertId);
    loadData();
  };

  const handleTriggerCooling = (delId) => {
    setSelectedDeliveryId(delId || 'DEL-1001');
    setCoolingModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Thermal Alerts &amp; Proactive Cooling Protocols
          </h2>
          <p className="text-xs text-slate-400 font-mono">
            Automated alerts triggered by thermal budget depletion, asphalt heat islands, and temperature thresholds.
          </p>
        </div>
        <button
          onClick={() => handleTriggerCooling('DEL-1001')}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:opacity-95 text-white text-xs font-bold font-mono shadow-glow-cyan flex items-center gap-2"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Manual Cooling Action</span>
        </button>
      </div>

      {/* Active Alerts List */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
          Active Fleet Alerts ({alerts.length})
        </h3>

        {alerts.map((alt) => {
          const isCritical = alt.severity === 'CRITICAL' || alt.severity === 'HIGH';

          return (
            <div
              key={alt.alertId}
              className={`p-5 rounded-3xl border transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                alt.status === 'resolved'
                  ? 'bg-dark-900/40 border-dark-800 text-slate-400'
                  : (isCritical
                      ? 'bg-rose-950/40 border-rose-500/50 shadow-glow-rose'
                      : 'bg-amber-950/30 border-amber-500/40')
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className={`p-2.5 rounded-2xl shrink-0 ${
                  isCritical ? 'bg-rose-900 text-rose-300' : 'bg-amber-900 text-amber-300'
                }`}>
                  {isCritical ? <Flame className="w-5 h-5 animate-pulse" /> : <AlertTriangle className="w-5 h-5" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                      isCritical ? 'bg-rose-900 text-rose-200 border border-rose-500/40' : 'bg-amber-900 text-amber-200 border border-amber-500/40'
                    }`}>
                      {alt.severity}
                    </span>
                    <h4 className="text-sm font-bold text-white">{alt.title}</h4>
                    <span className="text-[10px] font-mono text-slate-400">Delivery: {alt.deliveryId}</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">{alt.message}</p>
                  <p className="text-[11px] font-mono text-cyan-300 mt-1">
                    Recommendation: <span className="font-semibold text-white">{alt.recommendedAction}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 w-full md:w-auto justify-end">
                {alt.status !== 'resolved' ? (
                  <>
                    <button
                      onClick={() => handleTriggerCooling(alt.deliveryId)}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 text-white font-bold font-mono text-xs shadow-glow-cyan"
                    >
                      Apply Action
                    </button>
                    <button
                      onClick={() => handleResolve(alt.alertId)}
                      className="px-3.5 py-2 rounded-xl bg-dark-800 hover:bg-dark-700 border border-dark-600 text-slate-300 font-mono text-xs"
                    >
                      Resolve
                    </button>
                  </>
                ) : (
                  <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Action Resolved
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Cooling Protocol Catalog */}
      <div className="glass-panel p-5 rounded-3xl border border-dark-700/80 space-y-4">
        <h3 className="text-base font-bold text-white tracking-tight">
          Passive &amp; Active Cooling Protocols Catalog
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {catalog.map((c) => (
            <div key={c.id} className="p-4 rounded-2xl bg-dark-900/80 border border-dark-700 space-y-2">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-bold text-white">{c.name}</h5>
                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-500/40">
                  -{c.coolingEfficiencyPct}% Solar Heat
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{c.description}</p>
            </div>
          ))}
        </div>
      </div>

      <CoolingActionModal
        isOpen={coolingModalOpen}
        onClose={() => setCoolingModalOpen(false)}
        deliveryId={selectedDeliveryId}
        onActionComplete={() => loadData()}
      />
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import { useSimulation } from '../context/SimulationContext';
import { deliveryAPI, vehicleAPI, thermalAPI, analyticsAPI } from '../services/api';
import ThermalMap from '../components/ThermalMap';
import ThermalBudgetGauge from '../components/ThermalBudgetGauge';
import QualityScoreCard from '../components/QualityScoreCard';
import AlertBanner from '../components/AlertBanner';
import ScientificDisclaimer from '../components/ScientificDisclaimer';
import CoolingActionModal from '../components/CoolingActionModal';
import {
  Truck,
  Flame,
  Thermometer,
  ShieldCheck,
  Package,
  TrendingDown,
  ArrowUpRight,
  Sparkles,
  Play,
  CheckCircle2,
  Navigation,
  Compass
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const { latestReading, deliveryUpdates, activeAlerts } = useSocket();
  const { ambientTemp, heatSpikeActive, sensorOffline } = useSimulation();

  const [overview, setOverview] = useState(null);
  const [deliveries, setDeliveries] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [thermalZones, setThermalZones] = useState([]);
  const [selectedCoolingDeliveryId, setSelectedCoolingDeliveryId] = useState(null);
  const [coolingModalOpen, setCoolingModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [overRes, delRes, vehRes, zoneRes] = await Promise.all([
        analyticsAPI.getOverview(),
        deliveryAPI.getAll(),
        vehicleAPI.getAll(),
        thermalAPI.getZones()
      ]);
      setOverview(overRes.data);
      setDeliveries(delRes.data);
      setVehicles(vehRes.data);
      setThermalZones(zoneRes.data);
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const activeDeliveries = deliveries.filter(d => d.status === 'in_transit');
  const primaryDelivery = activeDeliveries[0] || deliveries[0];

  // Merge live socket updates into active delivery
  const livePrimaryDelivery = primaryDelivery && deliveryUpdates[primaryDelivery.deliveryId]
    ? { ...primaryDelivery, ...deliveryUpdates[primaryDelivery.deliveryId] }
    : primaryDelivery;

  const handleOpenCooling = (alt) => {
    setSelectedCoolingDeliveryId(alt.deliveryId || primaryDelivery?.deliveryId);
    setCoolingModalOpen(true);
  };

  const handleStartDelivery = async (delId) => {
    try {
      await deliveryAPI.start(delId);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Alert if active */}
      <AlertBanner alerts={activeAlerts} onQuickAction={handleOpenCooling} />

      {/* KPI Top Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* Active Deliveries */}
        <div className="glass-panel p-4 rounded-2xl border border-dark-700/80">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Active Fleet</span>
            <Truck className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold font-mono text-white">
              {overview?.activeDeliveriesCount ?? activeDeliveries.length}
            </span>
            <span className="text-[10px] font-mono text-emerald-400 font-semibold">Live GPS</span>
          </div>
        </div>

        {/* High Risk Deliveries */}
        <div className="glass-panel p-4 rounded-2xl border border-dark-700/80">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Heat Exposure</span>
            <Flame className="w-4 h-4 text-rose-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`text-2xl font-extrabold font-mono ${
              overview?.highRiskDeliveriesCount > 0 ? 'text-rose-400 animate-pulse' : 'text-slate-200'
            }`}>
              {overview?.highRiskDeliveriesCount ?? 1}
            </span>
            <span className="text-[10px] font-mono text-rose-400 font-semibold">Critical Zones</span>
          </div>
        </div>

        {/* Average Cargo Temp */}
        <div className="glass-panel p-4 rounded-2xl border border-dark-700/80">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Avg Cargo Temp</span>
            <Thermometer className="w-4 h-4 text-teal-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold font-mono text-teal-300">
              {(Number(livePrimaryDelivery?.currentTemperature) || Number(overview?.avgCargoTemperature) || 4.2).toFixed(1)}°C
            </span>
            <span className="text-[10px] font-mono text-emerald-400 font-semibold">Target &lt;6°C</span>
          </div>
        </div>

        {/* Avg Thermal Budget */}
        <div className="glass-panel p-4 rounded-2xl border border-dark-700/80">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Thermal Budget</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold font-mono text-emerald-400">
              {(Number(livePrimaryDelivery?.thermalBudgetRemaining) || Number(overview?.avgThermalBudgetRemaining) || 88.5).toFixed(1)}%
            </span>
            <span className="text-[10px] font-mono text-emerald-400 font-semibold">Preserved</span>
          </div>
        </div>

        {/* Food at Risk */}
        <div className="glass-panel p-4 rounded-2xl border border-dark-700/80">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Cargo in Transit</span>
            <Package className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold font-mono text-white">
              {livePrimaryDelivery?.cargo?.quantityKg || 40} kg
            </span>
            <span className="text-[10px] font-mono text-slate-400">Lettuce</span>
          </div>
        </div>

        {/* Spoilage Avoided */}
        <div className="glass-panel p-4 rounded-2xl border border-dark-700/80 bg-emerald-950/20">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Avoided Loss</span>
            <TrendingDown className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold font-mono text-emerald-300">
              {overview?.estimatedSpoilageAvoidedKg || 148} kg
            </span>
            <span className="text-[10px] font-mono text-emerald-400 font-semibold">+$660 saved</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Live Thermal Map + Active Delivery Telemetry Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 cols: Interactive Map */}
        <div className="lg:col-span-8 space-y-4">
          <div className="glass-panel p-4 rounded-3xl border border-dark-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                  <span>Live Fleet & Hyperlocal Thermal Risk Map</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                    Real-Time Microclimate
                  </span>
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  Street-level heat islands vs shaded green corridors
                </p>
              </div>
              <Link
                to="/map"
                className="text-xs font-mono font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                <span>Full Map</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <ThermalMap
              vehicles={vehicles}
              activeDelivery={livePrimaryDelivery}
              thermalZones={thermalZones}
              showCandidateRoutes={true}
              height="460px"
            />
          </div>
        </div>

        {/* Right 4 cols: Live Active Delivery Control & Degradation Monitor */}
        <div className="lg:col-span-4 space-y-4">
          {livePrimaryDelivery ? (
            <div className="glass-panel p-5 rounded-3xl border border-dark-700/80 space-y-4">
              <div className="flex items-center justify-between border-b border-dark-700/60 pb-3">
                <div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/30 uppercase">
                    {livePrimaryDelivery.status.replace('_', ' ')}
                  </span>
                  <h4 className="text-base font-bold text-white mt-1">
                    {livePrimaryDelivery.cargo?.name || 'Organic Crisphead Lettuce'}
                  </h4>
                  <p className="text-xs text-slate-400 font-mono">
                    ID: {livePrimaryDelivery.deliveryId} &bull; {livePrimaryDelivery.vehicleName}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono text-slate-400 block">Driver</span>
                  <span className="text-xs font-bold text-white">{livePrimaryDelivery.driverName}</span>
                </div>
              </div>

              {/* Dynamic Thermal Budget Gauge */}
              <ThermalBudgetGauge
                budget={livePrimaryDelivery.thermalBudgetRemaining}
                label="Thermal Exposure Budget"
              />

              {/* Quality & Remaining Shelf Life */}
              <QualityScoreCard
                quality={livePrimaryDelivery.currentQualityScore}
                spoilageRisk={livePrimaryDelivery.spoilageRiskCategory}
                shelfLife={livePrimaryDelivery.formattedShelfLife}
                cargoName={livePrimaryDelivery.cargo?.name}
                foodProfile={livePrimaryDelivery.cargo}
              />

              {/* Current Microclimate Street Status */}
              <div className="p-3.5 rounded-2xl bg-dark-900/80 border border-dark-700/60 text-xs font-mono space-y-2">
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">Current Street Zone:</span>
                  <span className="font-bold text-cyan-300 truncate max-w-[170px]">
                    {livePrimaryDelivery.currentThermalZoneName || 'Green Canopy Corridor'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">Road Surface Temp:</span>
                  <span className="font-bold text-amber-300">
                    {livePrimaryDelivery.currentAmbientRoadTemp ? livePrimaryDelivery.currentAmbientRoadTemp.toFixed(1) : '34.2'}°C
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">Selected Path:</span>
                  <span className="text-emerald-400 font-semibold truncate max-w-[170px]">
                    {livePrimaryDelivery.activeRoute?.name || 'Thermally Optimized Route'}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => handleOpenCooling({ deliveryId: livePrimaryDelivery.deliveryId })}
                  className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:opacity-95 text-white text-xs font-bold font-mono shadow-glow-cyan transition-all flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Cooling Action</span>
                </button>

                <Link
                  to={`/deliveries/${livePrimaryDelivery.deliveryId}`}
                  className="py-2.5 px-3 rounded-xl bg-dark-800 hover:bg-dark-700 border border-dark-600 text-slate-200 text-xs font-bold font-mono transition-all flex items-center justify-center gap-1.5"
                >
                  <Navigation className="w-4 h-4 text-cyan-400" />
                  <span>Telemetry</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="glass-panel p-8 rounded-3xl border border-dark-700/80 text-center space-y-4">
              <Truck className="w-10 h-10 text-slate-500 mx-auto" />
              <h4 className="text-sm font-bold text-white">No Active Deliveries</h4>
              <p className="text-xs text-slate-400">Create a delivery to launch real-time simulation.</p>
              <Link
                to="/deliveries"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold"
              >
                Create Delivery
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Active Deliveries Table */}
      <div className="glass-panel p-5 rounded-3xl border border-dark-700/80 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Active Deliveries Hub</h3>
            <p className="text-xs text-slate-400 font-mono">Live fleet status and thermal exposure tracking</p>
          </div>
          <Link
            to="/deliveries"
            className="text-xs font-mono font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
          >
            <span>View All ({deliveries.length})</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-dark-700/60 text-slate-400">
                <th className="pb-3 font-semibold">Delivery ID</th>
                <th className="pb-3 font-semibold">Cargo & Quantity</th>
                <th className="pb-3 font-semibold">Vehicle / Driver</th>
                <th className="pb-3 font-semibold">Cargo Temp</th>
                <th className="pb-3 font-semibold">Thermal Budget</th>
                <th className="pb-3 font-semibold">Spoilage Risk</th>
                <th className="pb-3 font-semibold">Shelf Life</th>
                <th className="pb-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-700/40 text-slate-300">
              {deliveries.slice(0, 5).map((del) => {
                const isCurrentActive = del.status === 'in_transit';
                const liveData = deliveryUpdates[del.deliveryId] || {};
                const currentTemp = liveData.currentTemperature || del.currentTemperature || 4.2;
                const budget = liveData.thermalBudgetRemaining !== undefined ? liveData.thermalBudgetRemaining : del.thermalBudgetRemaining;
                const riskCat = liveData.spoilageRiskCategory || del.spoilageRiskCategory || 'Low';

                return (
                  <tr key={del.deliveryId} className="hover:bg-dark-850/40 transition-colors">
                    <td className="py-3 font-bold text-white">
                      <Link to={`/deliveries/${del.deliveryId}`} className="text-cyan-400 hover:underline">
                        {del.deliveryId}
                      </Link>
                    </td>
                    <td className="py-3">
                      <span className="text-slate-100 font-semibold">{del.cargo?.name}</span>
                      <span className="text-slate-400 block text-[10px]">{del.cargo?.quantityKg} kg</span>
                    </td>
                    <td className="py-3">
                      <span className="text-slate-200">{del.vehicleName}</span>
                      <span className="text-slate-400 block text-[10px]">{del.driverName}</span>
                    </td>
                    <td className="py-3">
                      <span className={`font-bold ${Number(currentTemp) > 6.0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {(Number(currentTemp) || 4.0).toFixed(1)}°C
                      </span>
                    </td>
                    <td className="py-3 w-40">
                      <ThermalBudgetGauge budget={budget} size="compact" />
                    </td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        riskCat === 'Critical' ? 'bg-rose-950 text-rose-300 border border-rose-500/50 animate-pulse' :
                        (riskCat === 'High' ? 'bg-orange-950 text-orange-300 border border-orange-500/50' :
                        (riskCat === 'Moderate' ? 'bg-amber-950 text-amber-300 border border-amber-500/50' : 'bg-emerald-950 text-emerald-300 border border-emerald-500/50'))
                      }`}>
                        {riskCat}
                      </span>
                    </td>
                    <td className="py-3 text-teal-300 font-semibold">
                      {liveData.formattedShelfLife || del.formattedShelfLife || '44h 00m'}
                    </td>
                    <td className="py-3 text-right">
                      {del.status === 'pending' ? (
                        <button
                          onClick={() => handleStartDelivery(del.deliveryId)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] inline-flex items-center gap-1"
                        >
                          <Play className="w-3 h-3" /> Start
                        </button>
                      ) : (
                        <Link
                          to={`/deliveries/${del.deliveryId}`}
                          className="px-2.5 py-1 rounded-lg bg-dark-800 hover:bg-dark-700 text-cyan-300 text-[11px] font-semibold border border-dark-600"
                        >
                          Monitor
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <ScientificDisclaimer />

      {/* Modal for Proactive Cooling Interventions */}
      <CoolingActionModal
        isOpen={coolingModalOpen}
        onClose={() => setCoolingModalOpen(false)}
        deliveryId={selectedCoolingDeliveryId}
        onActionComplete={() => fetchData()}
      />
    </div>
  );
}

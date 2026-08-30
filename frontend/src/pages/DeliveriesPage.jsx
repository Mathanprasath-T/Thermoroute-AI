import React, { useState, useEffect } from 'react';
import { deliveryAPI, vehicleAPI, foodAPI, routeAPI } from '../services/api';
import RouteComparisonModal from '../components/RouteComparisonModal';
import ThermalBudgetGauge from '../components/ThermalBudgetGauge';
import {
  Truck,
  Plus,
  Salad,
  Navigation,
  Calendar,
  Sparkles,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Play,
  ArrowRight
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function DeliveriesPage() {
  const navigate = useNavigate();
  const [deliveries, setDeliveries] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [foodProducts, setFoodProducts] = useState([]);
  const [landmarks, setLandmarks] = useState({});

  // Form State
  const [formOpen, setFormOpen] = useState(false);
  const [selectedFoodId, setSelectedFoodId] = useState('FOOD-LETTUCE');
  const [selectedVehicleId, setSelectedVehicleId] = useState('VH-001');
  const [driverName, setDriverName] = useState('Marcus Rivera');
  const [quantityKg, setQuantityKg] = useState(40);
  const [initialTemp, setInitialTemp] = useState(4.0);
  const [originName, setOriginName] = useState('Metro Cold Hub (Origin)');
  const [destName, setDestName] = useState('Community Food Center');
  const [priority, setPriority] = useState('high');

  // Route Planning & Comparison Modal State
  const [calculatingRoutes, setCalculatingRoutes] = useState(false);
  const [routePlan, setRoutePlan] = useState(null);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [comparisonModalOpen, setComparisonModalOpen] = useState(false);

  // Filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const loadData = async () => {
    try {
      const [delRes, vehRes, foodRes, lmRes] = await Promise.all([
        deliveryAPI.getAll(),
        vehicleAPI.getAll(),
        foodAPI.getAll(),
        routeAPI.getLandmarks()
      ]);
      setDeliveries(delRes.data);
      setVehicles(vehRes.data);
      setFoodProducts(foodRes.data);
      setLandmarks(lmRes.data);
    } catch (err) {
      console.error('Failed to fetch deliveries data', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePlanRoutes = async (e) => {
    e.preventDefault();
    setCalculatingRoutes(true);
    const chosenFood = foodProducts.find(f => f.foodId === selectedFoodId) || foodProducts[0];

    try {
      const res = await routeAPI.calculate({
        origin: { name: originName, lat: 11.6643, lng: 78.1460 },
        destination: { name: destName, lat: 11.6785, lng: 78.1620 },
        foodCargo: chosenFood,
        ambientTemp: 36.0
      });
      setRoutePlan(res.data);
      setSelectedRouteId(res.data.recommendedRoute.id);
      setComparisonModalOpen(true);
    } catch (err) {
      console.error('Failed to calculate routes', err);
    } finally {
      setCalculatingRoutes(false);
    }
  };

  const handleConfirmAndCreate = async () => {
    const chosenFood = foodProducts.find(f => f.foodId === selectedFoodId) || foodProducts[0];
    const chosenVehicle = vehicles.find(v => v.vehicleId === selectedVehicleId) || vehicles[0];

    try {
      const res = await deliveryAPI.create({
        driverId: 'USR-DRV-01',
        driverName,
        vehicleId: chosenVehicle.vehicleId,
        vehicleName: chosenVehicle.name,
        origin: { name: originName, lat: 11.6643, lng: 78.1460 },
        destination: { name: destName, lat: 11.6785, lng: 78.1620 },
        cargo: {
          foodId: chosenFood.foodId,
          name: chosenFood.name,
          category: chosenFood.category,
          quantityKg: Number(quantityKg),
          startingQuality: 98.0,
          initialTemperature: Number(initialTemp),
          thermalSensitivity: chosenFood.thermalSensitivity,
          baseShelfLifeHours: chosenFood.baseShelfLifeHours
        },
        priority,
        selectedRouteId
      });

      setComparisonModalOpen(false);
      setFormOpen(false);
      loadData();
      navigate(`/deliveries/${res.data.delivery.deliveryId}`);
    } catch (err) {
      console.error('Failed to create delivery', err);
    }
  };

  const filteredDeliveries = deliveries.filter(d => {
    if (statusFilter !== 'all' && d.status !== statusFilter) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return (
        d.deliveryId.toLowerCase().includes(q) ||
        d.cargo?.name?.toLowerCase().includes(q) ||
        d.driverName?.toLowerCase().includes(q) ||
        d.vehicleName?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header & Create Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Cold-Chain Delivery Operations</h2>
          <p className="text-xs text-slate-400 font-mono">
            Plan, monitor, and optimize thermal routes for perishable food cargo
          </p>
        </div>
        <button
          onClick={() => setFormOpen(!formOpen)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-500 hover:opacity-95 text-white text-xs font-bold font-mono shadow-glow-cyan transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Delivery</span>
        </button>
      </div>

      {/* Creation Wizard Form */}
      {formOpen && (
        <form onSubmit={handlePlanRoutes} className="glass-panel p-6 rounded-3xl border border-cyan-500/40 shadow-xl space-y-6 animate-in slide-in-from-top-4">
          <div className="flex items-center justify-between border-b border-dark-700/80 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Create Perishable Delivery Order</h3>
                <p className="text-xs text-slate-400 font-mono">Step 1: Select Cargo &amp; Parameters &rarr; Step 2: AI Thermal Route Optimization</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-xs font-mono text-slate-400 hover:text-white"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Cargo Selection */}
            <div className="space-y-4">
              <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-cyan-400">
                1. Perishable Cargo Selection
              </h4>
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">Food Cargo Type</label>
                <select
                  value={selectedFoodId}
                  onChange={(e) => setSelectedFoodId(e.target.value)}
                  className="w-full bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                >
                  {foodProducts.map((f) => (
                    <option key={f.foodId} value={f.foodId}>
                      {f.name} (Sensitivity: {(f.thermalSensitivity * 100).toFixed(0)}%)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">Quantity (kg)</label>
                  <input
                    type="number"
                    min="5"
                    max="500"
                    value={quantityKg}
                    onChange={(e) => setQuantityKg(e.target.value)}
                    className="w-full bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-xs font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">Initial Temp (°C)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={initialTemp}
                    onChange={(e) => setInitialTemp(e.target.value)}
                    className="w-full bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-xs font-mono text-white"
                  />
                </div>
              </div>
            </div>

            {/* Fleet & Driver */}
            <div className="space-y-4">
              <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-cyan-400">
                2. Fleet Vehicle &amp; Driver
              </h4>
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">Assigned Vehicle</label>
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="w-full bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                >
                  {vehicles.map((v) => (
                    <option key={v.vehicleId} value={v.vehicleId}>
                      {v.name} ({v.type} - Battery: {v.batteryPct}%)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">Driver Name</label>
                <input
                  type="text"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  className="w-full bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-xs font-mono text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">Delivery Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-xs font-mono text-white"
                >
                  <option value="high">High (Strict Thermal Window)</option>
                  <option value="urgent">Urgent Cold-Chain Express</option>
                  <option value="standard">Standard Priority</option>
                </select>
              </div>
            </div>

            {/* Routing Endpoints */}
            <div className="space-y-4">
              <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-cyan-400">
                3. Dispatch Routing Endpoints
              </h4>
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">Origin (Pre-Cool Depot)</label>
                <input
                  type="text"
                  value={originName}
                  onChange={(e) => setOriginName(e.target.value)}
                  className="w-full bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-xs font-mono text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">Destination Facility</label>
                <input
                  type="text"
                  value={destName}
                  onChange={(e) => setDestName(e.target.value)}
                  className="w-full bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-xs font-mono text-white"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={calculatingRoutes}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-600 via-teal-500 to-emerald-500 hover:opacity-95 text-white text-xs font-bold font-mono shadow-glow-cyan transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className={`w-4 h-4 ${calculatingRoutes ? 'animate-spin' : ''}`} />
                  <span>{calculatingRoutes ? 'Calculating Microclimate Routes...' : 'Calculate Candidate Routes'}</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-dark-700/80 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 w-full sm:w-80 bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-xs">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by ID, cargo, driver, vehicle..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent text-white focus:outline-none w-full font-mono text-xs"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          <span className="text-xs font-mono text-slate-400">Filter:</span>
          {['all', 'in_transit', 'pending', 'completed'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono capitalize transition-colors ${
                statusFilter === st
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold'
                  : 'bg-dark-850 text-slate-400 hover:text-slate-200 border border-dark-700'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Deliveries Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDeliveries.map((del) => {
          const isActive = del.status === 'in_transit';
          const isPending = del.status === 'pending';

          return (
            <div
              key={del.deliveryId}
              className={`glass-panel p-5 rounded-3xl border transition-all flex flex-col justify-between ${
                isActive
                  ? 'border-cyan-500/50 shadow-glow-cyan bg-cyan-950/10'
                  : 'border-dark-700/80 hover:border-dark-600'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full uppercase ${
                      isActive ? 'bg-cyan-900/80 text-cyan-300 border border-cyan-500/40' :
                      (isPending ? 'bg-amber-900/80 text-amber-300 border border-amber-500/40' : 'bg-emerald-900/80 text-emerald-300 border border-emerald-500/40')
                    }`}>
                      {del.status.replace('_', ' ')}
                    </span>
                    <h4 className="text-base font-bold text-white mt-1.5">
                      {del.cargo?.name || 'Perishable Cargo'}
                    </h4>
                  </div>
                  <div className="text-right font-mono">
                    <span className="text-xs font-bold text-cyan-400">{del.deliveryId}</span>
                    <p className="text-[10px] text-slate-400">{del.cargo?.quantityKg} kg</p>
                  </div>
                </div>

                <div className="text-xs font-mono space-y-1 text-slate-300 bg-dark-900/60 p-3 rounded-2xl border border-dark-700/60">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Vehicle:</span>
                    <span>{del.vehicleName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Driver:</span>
                    <span>{del.driverName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Current Temp:</span>
                    <span className="text-cyan-300 font-bold">{del.currentTemperature?.toFixed(1) || '4.0'}°C</span>
                  </div>
                </div>

                {/* Thermal Budget Bar */}
                <ThermalBudgetGauge budget={del.thermalBudgetRemaining} size="compact" />
              </div>

              <div className="pt-4 border-t border-dark-700/60 flex items-center justify-between mt-4">
                <span className="text-[11px] font-mono text-teal-300 font-semibold">
                  Shelf: {del.formattedShelfLife || '44h 00m'}
                </span>
                <Link
                  to={`/deliveries/${del.deliveryId}`}
                  className="flex items-center gap-1 text-xs font-mono font-bold text-cyan-400 hover:text-cyan-300"
                >
                  <span>View Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Candidate Route Comparison Modal */}
      <RouteComparisonModal
        isOpen={comparisonModalOpen}
        onClose={() => setComparisonModalOpen(false)}
        routePlan={routePlan}
        selectedRouteId={selectedRouteId}
        onSelectRoute={(id) => setSelectedRouteId(id)}
        onConfirmDelivery={handleConfirmAndCreate}
      />
    </div>
  );
}

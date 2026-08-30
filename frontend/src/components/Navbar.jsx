import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useSimulation } from '../context/SimulationContext';
import { 
  Thermometer, 
  Radio, 
  Bell, 
  ShieldAlert, 
  Sparkles, 
  UserCheck, 
  RefreshCw,
  Sun,
  Flame,
  AlertTriangle
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar({ onOpenControls, onOpenAlerts }) {
  const { user, switchRole } = useAuth();
  const { isConnected, activeAlerts } = useSocket();
  const { ambientTemp, heatSpikeActive, sensorOffline } = useSimulation();
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const roles = [
    { id: 'dispatcher', label: 'Dispatcher', desc: 'Full Fleet & Route Control' },
    { id: 'driver', label: 'Driver', desc: 'Mobile Action View' },
    { id: 'analyst', label: 'Analyst', desc: 'Thermal & Spoilage Insights' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-dark-900/90 backdrop-blur-md border-b border-dark-700/60 px-4 lg:px-6 py-2.5">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Brand & Demo Badge */}
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-emerald-400 p-0.5 shadow-glow-cyan flex items-center justify-center">
              <div className="w-full h-full bg-dark-950 rounded-[10px] flex items-center justify-center group-hover:bg-dark-900 transition-colors">
                <Thermometer className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-cyan-300 via-teal-200 to-white bg-clip-text text-transparent">
                  ThermoRoute
                </span>
                <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 font-semibold">
                  v1.0 AI
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block">
                Hyperlocal Cold-Chain Microclimate Platform
              </p>
            </div>
          </Link>

          {/* Demo Mode Pill */}
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>DEMO MODE &bull; Simulated Microclimates</span>
          </div>

          {heatSpikeActive && (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-950/80 border border-rose-500/60 text-rose-300 text-xs font-semibold animate-bounce">
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              <span>Heat Spike Active (+5.5°C)</span>
            </div>
          )}

          {sensorOffline && (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-950/80 border border-amber-500/60 text-amber-300 text-xs font-semibold">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span>ML Predictive Fallback Active</span>
            </div>
          )}
        </div>

        {/* Right: Quick Telemetry, Role Switcher, Alerts & Clock */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Ambient Temp Pill */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-850 border border-dark-700 text-xs font-mono">
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400">Ambient:</span>
            <span className="text-amber-300 font-bold">{(Number(ambientTemp) || 35.0).toFixed(1)}°C</span>
          </div>

          {/* Live Telemetry Connection Status */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-dark-850 border border-dark-700 text-xs font-mono">
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-rose-500'}`}></span>
            <span className="text-slate-300">{isConnected ? 'IoT Stream Live' : 'Connecting...'}</span>
          </div>

          {/* Live Clock */}
          <div className="hidden xl:block text-xs font-mono text-slate-400 bg-dark-850 px-2.5 py-1.5 rounded-lg border border-dark-700">
            {time}
          </div>

          {/* Quick Role Switcher */}
          <div className="flex items-center bg-dark-850 p-1 rounded-xl border border-dark-700/80 shadow-inner">
            {roles.map((r) => {
              const active = user?.role === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => switchRole(r.id)}
                  title={r.desc}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                    active
                      ? 'bg-gradient-to-r from-cyan-600 to-teal-500 text-white font-semibold shadow-md'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-dark-800'
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>

          {/* Alerts Bell */}
          <button
            onClick={onOpenAlerts}
            className="relative p-2 rounded-xl bg-dark-850 hover:bg-dark-800 border border-dark-700 text-slate-300 hover:text-white transition-colors"
            title="Active Thermal Alerts"
          >
            <Bell className="w-4 h-4" />
            {activeAlerts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {activeAlerts.length}
              </span>
            )}
          </button>

          {/* Dev Controls Toggle Button */}
          <button
            onClick={onOpenControls}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600/30 to-teal-600/30 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/20 text-xs font-semibold transition-all shadow-glow-cyan"
            title="Open Interactive Demo & Physics Controls"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Demo Controls</span>
          </button>
        </div>
      </div>
    </header>
  );
}

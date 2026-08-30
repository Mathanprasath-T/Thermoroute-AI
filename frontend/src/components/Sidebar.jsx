import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Truck,
  MapPin,
  Flame,
  Salad,
  BellRing,
  BarChart3,
  Smartphone,
  Cpu,
  LogOut,
  ShieldCheck
} from 'lucide-react';

export default function Sidebar() {
  const { user, logout } = useAuth();

  const navigation = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, badge: null },
    { name: 'Deliveries', path: '/deliveries', icon: Truck, badge: 'Live' },
    { name: 'Live Thermal Map', path: '/map', icon: MapPin, badge: null },
    { name: 'Fleet & Sensors', path: '/fleet', icon: Cpu, badge: null },
    { name: 'Thermal Zones', path: '/thermal-zones', icon: Flame, badge: '5 Hotspots' },
    { name: 'Food Cargo Catalog', path: '/food-cargo', icon: Salad, badge: null },
    { name: 'Alerts & Cooling', path: '/alerts', icon: BellRing, badge: null },
    { name: 'Analytics & Spoilage', path: '/analytics', icon: BarChart3, badge: 'ML' }
  ];

  // If driver role, include Driver Quick Mobile View on top
  const driverOnly = user?.role === 'driver' ? [
    { name: 'Driver Action View', path: '/driver', icon: Smartphone, badge: 'Active' }
  ] : [
    { name: 'Driver Mobile UI', path: '/driver', icon: Smartphone, badge: 'Preview' }
  ];

  const allNav = [...driverOnly, ...navigation];

  return (
    <aside className="w-64 bg-dark-900 border-r border-dark-700/60 flex flex-col justify-between shrink-0 min-h-[calc(100vh-57px)]">
      <div className="p-3 space-y-1">
        <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 font-mono">
          Cold-Chain Operations
        </div>
        <nav className="space-y-1">
          {allNav.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-600/30 via-cyan-500/20 to-transparent text-cyan-300 border-l-4 border-cyan-400 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-dark-850/60'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <item.icon className="w-4 h-4" />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* User Profile Footer */}
      <div className="p-3 border-t border-dark-700/60 bg-dark-950/40">
        <div className="flex items-center justify-between gap-3 p-2 rounded-xl bg-dark-850 border border-dark-700/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-emerald-500 flex items-center justify-center font-bold text-white text-xs shrink-0">
              {user?.name ? user.name[0] : 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {user?.name || 'Authorized User'}
              </p>
              <p className="text-[10px] text-cyan-400 font-mono capitalize truncate">
                {user?.role || 'Dispatcher'}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-dark-800 transition-colors"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

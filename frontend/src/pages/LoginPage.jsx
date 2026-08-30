import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Thermometer, ShieldCheck, Truck, BarChart3, ArrowRight, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const { login, switchRole } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (role) => {
    try {
      await switchRole(role);
      navigate(role === 'driver' ? '/driver' : '/');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-dark-950">
      <div className="max-w-md w-full glass-panel p-8 rounded-3xl border border-dark-700/80 shadow-2xl space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-emerald-400 p-0.5 shadow-glow-cyan mx-auto flex items-center justify-center">
            <div className="w-full h-full bg-dark-950 rounded-[14px] flex items-center justify-center">
              <Thermometer className="w-6 h-6 text-cyan-400" />
            </div>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            ThermoRoute Platform
          </h2>
          <p className="text-xs text-slate-400 font-mono">
            Hyperlocal Cold-Chain Intelligence &amp; Thermal Routing
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-300 text-xs font-mono">
            {error}
          </div>
        )}

        {/* 1-Click Demo Login Roles */}
        <div className="space-y-2.5 p-4 rounded-2xl bg-dark-900/80 border border-cyan-500/30">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>1-Click Instant Demo Roles</span>
          </div>
          <div className="grid grid-cols-1 gap-2 pt-1">
            <button
              onClick={() => handleQuickDemo('dispatcher')}
              className="p-2.5 rounded-xl bg-dark-850 hover:bg-dark-800 border border-cyan-500/40 text-left text-xs font-mono flex items-center justify-between transition-all"
            >
              <div>
                <strong className="text-white block">Dispatcher (Elena Vance)</strong>
                <span className="text-[10px] text-slate-400">Fleet map, candidate routes &amp; alerts</span>
              </div>
              <ArrowRight className="w-4 h-4 text-cyan-400" />
            </button>

            <button
              onClick={() => handleQuickDemo('driver')}
              className="p-2.5 rounded-xl bg-dark-850 hover:bg-dark-800 border border-teal-500/40 text-left text-xs font-mono flex items-center justify-between transition-all"
            >
              <div>
                <strong className="text-white block">Driver (Marcus Rivera)</strong>
                <span className="text-[10px] text-slate-400">Mobile cockpit, thermal budget &amp; cooling actions</span>
              </div>
              <ArrowRight className="w-4 h-4 text-teal-400" />
            </button>

            <button
              onClick={() => handleQuickDemo('analyst')}
              className="p-2.5 rounded-xl bg-dark-850 hover:bg-dark-800 border border-emerald-500/40 text-left text-xs font-mono flex items-center justify-between transition-all"
            >
              <div>
                <strong className="text-white block">Analyst (Dr. Sarah Chen)</strong>
                <span className="text-[10px] text-slate-400">Heat zones, ML curves &amp; spoilage metrics</span>
              </div>
              <ArrowRight className="w-4 h-4 text-emerald-400" />
            </button>
          </div>
        </div>

        {/* Standard Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="dispatcher@thermoroute.io"
              className="w-full bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-500 hover:opacity-95 text-white text-xs font-bold font-mono shadow-glow-cyan transition-all"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}

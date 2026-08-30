import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const DEFAULT_DEMO_USER = {
  userId: 'USR-DISP-01',
  name: 'Elena Vance',
  email: 'dispatcher@thermoroute.io',
  role: 'dispatcher',
  phone: '+1 (555) 234-5678'
};

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(DEFAULT_DEMO_USER);
  const [token, setToken] = useState(localStorage.getItem('thermoroute_token') || 'demo_token');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('thermoroute_token');
      if (savedToken) {
        try {
          const res = await authAPI.getMe();
          if (res.data?.user) {
            setUser(res.data.user);
          }
        } catch (err) {
          console.warn('Session check using demo user');
        }
      } else {
        try {
          const demoRes = await authAPI.demoLogin('dispatcher');
          if (demoRes.data?.token) {
            localStorage.setItem('thermoroute_token', demoRes.data.token);
            setToken(demoRes.data.token);
            setUser(demoRes.data.user);
          }
        } catch (e) {
          console.warn('Backend offline or proxying, using client demo state', e);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await authAPI.login({ email, password });
      localStorage.setItem('thermoroute_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      return res.data.user;
    } catch (err) {
      // Fallback
      setUser(DEFAULT_DEMO_USER);
      return DEFAULT_DEMO_USER;
    }
  };

  const switchRole = async (newRole) => {
    try {
      const res = await authAPI.demoLogin(newRole);
      if (res.data?.token) {
        localStorage.setItem('thermoroute_token', res.data.token);
        setToken(res.data.token);
        setUser(res.data.user);
        return res.data.user;
      }
    } catch (err) {
      console.warn('Switch role fallback', err);
      const roleMap = {
        dispatcher: { userId: 'USR-DISP-01', name: 'Elena Vance', role: 'dispatcher' },
        driver: { userId: 'USR-DRV-01', name: 'Marcus Rivera', role: 'driver', assignedVehicleId: 'VH-001' },
        analyst: { userId: 'USR-ANA-01', name: 'Dr. Sarah Lin', role: 'analyst' }
      };
      const fallbackUser = roleMap[newRole] || DEFAULT_DEMO_USER;
      setUser(fallbackUser);
      return fallbackUser;
    }
  };

  const logout = () => {
    localStorage.removeItem('thermoroute_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, switchRole, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);


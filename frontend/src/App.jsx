import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { SimulationProvider } from './context/SimulationContext';

import RootLayout from './layouts/RootLayout';
import DashboardPage from './pages/DashboardPage';
import DeliveriesPage from './pages/DeliveriesPage';
import DeliveryDetailPage from './pages/DeliveryDetailPage';
import DriverViewPage from './pages/DriverViewPage';
import ThermalZonesPage from './pages/ThermalZonesPage';
import FleetSensorsPage from './pages/FleetSensorsPage';
import FoodCargoPage from './pages/FoodCargoPage';
import AlertsPage from './pages/AlertsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import MapPage from './pages/MapPage';
import LoginPage from './pages/LoginPage';

function ProtectedRoute({ children }) {
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <SimulationProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />

              <Route path="/" element={
                <ProtectedRoute>
                  <RootLayout />
                </ProtectedRoute>
              }>
                <Route index element={<DashboardPage />} />
                <Route path="deliveries" element={<DeliveriesPage />} />
                <Route path="deliveries/:id" element={<DeliveryDetailPage />} />
                <Route path="map" element={<MapPage />} />
                <Route path="driver" element={<DriverViewPage />} />
                <Route path="thermal-zones" element={<ThermalZonesPage />} />
                <Route path="fleet" element={<FleetSensorsPage />} />
                <Route path="food-cargo" element={<FoodCargoPage />} />
                <Route path="alerts" element={<AlertsPage />} />
                <Route path="analytics" element={<AnalyticsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </SimulationProvider>
      </SocketProvider>
    </AuthProvider>
  );
}

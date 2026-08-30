import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import SimulationControlPanel from '../components/SimulationControlPanel';
import AlertsPage from '../pages/AlertsPage';

export default function RootLayout() {
  const [controlsOpen, setControlsOpen] = useState(true);
  const [alertsModalOpen, setAlertsModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 flex flex-col font-sans">
      <Navbar
        onOpenControls={() => setControlsOpen(!controlsOpen)}
        onOpenAlerts={() => setAlertsModalOpen(true)}
      />

      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-4 lg:p-6 overflow-y-auto max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
      </div>

      {/* Floating Interactive Dev & Judge Simulation Control Panel */}
      <SimulationControlPanel
        isOpen={controlsOpen}
        onClose={() => setControlsOpen(false)}
      />
    </div>
  );
}

import React, { createContext, useContext, useState, useEffect } from 'react';
import { simulationAPI } from '../services/api';
import { useSocket } from './SocketContext';

const SimulationContext = createContext(null);

export const SimulationProvider = ({ children }) => {
  const [ambientTemp, setAmbientTemp] = useState(35.0);
  const [humidity, setHumidity] = useState(55.0);
  const [heatSpikeActive, setHeatSpikeActive] = useState(false);
  const [sensorOffline, setSensorOffline] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [lastNotification, setLastNotification] = useState(null);

  const { socket } = useSocket();

  useEffect(() => {
    // Fetch initial state
    simulationAPI.getState().then(res => {
      setAmbientTemp(res.data.ambientTemperature);
      setHumidity(res.data.humidity);
      setHeatSpikeActive(res.data.heatSpikeActive);
    }).catch(console.warn);

    if (socket) {
      socket.on('simulation:heat_spike', (data) => {
        setHeatSpikeActive(data.active);
        setLastNotification(data.active ? '🔥 HEAT SPIKE SIMULATED (+5.5°C Asphalt Surge)' : 'Heat Spike Normalized');
      });

      socket.on('simulation:sensor_failure', (data) => {
        setSensorOffline(data.isFailed);
        setLastNotification(data.isFailed ? '⚠️ SENSOR OFFLINE — Switched to ML Predictive Model' : 'Sensor Hardware Restored');
      });

      socket.on('simulation:reset', () => {
        setHeatSpikeActive(false);
        setSensorOffline(false);
        setLastNotification('Demo Scenario Reset to Origin');
      });
    }
  }, [socket]);

  const updateTemperature = async (newTemp) => {
    setAmbientTemp(newTemp);
    await simulationAPI.setTemperature(newTemp);
  };

  const updateHumidity = async (newHum) => {
    setHumidity(newHum);
    await simulationAPI.setHumidity(newHum);
  };

  const toggleHeatSpike = async () => {
    const nextState = !heatSpikeActive;
    setHeatSpikeActive(nextState);
    await simulationAPI.triggerHeatSpike(nextState);
  };

  const toggleSensorFailure = async (vehicleId = 'VH-001') => {
    const nextState = !sensorOffline;
    setSensorOffline(nextState);
    await simulationAPI.toggleSensorFailure(vehicleId, nextState);
  };

  const resetScenario = async () => {
    setIsResetting(true);
    await simulationAPI.resetScenario();
    setHeatSpikeActive(false);
    setSensorOffline(false);
    setTimeout(() => {
      setIsResetting(false);
      window.location.reload();
    }, 800);
  };

  return (
    <SimulationContext.Provider value={{
      ambientTemp,
      humidity,
      heatSpikeActive,
      sensorOffline,
      isResetting,
      lastNotification,
      updateTemperature,
      updateHumidity,
      toggleHeatSpike,
      toggleSensorFailure,
      resetScenario
    }}>
      {children}
    </SimulationContext.Provider>
  );
};

export const useSimulation = () => useContext(SimulationContext);

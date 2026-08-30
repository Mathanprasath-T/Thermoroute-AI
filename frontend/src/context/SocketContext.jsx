import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [latestReading, setLatestReading] = useState(null);
  const [deliveryUpdates, setDeliveryUpdates] = useState({});
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [vehicleUpdates, setVehicleUpdates] = useState({});

  useEffect(() => {
    const s = io('/', {
      transports: ['websocket', 'polling']
    });

    s.on('connect', () => {
      console.log('[Socket] Connected to backend telemetry stream');
      setIsConnected(true);
    });

    s.on('disconnect', () => {
      console.log('[Socket] Disconnected from telemetry stream');
      setIsConnected(false);
    });

    s.on('sensor:reading', (reading) => {
      setLatestReading(reading);
    });

    s.on('delivery:update', (update) => {
      setDeliveryUpdates(prev => ({
        ...prev,
        [update.deliveryId]: { ...(prev[update.deliveryId] || {}), ...update }
      }));
    });

    s.on('vehicle:update', (vehicle) => {
      setVehicleUpdates(prev => ({
        ...prev,
        [vehicle.vehicleId]: vehicle
      }));
    });

    s.on('alert:new', (newAlert) => {
      setActiveAlerts(prev => [newAlert, ...prev.filter(a => a.alertId !== newAlert.alertId)].slice(0, 10));
    });

    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{
      socket,
      isConnected,
      latestReading,
      deliveryUpdates,
      vehicleUpdates,
      activeAlerts,
      setActiveAlerts
    }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);

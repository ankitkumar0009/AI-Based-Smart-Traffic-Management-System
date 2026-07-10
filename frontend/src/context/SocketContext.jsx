import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const [liveTraffic, setLiveTraffic] = useState([]);
    const [emergencies, setEmergencies] = useState([]);
    const [signalUpdates, setSignalUpdates] = useState([]);
    const [aiPredictions, setAiPredictions] = useState([]);

    useEffect(() => {
        const newSocket = io(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}`', {
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            reconnectionAttempts: 5
        });

        newSocket.on('connect', () => {
            console.log('Socket connected:', newSocket.id);
            // Subscribe to live updates
            newSocket.emit('subscribe_live_traffic');
            newSocket.emit('subscribe_emergency');
            newSocket.emit('subscribe_ai_predictions');
        });

        // Handle live traffic updates
        newSocket.on('live_traffic_update', (data) => {
            setLiveTraffic(prev => {
                const updated = prev.filter(t => t.signal_id !== data.signal_id);
                return [data, ...updated].slice(0, 50); // Keep last 50
            });
        });

        // Handle traffic updates from API
        newSocket.on('traffic_update', (data) => {
            setLiveTraffic(prev => {
                const updated = prev.filter(t => t.signal_id !== data.signal_id);
                return [data, ...updated].slice(0, 50);
            });
        });

        // Handle signal changes
        newSocket.on('signal_change', (data) => {
            setSignalUpdates(prev => [data, ...prev].slice(0, 30));
        });

        // Handle emergency alerts
        newSocket.on('emergency_alert', (data) => {
            setEmergencies(prev => [data, ...prev].slice(0, 20));
        });

        // Handle emergency signal override
        newSocket.on('emergency_signal_override', (data) => {
            setSignalUpdates(prev => [
                { ...data, type: 'EMERGENCY_OVERRIDE' },
                ...prev
            ].slice(0, 30));
        });

        // Handle emergency complete
        newSocket.on('emergency_complete', (data) => {
            setEmergencies(prev => prev.filter(e => e.vehicle_id !== data.vehicle_id));
        });

        // Handle AI predictions
        newSocket.on('ai_prediction', (data) => {
            setAiPredictions(prev => [data, ...prev].slice(0, 20));
        });

        newSocket.on('disconnect', () => {
            console.log('Socket disconnected');
        });

        setSocket(newSocket);

        return () => {
            newSocket.close();
        };
    }, []);

    // Callback to emit traffic sensor data
    const sendTrafficData = useCallback((data) => {
        if (socket) {
            socket.emit('traffic_sensor_data', data);
        }
    }, [socket]);

    // Callback to control signal
    const controlSignal = useCallback((signalId, status, duration) => {
        if (socket) {
            socket.emit('control_signal', {
                signal_id: signalId,
                status,
                duration
            });
        }
    }, [socket]);

    return (
        <SocketContext.Provider value={{
            socket,
            liveTraffic,
            emergencies,
            signalUpdates,
            aiPredictions,
            sendTrafficData,
            controlSignal
        }}>
            {children}
        </SocketContext.Provider>
    );
};


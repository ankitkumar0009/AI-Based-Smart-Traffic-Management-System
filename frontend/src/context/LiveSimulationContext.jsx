import React, { createContext, useContext, useState, useEffect } from 'react';

const LiveSimulationContext = createContext();

export const useLiveSimulation = () => useContext(LiveSimulationContext);

export const LiveSimulationProvider = ({ children }) => {
    // Initial Mock Data
    const [vehicles, setVehicles] = useState([
        { id: 'V-8923', type: 'Sedan', license: 'XYZ-1234', speed: 65, status: 'Normal', location: 'Highway 1, Northbound', time: 'Just now' },
        { id: 'V-4412', type: 'Truck', license: 'TRK-9901', speed: 55, status: 'Normal', location: 'Industrial Blvd', time: 'Just now' },
        { id: 'V-9011', type: 'Sports', license: 'SPD-8822', speed: 110, status: 'Speeding', location: 'Highway 1, Southbound', time: 'Just now' },
        { id: 'V-3321', type: 'SUV', license: 'SUV-5544', speed: 40, status: 'Normal', location: 'Downtown Ave', time: 'Just now' },
        { id: 'V-1109', type: 'Bus', license: 'BUS-102', speed: 45, status: 'Delayed', location: '5th Ave Station', time: 'Just now' },
        { id: 'V-7734', type: 'Sedan', license: 'ABC-9988', speed: 0, status: 'Stopped', location: 'Main St Intersection', time: 'Just now' },
        { id: 'V-2210', type: 'Motorcycle', license: 'MTC-445', speed: 85, status: 'Normal', location: 'Expressway East', time: 'Just now' },
        { id: 'V-5561', type: 'Van', license: 'VAN-771', speed: 75, status: 'Speeding', location: 'School Zone, 4th St', time: 'Just now' },
    ]);

    const [signals, setSignals] = useState([
        { id: 1, name: 'Downtown Main', status: 'Green', timer: 45, lat: 40.7128, lng: -74.0060 },
        { id: 2, name: '5th Ave & Broadway', status: 'Red', timer: 12, lat: 40.7150, lng: -74.0080 },
        { id: 3, name: 'Industrial Pkwy', status: 'Yellow', timer: 3, lat: 40.7100, lng: -74.0020 },
        { id: 4, name: 'Highway 1 Ramp', status: 'Green', timer: 30, lat: 40.7180, lng: -74.0100 },
        { id: 5, name: 'School Zone 4th St', status: 'Red', timer: 20, lat: 40.7080, lng: -74.0000 },
    ]);

    const [roads, setRoads] = useState([
        { id: 'R1', name: 'Highway 1 North', congestion: 45, status: 'Flowing', aiAction: 'Monitor' },
        { id: 'R2', name: 'Downtown Main St', congestion: 85, status: 'Heavy', aiAction: 'Reroute Suggested' },
        { id: 'R3', name: 'Industrial Blvd', congestion: 30, status: 'Flowing', aiAction: 'Monitor' },
        { id: 'R4', name: '5th Ave', congestion: 65, status: 'Moderate', aiAction: 'Optimize Signals' },
        { id: 'R5', name: 'Expressway East', congestion: 95, status: 'Severe', aiAction: 'Deploy Emergency Response' },
    ]);

    const [emergencies, setEmergencies] = useState([
        { id: 'E-101', type: 'Ambulance Routing', location: '5th Ave -> Hospital', status: 'Active', time: '2m ago', severity: 'High' },
        { id: 'E-102', type: 'Accident', location: 'Expressway East', status: 'Active', time: '5m ago', severity: 'Critical' },
    ]);

    // Global Simulation Tick
    useEffect(() => {
        const interval = setInterval(() => {
            // Update Vehicles (slight speed changes)
            setVehicles(prev => prev.map(v => {
                let newSpeed = v.speed + (Math.floor(Math.random() * 5) - 2); // -2 to +2
                if (newSpeed < 0) newSpeed = 0;
                let newStatus = v.status;
                if (newSpeed > 80) newStatus = 'Speeding';
                else if (newSpeed === 0) newStatus = 'Stopped';
                else newStatus = 'Normal';

                return { ...v, speed: newSpeed, status: newStatus };
            }));

            // Update Signals (cycle lights and decrement timers)
            setSignals(prev => prev.map(s => {
                let newTimer = s.timer - 1;
                let newStatus = s.status;

                if (newTimer <= 0) {
                    if (s.status === 'Green') { newStatus = 'Yellow'; newTimer = 5; }
                    else if (s.status === 'Yellow') { newStatus = 'Red'; newTimer = 30; }
                    else if (s.status === 'Red') { newStatus = 'Green'; newTimer = 45; }
                }

                return { ...s, status: newStatus, timer: newTimer };
            }));

            // Update Roads (fluctuate congestion)
            setRoads(prev => prev.map(r => {
                let newCongestion = r.congestion + (Math.floor(Math.random() * 7) - 3); // -3 to +3
                if (newCongestion > 100) newCongestion = 100;
                if (newCongestion < 0) newCongestion = 0;

                let newStatus = 'Flowing';
                if (newCongestion > 85) newStatus = 'Severe';
                else if (newCongestion > 70) newStatus = 'Heavy';
                else if (newCongestion > 50) newStatus = 'Moderate';

                return { ...r, congestion: newCongestion, status: newStatus };
            }));

        }, 1000); // Tick every 1 second for live feel

        return () => clearInterval(interval);
    }, []);

    const forceSignalChange = (id, newStatus) => {
        setSignals(prev => prev.map(s => 
            s.id === id ? { ...s, status: newStatus, timer: newStatus === 'Yellow' ? 5 : 30 } : s
        ));
    };

    const resolveEmergency = (id) => {
        setEmergencies(prev => prev.map(e => 
            e.id === id ? { ...e, status: 'Resolved' } : e
        ));
    };

    return (
        <LiveSimulationContext.Provider value={{ vehicles, signals, roads, emergencies, forceSignalChange, resolveEmergency }}>
            {children}
        </LiveSimulationContext.Provider>
    );
};

import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useLiveSimulation } from '../context/LiveSimulationContext';
import { useSocket } from '../context/SocketContext';
import L from 'leaflet';

// Fix leaflet default icon issue in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const LiveMap = () => {
    // Get base signal locations
    const { signals } = useLiveSimulation();
    
    // Get live traffic data from the backend socket
    const { liveTraffic } = useSocket();

    const getSignalColor = (status) => {
        if (status === 'Red') return 'red';
        if (status === 'Yellow') return 'orange';
        return 'green';
    };

    const getDensityColor = (density) => {
        if (density === 'Severe') return '#ef4444'; // red-500
        if (density === 'High') return '#f97316';   // orange-500
        if (density === 'Medium') return '#eab308'; // yellow-500
        return '#22c55e'; // green-500
    };

    return (
        <div className="p-6 h-full flex flex-col">
            <h1 className="text-3xl font-bold mb-4 dark:text-white">Live City Map</h1>
            <div className="flex-grow rounded-xl overflow-hidden shadow-2xl border-4 border-gray-700 relative z-0">
                <MapContainer center={[40.7128, -74.0060]} zoom={13} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                        attribution='&copy; <a href="https://carto.com/">Carto</a>'
                    />
                    {signals.map(signal => {
                        // Find matching live traffic data from WebSocket
                        const liveData = liveTraffic.find(t => t.signal_id === signal.id);
                        
                        // Use live data if available, fallback to local simulation
                        const currentStatus = liveData ? liveData.status : signal.status;
                        const density = liveData ? liveData.density_level : 'Unknown';
                        const vehicleCount = liveData ? liveData.vehicle_count : 0;

                        return (
                            <Marker key={signal.id} position={[signal.lat, signal.lng]}>
                                <Popup>
                                    <div className="p-3 min-w-[150px]">
                                        <h3 className="font-bold text-lg border-b pb-1 mb-2">Signal #{signal.id} - {signal.name}</h3>
                                        <div className="space-y-1">
                                            <p>
                                                <span className="text-gray-500 font-medium">Light: </span> 
                                                <span style={{color: getSignalColor(currentStatus), fontWeight: 'bold'}}>{currentStatus}</span>
                                            </p>
                                            {liveData ? (
                                                <>
                                                    <p>
                                                        <span className="text-gray-500 font-medium">Vehicles: </span> 
                                                        <span className="font-bold">{vehicleCount}</span>
                                                    </p>
                                                    <p>
                                                        <span className="text-gray-500 font-medium">Density: </span> 
                                                        <span style={{color: getDensityColor(density), fontWeight: 'bold'}}>{density}</span>
                                                    </p>
                                                    {liveData.isPeakHour && (
                                                        <p className="mt-2 text-xs bg-red-100 text-red-800 px-2 py-1 rounded inline-block font-bold">
                                                            PEAK HOUR
                                                        </p>
                                                    )}
                                                </>
                                            ) : (
                                                <p className="text-gray-400 italic text-sm mt-2">Waiting for live data...</p>
                                            )}
                                        </div>
                                    </div>
                                </Popup>
                            </Marker>
                        );
                    })}
                </MapContainer>
            </div>
        </div>
    );
};

export default LiveMap;

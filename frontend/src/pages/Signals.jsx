import React from 'react';
import { useLiveSimulation } from '../context/LiveSimulationContext';
import { TrafficCone, Power, Clock, AlertTriangle } from 'lucide-react';

const Signals = () => {
    const { signals, forceSignalChange } = useLiveSimulation();

    const getLightColor = (status, lightType) => {
        if (status === lightType) {
            return status === 'Red' ? 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.8)]' 
                 : status === 'Yellow' ? 'bg-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.8)]' 
                 : 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.8)]';
        }
        return 'bg-gray-800 opacity-30';
    };

    return (
        <div className="animate-in fade-in duration-500">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Signal Control Panel</h1>
                <p className="text-gray-500 dark:text-gray-400">Live feed and manual override for city traffic signals.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {signals.map(signal => (
                    <div key={signal.id} className="bg-white dark:bg-secondary rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 flex flex-col items-center group hover:shadow-md transition-shadow relative overflow-hidden">
                        
                        {/* Status indicators */}
                        <div className="w-full flex justify-between items-start mb-6">
                            <div>
                                <h3 className="font-bold text-gray-900 dark:text-white text-lg">{signal.name}</h3>
                                <p className="text-xs text-gray-500">ID: #{signal.id} | Lat: {signal.lat.toFixed(3)}, Lng: {signal.lng.toFixed(3)}</p>
                            </div>
                            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-500 text-sm font-bold">
                                <Clock className="w-4 h-4" />
                                {signal.timer}s
                            </div>
                        </div>

                        {/* Traffic Light UI */}
                        <div className="bg-gray-900 p-4 rounded-3xl w-24 flex flex-col gap-3 shadow-inner mb-6 relative">
                            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-3xl pointer-events-none"></div>
                            <div className={`w-16 h-16 rounded-full mx-auto transition-all duration-300 ${getLightColor(signal.status, 'Red')}`}></div>
                            <div className={`w-16 h-16 rounded-full mx-auto transition-all duration-300 ${getLightColor(signal.status, 'Yellow')}`}></div>
                            <div className={`w-16 h-16 rounded-full mx-auto transition-all duration-300 ${getLightColor(signal.status, 'Green')}`}></div>
                        </div>

                        {/* AI Status */}
                        <div className="w-full bg-gray-50 dark:bg-slate-800/50 rounded-xl p-4 mb-4 border border-gray-100 dark:border-gray-700">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">AI Optimization</span>
                                <span className="text-xs font-bold text-green-500 bg-green-500/10 px-2 py-0.5 rounded">ACTIVE</span>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                Adaptive timing engaged. Adjusting based on live intersection density.
                            </p>
                        </div>

                        {/* Override Controls */}
                        <div className="w-full grid grid-cols-2 gap-3">
                            <button 
                                onClick={() => forceSignalChange(signal.id, 'Red')}
                                className="flex items-center justify-center gap-2 py-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-colors border border-red-500/20 text-sm font-bold">
                                <TrafficCone className="w-4 h-4" /> Force Stop
                            </button>
                            <button 
                                onClick={() => forceSignalChange(signal.id, 'Green')}
                                className="flex items-center justify-center gap-2 py-2 rounded-lg bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white transition-colors border border-green-500/20 text-sm font-bold">
                                <Power className="w-4 h-4" /> Force Go
                            </button>
                        </div>

                        {signal.status === 'Red' && signal.timer > 20 && (
                            <div className="absolute top-4 right-4 animate-bounce">
                                <div className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded shadow-lg flex items-center gap-1">
                                    <AlertTriangle className="w-3 h-3" /> Queue forming
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Signals;

import React from 'react';
import { useLiveSimulation } from '../context/LiveSimulationContext';
import { Map, Activity, Zap, ShieldCheck } from 'lucide-react';

const Roads = () => {
    const { roads } = useLiveSimulation();

    return (
        <div className="animate-in fade-in duration-500">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
                    <Map className="text-blue-500 w-8 h-8" />
                    Roads Network
                </h1>
                <p className="text-gray-500 dark:text-gray-400">Live arterial congestion monitoring and AI traffic shaping.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {roads.map(road => (
                    <div key={road.id} className="bg-white dark:bg-secondary rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 flex flex-col group overflow-hidden relative">
                        {/* Background indicator for severe congestion */}
                        {road.status === 'Severe' && (
                            <div className="absolute inset-0 bg-red-500/5 dark:bg-red-900/10 animate-pulse pointer-events-none"></div>
                        )}

                        <div className="flex justify-between items-start mb-6 relative z-10">
                            <div>
                                <h3 className="font-bold text-gray-900 dark:text-white text-xl">{road.name}</h3>
                                <p className="text-sm text-gray-500 mt-1">Route ID: {road.id}</p>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                                road.status === 'Flowing' ? 'bg-green-100 text-green-700' :
                                road.status === 'Moderate' ? 'bg-yellow-100 text-yellow-700' :
                                road.status === 'Heavy' ? 'bg-orange-100 text-orange-700' :
                                'bg-red-100 text-red-700 animate-pulse'
                            }`}>
                                {road.status}
                            </div>
                        </div>

                        {/* Congestion Meter */}
                        <div className="mb-6 relative z-10">
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-gray-600 dark:text-gray-400 font-medium">Congestion Level</span>
                                <span className="font-bold text-gray-900 dark:text-white">{road.congestion}%</span>
                            </div>
                            <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-3 overflow-hidden">
                                <div 
                                    className={`h-3 rounded-full transition-all duration-1000 ${
                                        road.congestion < 50 ? 'bg-green-500' :
                                        road.congestion < 75 ? 'bg-yellow-500' :
                                        road.congestion < 90 ? 'bg-orange-500' : 'bg-red-500'
                                    }`}
                                    style={{ width: `${road.congestion}%` }}
                                ></div>
                            </div>
                        </div>

                        {/* AI Action */}
                        <div className="mt-auto bg-gray-50 dark:bg-slate-800/50 rounded-xl p-4 border border-gray-100 dark:border-gray-700 relative z-10">
                            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                                <Zap className="w-3 h-3 text-blue-500" /> Current AI Action
                            </h4>
                            <p className={`text-sm font-medium ${
                                road.aiAction === 'Monitor' ? 'text-gray-700 dark:text-gray-300 flex items-center gap-2' :
                                road.aiAction.includes('Emergency') ? 'text-red-600 dark:text-red-400 font-bold' :
                                'text-blue-600 dark:text-blue-400'
                            }`}>
                                {road.aiAction === 'Monitor' && <Activity className="w-4 h-4 text-gray-400" />}
                                {road.aiAction.includes('Emergency') && <ShieldCheck className="w-4 h-4 text-red-500" />}
                                {road.aiAction}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Roads;

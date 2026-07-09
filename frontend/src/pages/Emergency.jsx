import React from 'react';
import { useLiveSimulation } from '../context/LiveSimulationContext';
import { AlertCircle, Truck, CheckCircle2, Navigation, AlertTriangle, ShieldAlert } from 'lucide-react';

const Emergency = () => {
    const { emergencies, resolveEmergency } = useLiveSimulation();

    return (
        <div className="animate-in fade-in duration-500">
            <div className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
                        <ShieldAlert className="text-red-500 w-8 h-8" />
                        Emergency Response Panel
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">Live crisis management and priority vehicle routing.</p>
                </div>
                <button className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-red-500/30 transition-all flex items-center gap-2 animate-pulse">
                    <AlertTriangle className="w-4 h-4" /> Declare City Emergency
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Active Emergencies List */}
                <div className="lg:col-span-2 space-y-4">
                    <h2 className="text-xl font-bold dark:text-white mb-4">Active Incidents</h2>
                    {emergencies.map(incident => (
                        <div key={incident.id} className={`p-6 rounded-2xl border transition-all ${
                            incident.status === 'Active' 
                                ? incident.severity === 'Critical' 
                                    ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/50' 
                                    : 'bg-orange-50 dark:bg-orange-900/10 border-orange-200 dark:border-orange-900/50'
                                : 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-900/50 opacity-60'
                        }`}>
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className={`p-3 rounded-full text-white ${
                                        incident.status === 'Resolved' ? 'bg-green-500' :
                                        incident.severity === 'Critical' ? 'bg-red-500 animate-pulse' : 'bg-orange-500'
                                    }`}>
                                        {incident.type === 'Ambulance Routing' ? <Truck className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                                    </div>
                                    <div>
                                        <h3 className={`text-xl font-bold ${incident.status === 'Resolved' ? 'text-green-700 dark:text-green-400' : 'text-gray-900 dark:text-white'}`}>
                                            {incident.type}
                                        </h3>
                                        <p className="text-gray-600 dark:text-gray-400 text-sm">{incident.location} • Logged {incident.time}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 ${
                                        incident.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                                        incident.severity === 'Critical' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                                    }`}>
                                        {incident.status === 'Active' ? incident.severity : 'Resolved'}
                                    </span>
                                </div>
                            </div>
                            
                            {incident.status === 'Active' && (
                                <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/5 flex gap-3">
                                    <button className="flex-1 bg-white dark:bg-slate-800 text-gray-900 dark:text-white py-2 rounded-lg text-sm font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                                        <Navigation className="w-4 h-4 text-blue-500" /> View AI Route Plan
                                    </button>
                                    <button 
                                        onClick={() => resolveEmergency(incident.id)}
                                        className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg text-sm font-bold shadow-md transition-colors flex items-center justify-center gap-2">
                                        <CheckCircle2 className="w-4 h-4" /> Mark Resolved
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}

                    {emergencies.filter(e => e.status === 'Active').length === 0 && (
                        <div className="p-12 text-center bg-green-50/50 dark:bg-green-900/5 rounded-2xl border border-green-100 dark:border-green-900/20">
                            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4 opacity-50" />
                            <h3 className="text-xl font-bold text-green-700 dark:text-green-500 mb-2">All Clear</h3>
                            <p className="text-green-600/70 dark:text-green-400/70">No active emergencies in the city network.</p>
                        </div>
                    )}
                </div>

                {/* AI Suggestions / Logs */}
                <div className="bg-white dark:bg-secondary rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 h-fit">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                        AI Dispatch Logs
                    </h3>
                    <div className="space-y-4">
                        {[
                            { time: 'Just now', log: 'Cleared signals #4 to #12 for E-101.' },
                            { time: '2m ago', log: 'E-101 registered. Calculating optimal hospital route.' },
                            { time: '5m ago', log: 'E-102 registered. Rerouting civilian traffic off Expressway East.' },
                            { time: '12m ago', log: 'System health check nominal.' }
                        ].map((log, i) => (
                            <div key={i} className="pl-4 border-l-2 border-gray-100 dark:border-gray-800 relative">
                                <div className="absolute w-2 h-2 bg-gray-300 dark:bg-gray-600 rounded-full -left-[5px] top-1"></div>
                                <p className="text-xs text-gray-400 mb-1">{log.time}</p>
                                <p className="text-sm text-gray-700 dark:text-gray-300">{log.log}</p>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Emergency;

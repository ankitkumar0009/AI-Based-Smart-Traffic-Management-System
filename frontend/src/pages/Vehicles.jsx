import React, { useState } from 'react';
import { useLiveSimulation } from '../context/LiveSimulationContext';
import { Car, Truck, Search, Filter, AlertTriangle, CheckCircle2, Clock, MoreVertical } from 'lucide-react';

const Vehicles = () => {
    const { vehicles } = useLiveSimulation();
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState('All');

    const stats = [
        { title: 'Total Active Vehicles', value: vehicles.length.toString(), change: '+5.2%', icon: Car, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { title: 'Commercial Trucks', value: vehicles.filter(v => v.type === 'Truck' || v.type === 'Van').length.toString(), change: '-1.4%', icon: Truck, color: 'text-purple-500', bg: 'bg-purple-500/10' },
        { title: 'Speed Violations', value: vehicles.filter(v => v.status === 'Speeding').length.toString(), change: '+12%', icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10' },
        { title: 'Avg. Speed', value: `${Math.round(vehicles.reduce((acc, v) => acc + v.speed, 0) / (vehicles.length || 1))} km/h`, change: '+2 km/h', icon: Clock, color: 'text-green-500', bg: 'bg-green-500/10' },
    ];



    const filteredVehicles = vehicles.filter(v => 
        (filter === 'All' || 
         (filter === 'Violations' && v.status === 'Speeding') ||
         (filter === 'Commercial' && (v.type === 'Truck' || v.type === 'Bus' || v.type === 'Van'))) &&
        (v.license.toLowerCase().includes(searchTerm.toLowerCase()) || v.id.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="animate-in fade-in duration-500">
            <div className="mb-8 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Vehicles Management</h1>
                    <p className="text-gray-500 dark:text-gray-400">Track, analyze, and manage city-wide vehicle movement in real-time.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-white dark:bg-secondary border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                        Export Data
                    </button>
                    <button className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/30">
                        Add Vehicle Registry
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map((stat, idx) => (
                    <div key={idx} className="bg-white dark:bg-secondary p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 group hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                                <stat.icon className="w-6 h-6" />
                            </div>
                            <span className={`text-sm font-medium ${stat.change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
                                {stat.change}
                            </span>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{stat.value}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{stat.title}</p>
                    </div>
                ))}
            </div>

            {/* Main Content Area */}
            <div className="bg-white dark:bg-secondary rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                {/* Controls */}
                <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search by License Plate or ID..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm text-gray-900 dark:text-white transition-all"
                        />
                    </div>
                    
                    <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
                        <Filter className="w-5 h-5 text-gray-400 hidden md:block" />
                        {['All', 'Violations', 'Commercial'].map(f => (
                            <button 
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${filter === f ? 'bg-primary text-white shadow-md shadow-blue-500/20' : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700'}`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 dark:bg-slate-800/20 text-gray-500 dark:text-gray-400 text-sm">
                                <th className="p-4 font-medium pl-6">Vehicle ID</th>
                                <th className="p-4 font-medium">License Plate</th>
                                <th className="p-4 font-medium">Type</th>
                                <th className="p-4 font-medium">Current Speed</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium">Last Location</th>
                                <th className="p-4 font-medium pr-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
                            {filteredVehicles.map((vehicle, idx) => (
                                <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                                    <td className="p-4 pl-6 text-gray-900 dark:text-white font-medium">{vehicle.id}</td>
                                    <td className="p-4">
                                        <div className="inline-block px-2.5 py-1 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-800 dark:text-gray-200 font-mono text-xs tracking-wider shadow-sm">
                                            {vehicle.license}
                                        </div>
                                    </td>
                                    <td className="p-4 text-gray-600 dark:text-gray-400">{vehicle.type}</td>
                                    <td className="p-4 text-gray-900 dark:text-white font-medium">{vehicle.speed} km/h</td>
                                    <td className="p-4">
                                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                                            vehicle.status === 'Normal' ? 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20' :
                                            vehicle.status === 'Speeding' ? 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20 animate-pulse' :
                                            vehicle.status === 'Stopped' ? 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20' :
                                            'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20'
                                        }`}>
                                            {vehicle.status === 'Normal' && <CheckCircle2 className="w-3.5 h-3.5" />}
                                            {vehicle.status === 'Speeding' && <AlertTriangle className="w-3.5 h-3.5" />}
                                            {vehicle.status === 'Delayed' && <Clock className="w-3.5 h-3.5" />}
                                            {vehicle.status === 'Stopped' && <div className="w-1.5 h-1.5 rounded-full bg-gray-500 mr-1" />}
                                            {vehicle.status}
                                        </div>
                                    </td>
                                    <td className="p-4 text-gray-600 dark:text-gray-400">
                                        <div className="truncate max-w-[200px] text-gray-900 dark:text-gray-300">{vehicle.location}</div>
                                        <div className="text-xs text-gray-400 mt-1">{vehicle.time}</div>
                                    </td>
                                    <td className="p-4 pr-6 text-right">
                                        <button className="p-2 text-gray-400 hover:text-primary hover:bg-blue-50 dark:hover:bg-slate-800 rounded-lg transition-colors">
                                            <MoreVertical className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    
                    {filteredVehicles.length === 0 && (
                        <div className="p-16 text-center flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                            <div className="bg-gray-100 dark:bg-slate-800 p-4 rounded-full mb-4">
                                <Search className="w-8 h-8 opacity-40" />
                            </div>
                            <p className="text-lg font-medium text-gray-900 dark:text-white mb-1">No vehicles found</p>
                            <p className="text-sm">Try adjusting your filters or search term.</p>
                        </div>
                    )}
                </div>
                
                {/* Pagination (Visual only for now) */}
                <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center text-sm text-gray-500 dark:text-gray-400">
                    <div>Showing <span className="font-medium text-gray-900 dark:text-white">{filteredVehicles.length}</span> results</div>
                    <div className="flex gap-1">
                        <button className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50">Prev</button>
                        <button className="px-3 py-1.5 rounded-lg bg-primary text-white shadow-sm transition-colors">1</button>
                        <button className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">2</button>
                        <button className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Vehicles;

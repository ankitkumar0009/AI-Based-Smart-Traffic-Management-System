import React, { useEffect, useState } from 'react';
import axios from 'axios';
import DashboardStats from '../components/DashboardStats';
import DashboardCharts from '../components/DashboardCharts';
import { useSocket } from '../context/SocketContext';
import { AlertTriangle, Zap, TrendingUp, Radio } from 'lucide-react';

const Dashboard = () => {
    const { liveTraffic, emergencies, signalUpdates } = useSocket();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}`/api/analytics');
                setStats(res.data);
            } catch (error) {
                console.error('Failed to fetch stats', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
        const interval = setInterval(fetchStats, 10000);
        return () => clearInterval(interval);
    }, []);

    const getRecentAnomalies = () => {
        return liveTraffic.filter(t => {
            const level = { 'Low': 0, 'Medium': 1, 'High': 2, 'Severe': 3 };
            return (level[t.density_level] || 0) >= 2;
        }).slice(0, 3);
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <div className="text-xl font-bold text-gradient">Loading AI Analytics...</div>
            </div>
        );
    }

    const recentAnomalies = getRecentAnomalies();

    return (
        <div className="animate-fade-in-up">
            <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2 tracking-tight">
                        Command <span className="text-gradient">Center</span>
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">AI-Powered Real-time Traffic Intelligence Network</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-5 py-2.5 glass-panel rounded-xl text-sm font-semibold hover:bg-white/80 dark:hover:bg-slate-800/80 transition-all hover:-translate-y-0.5 shadow-sm">
                        Generate Report
                    </button>
                    <button className="px-5 py-2.5 bg-gradient-to-r from-primary to-accent text-white rounded-xl text-sm font-bold hover:shadow-glow transition-all hover:-translate-y-0.5 flex items-center gap-2">
                        <Zap size={16} className="animate-pulse" /> AI Optimize Routes
                    </button>
                </div>
            </div>

            <DashboardStats stats={stats} />
            
            <DashboardCharts liveData={liveTraffic} />
            
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Live Traffic Status */}
                <div className="lg:col-span-2 glass-panel p-6 sm:p-8 rounded-3xl overflow-hidden relative group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-primary/20 transition-all duration-700"></div>
                    
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg text-primary">
                            <Radio className="w-5 h-5 animate-pulse" />
                        </div>
                        Live Traffic Status
                    </h3>
                    
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                        {liveTraffic.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-10 opacity-50">
                                <Radio className="w-8 h-8 mb-2 animate-bounce text-gray-400" />
                                <p className="text-sm font-medium">Waiting for telemetry data...</p>
                            </div>
                        ) : (
                            liveTraffic.slice(0, 8).map((traffic, idx) => (
                                <div key={idx} className="p-4 rounded-2xl bg-white/50 dark:bg-slate-800/50 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-colors border border-white/40 dark:border-white/5 shadow-sm group/item">
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center font-bold text-gray-700 dark:text-gray-300 shadow-inner">
                                                {traffic.signal_id}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-gray-900 dark:text-white">Signal #{traffic.signal_id}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{traffic.vehicle_count} vehicles detected</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${
                                                traffic.density_level === 'Severe' ? 'bg-accent/20 text-accent border border-accent/20' :
                                                traffic.density_level === 'High' ? 'bg-orange-500/20 text-orange-500 border border-orange-500/20' :
                                                traffic.density_level === 'Medium' ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/20' :
                                                'bg-emerald-500/20 text-emerald-500 border border-emerald-500/20'
                                            }`}>
                                                {traffic.status}
                                            </span>
                                            <span className={`text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wider ${
                                                traffic.density_level === 'Severe' ? 'bg-accent/10 text-accent' :
                                                traffic.density_level === 'High' ? 'bg-orange-500/10 text-orange-500' :
                                                traffic.density_level === 'Medium' ? 'bg-yellow-500/10 text-yellow-500' :
                                                'bg-emerald-500/10 text-emerald-500'
                                            }`}>
                                                {traffic.density_level}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
                
                {/* AI Alerts & Emergencies Feed */}
                <div className="glass-panel p-6 sm:p-8 rounded-3xl overflow-hidden flex flex-col relative group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-accent/20 transition-all duration-700"></div>

                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
                        <div className="p-2 bg-accent/10 rounded-lg text-accent">
                            <AlertTriangle className="w-5 h-5 animate-pulse" />
                        </div>
                        AI Live Feed
                    </h3>
                    
                    <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                        {/* Emergency Alerts */}
                        {emergencies.map((emergency, idx) => (
                            <div key={`emergency-${idx}`} className="p-4 rounded-2xl bg-gradient-to-br from-accent/5 to-accent/10 border border-accent/20 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-accent bg-accent/10 px-2 py-1 rounded-md">EMERGENCY</span>
                                    <span className="text-xs text-gray-500 font-medium">{emergency.vehicle_type}</span>
                                </div>
                                <p className="text-sm text-gray-900 dark:text-white font-bold">{emergency.vehicle_type} routing activated</p>
                                <p className="text-xs text-accent mt-1 font-medium flex items-center gap-1">
                                    <Zap size={12} /> ETA: {emergency.estimatedTime}
                                </p>
                            </div>
                        ))}

                        {/* Traffic Anomalies */}
                        {recentAnomalies.map((anomaly, idx) => (
                            <div key={`anomaly-${idx}`} className="p-4 rounded-2xl bg-orange-500/5 border border-orange-500/20 hover:border-orange-500/40 transition-colors">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-500 bg-orange-500/10 px-2 py-1 rounded-md">ALERT</span>
                                    <span className="text-xs text-gray-500 font-medium">Signal #{anomaly.signal_id}</span>
                                </div>
                                <p className="text-sm text-gray-900 dark:text-white font-bold">{anomaly.density_level} congestion detected</p>
                            </div>
                        ))}

                        {/* Normal Status Messages */}
                        {emergencies.length === 0 && recentAnomalies.length === 0 && (
                            [
                                { type: 'optimization', msg: 'Signal timings optimized across 5 intersections.', time: 'Just now', icon: <TrendingUp size={14}/>, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
                                { type: 'system', msg: 'Traffic flow optimal. All systems operational.', time: '2 mins ago', icon: <Radio size={14}/>, color: 'text-primary', bg: 'bg-primary/10' },
                                { type: 'ai vision', msg: 'AI monitoring active on 15 major roads.', time: '5 mins ago', icon: <Zap size={14}/>, color: 'text-purple-500', bg: 'bg-purple-500/10' },
                            ].map((alert, idx) => (
                                <div key={idx} className="p-4 rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-white/20 dark:border-white/5 hover:bg-white/60 dark:hover:bg-slate-800/60 transition-colors">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className={`text-[10px] font-extrabold uppercase tracking-widest ${alert.color} ${alert.bg} px-2 py-1 rounded-md flex items-center gap-1`}>
                                            {alert.icon} {alert.type}
                                        </span>
                                        <span className="text-xs text-gray-400 font-medium">{alert.time}</span>
                                    </div>
                                    <p className="text-sm text-gray-800 dark:text-gray-200 font-medium">{alert.msg}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

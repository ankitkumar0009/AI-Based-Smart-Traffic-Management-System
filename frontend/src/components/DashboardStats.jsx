import React from 'react';
import { 
    Car, TrafficCone, AlertOctagon, Activity, Navigation, Zap
} from 'lucide-react';

const StatCard = ({ title, value, subtitle, icon, colorClass }) => (
    <div className="bg-white dark:bg-secondary p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex items-center justify-between hover:shadow-md transition-shadow">
        <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-1">{title}</p>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">{value}</h3>
            {subtitle && <p className={`text-xs font-medium ${subtitle.color}`}>{subtitle.text}</p>}
        </div>
        <div className={`w-14 h-14 rounded-full flex items-center justify-center ${colorClass}`}>
            {icon}
        </div>
    </div>
);

const DashboardStats = () => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
            <StatCard 
                title="Total Vehicles" 
                value="24,592" 
                subtitle={{ text: "+12% from yesterday", color: "text-green-500" }}
                icon={<Car size={28} className="text-blue-600" />}
                colorClass="bg-blue-100 dark:bg-blue-900/30"
            />
            <StatCard 
                title="Active Signals" 
                value="1,204" 
                subtitle={{ text: "98% operational", color: "text-green-500" }}
                icon={<TrafficCone size={28} className="text-emerald-600" />}
                colorClass="bg-emerald-100 dark:bg-emerald-900/30"
            />
            <StatCard 
                title="Avg Speed" 
                value="42 km/h" 
                subtitle={{ text: "-2 km/h from avg", color: "text-orange-500" }}
                icon={<Activity size={28} className="text-indigo-600" />}
                colorClass="bg-indigo-100 dark:bg-indigo-900/30"
            />
            <StatCard 
                title="Accidents Today" 
                value="3" 
                subtitle={{ text: "2 resolved, 1 active", color: "text-red-500" }}
                icon={<AlertOctagon size={28} className="text-red-600" />}
                colorClass="bg-red-100 dark:bg-red-900/30"
            />
            <StatCard 
                title="Emergency Active" 
                value="5" 
                subtitle={{ text: "Priority routes cleared", color: "text-purple-500" }}
                icon={<Zap size={28} className="text-purple-600" />}
                colorClass="bg-purple-100 dark:bg-purple-900/30"
            />
            <StatCard 
                title="AI Prediction" 
                value="High" 
                subtitle={{ text: "Next 2 hrs traffic", color: "text-orange-500" }}
                icon={<Navigation size={28} className="text-orange-600" />}
                colorClass="bg-orange-100 dark:bg-orange-900/30"
            />
        </div>
    );
};

export default DashboardStats;

import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Car, Map, TrafficCone, AlertTriangle, 
  BarChart3, Settings, UserCircle, LogOut, RadioTower
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { logout } = useAuth();
  
  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Vehicles', path: '/vehicles', icon: <Car size={20} /> },
    { name: 'Roads Network', path: '/roads', icon: <Map size={20} /> },
    { name: 'Signals Panel', path: '/signals', icon: <TrafficCone size={20} /> },
    { name: 'Live Traffic', path: '/traffic', icon: <RadioTower size={20} /> },
    { name: 'Emergency', path: '/emergency', icon: <AlertTriangle size={20} /> },
    { name: 'Analytics', path: '/analytics', icon: <BarChart3 size={20} /> },
  ];

  return (
    <div className="w-64 bg-white/60 dark:bg-secondary/60 backdrop-blur-xl border-r border-gray-200/50 dark:border-white/10 flex flex-col transition-colors duration-300 relative z-50 shadow-glass">
      <div className="h-16 flex items-center px-6 border-b border-gray-200/50 dark:border-white/10">
        <div className="flex items-center gap-2 text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent font-extrabold text-2xl tracking-tight">
          <RadioTower className="text-primary animate-pulse" />
          <span>Traffic.AI</span>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-1.5 px-3">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 ${
                isActive 
                  ? 'bg-gradient-to-r from-primary to-primary-light text-white shadow-glow translate-x-1' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100/80 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white hover:translate-x-1'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`${isActive ? 'text-white' : 'text-gray-500 dark:text-gray-400 group-hover:text-primary transition-colors'}`}>
                  {item.icon}
                </div>
                <span className="font-medium">{item.name}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>

      <div className="p-4 border-t border-gray-200/50 dark:border-white/10">
        <button 
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-2xl text-accent hover:bg-accent/10 dark:hover:bg-accent/20 transition-all duration-300 group"
        >
          <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

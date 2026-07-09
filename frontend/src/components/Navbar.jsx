import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, Bell, Search } from 'lucide-react';

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <header className="h-16 glass flex items-center justify-between px-6 sticky top-0 z-40 transition-colors duration-300 shadow-sm border-b border-gray-200/50 dark:border-white/10">
      
      {/* Search Bar */}
      <div className="flex items-center bg-gray-100/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-full px-4 py-2 w-96 border border-transparent focus-within:border-primary/50 focus-within:bg-white dark:focus-within:bg-slate-800 focus-within:shadow-glow transition-all duration-300">
        <Search size={18} className="text-gray-500 dark:text-gray-400 mr-2" />
        <input 
          type="text" 
          placeholder="Search vehicles, roads, signals..." 
          className="bg-transparent border-none outline-none w-full text-sm text-gray-700 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400"
        />
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleTheme} 
          className="p-2.5 rounded-full hover:bg-gray-100 dark:hover:bg-slate-700/50 text-gray-600 dark:text-gray-300 transition-all hover:scale-110 active:scale-95"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        
        <button className="p-2.5 rounded-full hover:bg-gray-100 dark:hover:bg-slate-700/50 text-gray-600 dark:text-gray-300 transition-all hover:scale-110 active:scale-95 relative group">
          <Bell size={20} className="group-hover:animate-pulse-slow" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full border border-white dark:border-secondary"></span>
        </button>

        <div className="h-8 w-px bg-gray-200 dark:bg-gray-700 mx-2"></div>

        <div className="flex items-center gap-3 cursor-pointer group">
          <div className="text-right hidden md:block group-hover:opacity-80 transition-opacity">
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{user?.name || 'Admin User'}</p>
            <p className="text-xs text-primary font-medium">{user?.role || 'Admin'}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-accent text-white flex items-center justify-center font-bold shadow-lg shadow-primary/30 group-hover:scale-105 transition-transform border-2 border-white dark:border-secondary">
            {user?.name ? user.name.charAt(0) : 'A'}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

import React from 'react';
import { Bell, Shield, Smartphone, Globe, Sliders } from 'lucide-react';

const Settings = () => {
  return (
    <div className="animate-fade-in-up">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">System Settings</h1>
        <p className="text-gray-500 dark:text-gray-400">Configure global platform preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings Navigation */}
        <div className="col-span-1 space-y-2">
          {[
            { id: 'general', label: 'General', icon: <Sliders className="w-5 h-5" />, active: true },
            { id: 'notifications', label: 'Notifications', icon: <Bell className="w-5 h-5" />, active: false },
            { id: 'security', label: 'Security', icon: <Shield className="w-5 h-5" />, active: false },
            { id: 'devices', label: 'Devices', icon: <Smartphone className="w-5 h-5" />, active: false },
            { id: 'api', label: 'API Access', icon: <Globe className="w-5 h-5" />, active: false },
          ].map((item) => (
            <button
              key={item.id}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                item.active 
                  ? 'bg-primary text-white shadow-glow' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-white dark:hover:bg-secondary hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {item.icon}
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Settings Content */}
        <div className="col-span-3">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/20 dark:border-white/5">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">General Preferences</h2>
            
            <div className="space-y-6">
              {/* Option 1 */}
              <div className="flex items-center justify-between pb-6 border-b border-gray-100 dark:border-gray-800">
                <div>
                  <h4 className="text-base font-semibold text-gray-900 dark:text-white">Auto-Optimization</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Automatically adjust traffic signals based on AI predictions.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 dark:peer-focus:ring-primary/30 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
                </label>
              </div>

              {/* Option 2 */}
              <div className="flex items-center justify-between pb-6 border-b border-gray-100 dark:border-gray-800">
                <div>
                  <h4 className="text-base font-semibold text-gray-900 dark:text-white">Emergency Preemption</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Allow emergency vehicles to override signals automatically.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              {/* Option 3 */}
              <div className="flex items-center justify-between pb-6 border-b border-gray-100 dark:border-gray-800">
                <div>
                  <h4 className="text-base font-semibold text-gray-900 dark:text-white">Data Retention Policy</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">How long to store detailed traffic logs.</p>
                </div>
                <select className="bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-primary focus:border-primary block p-2.5 outline-none">
                  <option>30 Days</option>
                  <option>90 Days</option>
                  <option>1 Year</option>
                  <option>Indefinitely</option>
                </select>
              </div>

              <div className="flex justify-end pt-4">
                <button type="button" className="px-6 py-2.5 bg-gradient-to-r from-primary to-accent text-white font-medium rounded-xl shadow-lg hover:shadow-primary/30 transition-all hover:-translate-y-0.5">
                  Save Preferences
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;

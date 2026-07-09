import React from 'react';
import { User, Mail, Shield, Key } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="animate-fade-in-up">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">User Profile</h1>
        <p className="text-gray-500 dark:text-gray-400">Manage your account details and security</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="glass-panel p-6 rounded-3xl col-span-1 border border-white/20 dark:border-white/5">
          <div className="flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-primary to-accent text-white flex items-center justify-center text-3xl font-bold shadow-glow mb-4">
              {user?.name ? user.name.charAt(0) : 'A'}
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user?.name || 'Admin User'}</h2>
            <p className="text-primary font-medium">{user?.role || 'Administrator'}</p>
          </div>
          
          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
              <Mail className="w-5 h-5 text-gray-400" />
              <span>{user?.email || 'admin@traffic.ai'}</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
              <Shield className="w-5 h-5 text-gray-400" />
              <span>{user?.role || 'Admin'} Access</span>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="glass-panel p-6 rounded-3xl col-span-2 border border-white/20 dark:border-white/5">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Personal Information</h3>
          <form className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                <input type="text" defaultValue={user?.name || 'Admin User'} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-secondary text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                <input type="email" defaultValue={user?.email || 'admin@traffic.ai'} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-secondary text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:outline-none transition-all" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bio</label>
              <textarea rows="4" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-secondary text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:outline-none transition-all" defaultValue="System Administrator for Traffic.AI Command Center."></textarea>
            </div>
            <div className="flex justify-end pt-4">
              <button type="button" className="px-6 py-2.5 bg-gradient-to-r from-primary to-accent text-white font-medium rounded-xl shadow-lg hover:shadow-primary/30 transition-all hover:-translate-y-0.5">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;

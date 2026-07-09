import React from 'react';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
    const { user } = useAuth();

    if (user?.role !== 'Admin') {
        return <div className="p-8 text-red-500 text-2xl">Access Denied: Admin Only</div>;
    }

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold mb-6 dark:text-white">Admin Control Center</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                    <h2 className="text-xl font-bold mb-2 dark:text-white">User Management</h2>
                    <p className="text-gray-500 dark:text-gray-400">Manage Operators, Police, and Users. Handle locked accounts.</p>
                </div>
                
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                    <h2 className="text-xl font-bold mb-2 dark:text-white">Camera Management</h2>
                    <p className="text-gray-500 dark:text-gray-400">Add, configure, and monitor AI Camera streams.</p>
                </div>
                
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                    <h2 className="text-xl font-bold mb-2 dark:text-white">System Logs</h2>
                    <p className="text-gray-500 dark:text-gray-400">View audit logs, error logs, and login history.</p>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                    <h2 className="text-xl font-bold mb-2 dark:text-white">DSA Settings</h2>
                    <p className="text-gray-500 dark:text-gray-400">Configure Graph heuristics, A* weights, and BFS depth limits.</p>
                </div>
                
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                    <h2 className="text-xl font-bold mb-2 dark:text-white">Global Settings</h2>
                    <p className="text-gray-500 dark:text-gray-400">Manage database connections, AWS configs, and API limits.</p>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;

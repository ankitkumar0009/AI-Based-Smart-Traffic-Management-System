import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const AIPredictions = () => {
    const [anomalies, setAnomalies] = useState([]);

    useEffect(() => {
        // Fetch anomalies
        axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}`/api/traffic/anomalies', {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        })
        .then(res => setAnomalies(res.data.anomalies))
        .catch(console.error);
    }, []);

    const forecastData = {
        labels: ['14:00', '15:00', '16:00', '17:00 (Peak)', '18:00', '19:00'],
        datasets: [
            {
                fill: true,
                label: 'Predicted Traffic Density %',
                data: [45, 55, 75, 95, 80, 50],
                borderColor: 'rgba(239, 68, 68, 1)',
                backgroundColor: 'rgba(239, 68, 68, 0.2)',
                tension: 0.4
            }
        ]
    };

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold mb-6 dark:text-white">AI Prediction Center</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border-t-4 border-purple-500">
                    <h2 className="text-xl font-bold mb-4 dark:text-white">Congestion Forecast</h2>
                    <div className="h-64">
                        <Line data={forecastData} options={{ maintainAspectRatio: false }} />
                    </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border-t-4 border-yellow-500">
                    <h2 className="text-xl font-bold mb-4 dark:text-white">Live Anomalies Detected (BFS Algorithm)</h2>
                    {anomalies.length > 0 ? (
                        <ul className="space-y-4">
                            {anomalies.map((node, i) => (
                                <li key={i} className="flex items-center p-4 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 rounded-lg">
                                    <span className="font-bold mr-2">Anomaly at Intersection #{node}:</span> 
                                    Unexpected congestion buildup spreading to connected roads.
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="flex items-center justify-center h-48 text-gray-500 dark:text-gray-400">
                            No anomalies detected currently.
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                <h2 className="text-xl font-bold mb-4 dark:text-white">Active AI Modules</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="font-semibold dark:text-white">Accident Probability</h3>
                            <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">Active</span>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Monitoring high-risk zones using historical data and current weather.</p>
                    </div>
                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="font-semibold dark:text-white">Emergency Routing</h3>
                            <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">Active</span>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">A* Algorithm pre-calculating paths for registered emergency vehicles.</p>
                    </div>
                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="font-semibold dark:text-white">Signal Optimization</h3>
                            <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">Active</span>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Dynamic Programming model balancing wait times across grid.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIPredictions;

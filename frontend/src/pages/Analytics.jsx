import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const Analytics = () => {
    const [data, setData] = useState(null);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}`/api/analytics');
                setData(res.data);
            } catch (error) {
                console.error("Error fetching analytics", error);
            }
        };
        fetchAnalytics();
    }, []);

    if (!data) return <div className="p-8 dark:text-white">Loading Analytics...</div>;

    const hourlyTrafficData = {
        labels: ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00'],
        datasets: [
            {
                label: 'Vehicles per Hour',
                data: [120, 190, 300, 250, 200, 150, 220],
                borderColor: 'rgba(59, 130, 246, 1)',
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                tension: 0.4
            }
        ]
    };

    const categoryData = {
        labels: ['Sedan', 'SUV', 'Truck', 'Bike', 'Bus'],
        datasets: [
            {
                label: 'Vehicle Categories',
                data: [300, 150, 50, 80, 20],
                backgroundColor: [
                    'rgba(255, 99, 132, 0.6)',
                    'rgba(54, 162, 235, 0.6)',
                    'rgba(255, 206, 86, 0.6)',
                    'rgba(75, 192, 192, 0.6)',
                    'rgba(153, 102, 255, 0.6)',
                ]
            }
        ]
    };

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold mb-6 dark:text-white">Advanced Analytics</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border-l-4 border-blue-500 hover:shadow-2xl transition duration-300">
                    <h3 className="text-gray-500 dark:text-gray-400 text-sm font-semibold uppercase tracking-wider">Total Vehicles Today</h3>
                    <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">{data.totalVehicles}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border-l-4 border-green-500 hover:shadow-2xl transition duration-300">
                    <h3 className="text-gray-500 dark:text-gray-400 text-sm font-semibold uppercase tracking-wider">Active Signals</h3>
                    <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">{data.activeSignals}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border-l-4 border-red-500 hover:shadow-2xl transition duration-300">
                    <h3 className="text-gray-500 dark:text-gray-400 text-sm font-semibold uppercase tracking-wider">Accidents Today</h3>
                    <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">{data.accidentsToday}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border-l-4 border-purple-500 hover:shadow-2xl transition duration-300">
                    <h3 className="text-gray-500 dark:text-gray-400 text-sm font-semibold uppercase tracking-wider">Average Speed (km/h)</h3>
                    <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">{data.averageSpeed}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                    <h2 className="text-xl font-bold mb-4 dark:text-white">Hourly Traffic Flow</h2>
                    <Line data={hourlyTrafficData} />
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                    <h2 className="text-xl font-bold mb-4 dark:text-white">Vehicle Categories</h2>
                    <Bar data={categoryData} />
                </div>
            </div>
        </div>
    );
};

export default Analytics;

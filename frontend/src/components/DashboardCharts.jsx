import React from 'react';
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
  Filler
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
  Legend,
  Filler
);

export const DashboardCharts = () => {
    
    // Theme colors (adjust as needed for dark/light)
    const textColor = '#94a3b8'; // slate-400
    const gridColor = '#334155'; // slate-700
    
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: { color: textColor }
            }
        },
        scales: {
            x: {
                ticks: { color: textColor },
                grid: { color: 'rgba(51, 65, 85, 0.2)' }
            },
            y: {
                ticks: { color: textColor },
                grid: { color: 'rgba(51, 65, 85, 0.2)' }
            }
        }
    };

    const trafficData = {
        labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'],
        datasets: [
            {
                fill: true,
                label: 'Traffic Volume',
                data: [1200, 800, 5600, 4800, 6200, 3100, 1500],
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                tension: 0.4,
            }
        ]
    };

    const incidentData = {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
            {
                label: 'Accidents',
                data: [12, 19, 3, 5, 2, 3, 10],
                backgroundColor: '#ef4444',
                borderRadius: 4,
            },
            {
                label: 'Congestions',
                data: [45, 60, 20, 30, 15, 25, 40],
                backgroundColor: '#f59e0b',
                borderRadius: 4,
            }
        ]
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-secondary p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Traffic Volume Trends (24h)</h3>
                <div className="h-72">
                    <Line options={commonOptions} data={trafficData} />
                </div>
            </div>

            <div className="bg-white dark:bg-secondary p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Weekly Incidents</h3>
                <div className="h-72">
                    <Bar options={commonOptions} data={incidentData} />
                </div>
            </div>
        </div>
    );
};

export default DashboardCharts;

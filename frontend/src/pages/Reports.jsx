import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const Reports = () => {
    const handleDownload = async (format) => {
        try {
            toast.info(`Generating ${format.toUpperCase()} report...`);
            
            const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}`/api/analytics/export?format=${format}`, {
                responseType: 'blob', // Important for file downloads
            });
            
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            
            const extension = format === 'excel' ? 'xlsx' : format;
            link.setAttribute('download', `TrafficReport.${extension}`);
            
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            
            toast.success(`Successfully downloaded ${format.toUpperCase()} report!`);
        } catch (error) {
            console.error(error);
            toast.error(`Failed to download ${format.toUpperCase()} report.`);
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold mb-6 dark:text-white">Reports & Exports</h1>
            <p className="mb-8 text-gray-600 dark:text-gray-300">Generate and download comprehensive traffic history, anomalies, and active alerts data in your preferred format.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg flex flex-col items-center justify-center border-t-4 border-red-500">
                    <h2 className="text-2xl font-bold mb-4 dark:text-white">PDF Report</h2>
                    <p className="text-center text-gray-500 dark:text-gray-400 mb-6">Ideal for printing and executive summaries.</p>
                    <button 
                        onClick={() => handleDownload('pdf')}
                        className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-6 rounded-full transition w-full"
                    >
                        Download PDF
                    </button>
                </div>
                
                <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg flex flex-col items-center justify-center border-t-4 border-green-500">
                    <h2 className="text-2xl font-bold mb-4 dark:text-white">Excel Report</h2>
                    <p className="text-center text-gray-500 dark:text-gray-400 mb-6">Detailed spreadsheet for data analysis.</p>
                    <button 
                        onClick={() => handleDownload('excel')}
                        className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-6 rounded-full transition w-full"
                    >
                        Download Excel
                    </button>
                </div>

                <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg flex flex-col items-center justify-center border-t-4 border-blue-500">
                    <h2 className="text-2xl font-bold mb-4 dark:text-white">CSV Data</h2>
                    <p className="text-center text-gray-500 dark:text-gray-400 mb-6">Raw data for importing into other tools.</p>
                    <button 
                        onClick={() => handleDownload('csv')}
                        className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded-full transition w-full"
                    >
                        Download CSV
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Reports;

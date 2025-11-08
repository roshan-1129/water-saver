import React, { useState, useMemo, useRef } from 'react';
import { MOCK_HISTORICAL_USAGE_DATA } from '../constants';
import { HistoricalUsageData } from '../types';
import { DownloadIcon } from './icons';
import UsageChart from './UsageChart';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

type FilterPeriod = '7d' | '1m' | '6m' | '1y' | 'all';

const Reports: React.FC = () => {
    const [filter, setFilter] = useState<FilterPeriod>('1m');
    const [isDownloading, setIsDownloading] = useState(false);
    const reportRef = useRef<HTMLDivElement>(null);

    const filteredData = useMemo(() => {
        const now = new Date();
        let startDate = new Date();

        switch (filter) {
            case '7d':
                startDate.setDate(now.getDate() - 7);
                break;
            case '1m':
                startDate.setMonth(now.getMonth() - 1);
                break;
            case '6m':
                startDate.setMonth(now.getMonth() - 6);
                break;
            case '1y':
                startDate.setFullYear(now.getFullYear() - 1);
                break;
            case 'all':
                return MOCK_HISTORICAL_USAGE_DATA;
        }

        return MOCK_HISTORICAL_USAGE_DATA.filter(d => new Date(d.date) >= startDate);
    }, [filter]);

    const summaryStats = useMemo(() => {
        if (filteredData.length === 0) {
            return { totalUsage: 0, totalLeaks: 0, averageUsage: 0, totalSaved: 0, carbonSaved: '0.00' };
        }
        const totalUsage = filteredData.reduce((acc, d) => acc + d.usage, 0);
        const totalLeaks = filteredData.reduce((acc, d) => acc + d.leakAlerts, 0);
        const averageUsage = totalUsage / filteredData.length;
        // Assuming a baseline of 350L/day for savings calculation
        const totalSaved = filteredData.reduce((acc, d) => acc + (350 - d.usage), 0);
        const carbonSaved = ((totalSaved / 1000) * 0.344).toFixed(2);
        
        return { totalUsage, totalLeaks, averageUsage, totalSaved, carbonSaved };
    }, [filteredData]);
    
    const handleDownload = async () => {
        if (!reportRef.current) return;
        setIsDownloading(true);

        const canvas = await html2canvas(reportRef.current, { 
            scale: 2, 
            backgroundColor: theme === 'dark' ? '#2d3748' : '#ffffff' 
        });
        const imgData = canvas.toDataURL('image/png');

        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'px',
            format: [canvas.width, canvas.height]
        });

        pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
        pdf.save(`Water-Saver-Report-${new Date().toISOString().split('T')[0]}.pdf`);
        
        setIsDownloading(false);
    };

    const { theme } = document.documentElement.classList.contains('dark') ? { theme: 'dark' } : { theme: 'light' };

    return (
        <div className="space-y-8">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <h1 className="text-3xl font-bold text-aqua-deep dark:text-dark-text">Usage History & Reports</h1>
                 <button
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="px-4 py-2 bg-aqua-medium text-white font-semibold rounded-lg shadow-md hover:bg-aqua-deep transition-colors flex items-center justify-center disabled:bg-gray-400"
                >
                    <DownloadIcon />
                    {isDownloading ? 'Generating...' : 'Download PDF'}
                </button>
            </div>
            
            <div ref={reportRef} className="bg-white dark:bg-dark-card rounded-xl shadow-lg p-6">
                <div className="flex flex-wrap items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-aqua-deep dark:text-dark-text">Historical Data Summary</h2>
                    <div className="flex space-x-2">
                        {(['7d', '1m', '6m', '1y', 'all'] as FilterPeriod[]).map(period => (
                            <button
                                key={period}
                                onClick={() => setFilter(period)}
                                className={`px-3 py-1 text-sm font-semibold rounded-full transition-colors ${filter === period ? 'bg-aqua-deep text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-dark-subtext'}`}
                            >
                                {period.toUpperCase()}
                            </button>
                        ))}
                    </div>
                </div>
                <UsageChart data={filteredData.map(d => ({ date: d.date, usage: d.usage }))} xAxisKey="date" />

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6 border-t dark:border-gray-700 pt-6">
                    <div className="bg-aqua-fresh dark:bg-gray-700/50 rounded-lg p-4 text-center">
                        <p className="text-sm text-gray-500 dark:text-dark-subtext">Total Usage</p>
                        <p className="text-2xl font-bold text-aqua-deep dark:text-dark-text">{summaryStats.totalUsage.toLocaleString()} L</p>
                    </div>
                    <div className="bg-aqua-fresh dark:bg-gray-700/50 rounded-lg p-4 text-center">
                        <p className="text-sm text-gray-500 dark:text-dark-subtext">Avg. Daily Usage</p>
                        <p className="text-2xl font-bold text-aqua-deep dark:text-dark-text">{summaryStats.averageUsage.toFixed(0)} L</p>
                    </div>
                     <div className="bg-aqua-fresh dark:bg-gray-700/50 rounded-lg p-4 text-center">
                        <p className="text-sm text-gray-500 dark:text-dark-subtext">Total Leaks Detected</p>
                        <p className="text-2xl font-bold text-red-500">{summaryStats.totalLeaks}</p>
                    </div>
                    <div className="bg-aqua-fresh dark:bg-gray-700/50 rounded-lg p-4 text-center">
                        <p className="text-sm text-gray-500 dark:text-dark-subtext">CO₂ Saved</p>
                        <p className="text-2xl font-bold text-green-500">{summaryStats.carbonSaved} kg</p>
                    </div>
                </div>
            </div>

        </div>
    );
};

export default Reports;
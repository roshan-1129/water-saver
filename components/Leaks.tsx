import React, { useState } from 'react';
import { Leak } from '../types';
import { useLeaksCollection, updateLeakStatus } from '../firebase/leaksService';

const LeakPoint: React.FC<{ leak: Leak, style: React.CSSProperties, onClick: () => void }> = ({ leak, style, onClick }) => (
    <div
        className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
        style={style}
        onClick={onClick}
    >
        <div className={`w-5 h-5 rounded-full bg-red-500 border-2 border-white shadow-xl ${leak.status === 'Active' ? 'animate-glow' : 'opacity-50'}`}></div>
        <div className="absolute bottom-full mb-2 w-48 bg-white dark:bg-dark-card p-2 rounded-lg shadow-lg text-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
            <p className="font-bold dark:text-dark-text">{leak.location}</p>
            <p className="dark:text-dark-subtext">Severity: {leak.severity}</p>
            <p className="dark:text-dark-subtext">Status: <span className={leak.status === 'Active' ? 'text-red-500 font-semibold' : 'text-green-500 font-semibold'}>{leak.status}</span></p>
        </div>
    </div>
);

const LeakDetailModal: React.FC<{ leak: Leak | null, onClose: () => void, onMarkAsFixed: (leakId: string) => void }> = ({ leak, onClose, onMarkAsFixed }) => {
    if (!leak) return null;
    
    const pressureLoss = leak.severity === 'High' ? 25 : leak.severity === 'Medium' ? 15 : 5;
    const waterLoss = leak.severity === 'High' ? 50 : leak.severity === 'Medium' ? 20 : 8; // L/hr

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
            <div className="bg-white dark:bg-dark-card rounded-xl shadow-2xl p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-aqua-deep dark:text-dark-text mb-2">{leak.location}</h2>
                <p className="text-sm text-gray-500 dark:text-dark-subtext mb-4">Detected: {new Date(leak.timestamp).toLocaleString()}</p>
                <div className="grid grid-cols-2 gap-4 text-center mb-4">
                    <div>
                        <p className="text-gray-500 dark:text-dark-subtext">Pressure Loss</p>
                        <p className="text-3xl font-bold text-orange-500">{pressureLoss}%</p>
                    </div>
                    <div>
                        <p className="text-gray-500 dark:text-dark-subtext">Est. Water Loss</p>
                        <p className="text-3xl font-bold text-red-500">{waterLoss} L/hr</p>
                    </div>
                </div>
                <div className="bg-aqua-fresh dark:bg-gray-700 p-4 rounded-lg">
                    <h3 className="font-bold text-aqua-deep dark:text-dark-text mb-2">AI Fix Suggestion</h3>
                    <p className="text-sm text-gray-700 dark:text-dark-subtext">This appears to be a {leak.severity.toLowerCase()} severity leak. Recommend checking the pipe joint at {leak.distance}. A plumber may be required for high-severity leaks.</p>
                </div>
                 {leak.status === 'Active' ? (
                    <button 
                        onClick={() => onMarkAsFixed(leak.id)}
                        className="mt-6 w-full font-medium text-white bg-alert-red hover:bg-red-700 py-2 px-4 rounded-lg transition-colors"
                    >
                        Mark as Fixed
                    </button>
                ) : (
                    <div className="mt-6 w-full text-center py-2 px-4 rounded-lg bg-green-100 text-green-700 font-medium">
                        This leak has been marked as fixed.
                    </div>
                )}
            </div>
        </div>
    );
};

const Leaks: React.FC = () => {
    const { leaks, loading } = useLeaksCollection();
    const [selectedLeak, setSelectedLeak] = useState<Leak | null>(null);

    const handleMarkAsFixed = (leakId: string) => {
        updateLeakStatus(leakId, 'Fixed');
        setSelectedLeak(null); // Close modal after action
    };

    const leakPositions: { [key: string]: { top: string; left: string } } = {
        'leak1': { top: '35%', left: '25%' }, // Kitchen
        'leak2': { top: '70%', left: '80%' }, // Garden
        'leak3': { top: '80%', left: '15%' }, // Basement
        'leak4': { top: '50%', left: '50%' }, // Bathroom (Simulated)
    };
    
  return (
    <div className="space-y-8">
        <h1 className="text-3xl font-bold text-aqua-deep dark:text-dark-text">Real-Time Leak Detection Map</h1>
        <div className="bg-white dark:bg-dark-card rounded-xl shadow-lg p-4 md:p-8 relative h-[60vh] overflow-hidden">
            {loading ? (
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-aqua-deep dark:text-dark-text font-semibold animate-pulse">Connecting to sensor network...</div>
                </div>
            ) : (
                <>
                    <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-1 pointer-events-none">
                        <div className="col-span-1 row-span-2 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg flex items-center justify-center"><span className="text-gray-300 dark:text-gray-600 font-bold">Kitchen</span></div>
                        <div className="col-span-2 row-span-2 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg flex items-center justify-center"><span className="text-gray-300 dark:text-gray-600 font-bold">Living Area</span></div>
                        <div className="col-span-3 row-span-1 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg flex items-center justify-center"><span className="text-gray-300 dark:text-gray-600 font-bold">Yard / Garden</span></div>
                    </div>

                    <svg className="absolute inset-0 w-full h-full" fill="none" xmlns="http://www.w.org/2000/svg">
                        <path d="M5 5 V 80 H 25 V 35 H 80 V 70 H 95" stroke="#a5f3fc" strokeOpacity="0.5" strokeWidth="8" strokeLinecap="round"/>
                        <path d="M 50 35 V 50 H 65" stroke="#a5f3fc" strokeOpacity="0.5" strokeWidth="8" strokeLinecap="round"/>
                    </svg>
                    
                    {leaks.map(leak => (
                        <LeakPoint 
                            key={leak.id} 
                            leak={leak} 
                            style={leakPositions[leak.id] || { top: '10%', left: '10%' }}
                            onClick={() => setSelectedLeak(leak)}
                        />
                    ))}
                </>
            )}
        </div>
        <LeakDetailModal 
            leak={selectedLeak} 
            onClose={() => setSelectedLeak(null)} 
            onMarkAsFixed={handleMarkAsFixed} 
        />
    </div>
  );
};

export default Leaks;
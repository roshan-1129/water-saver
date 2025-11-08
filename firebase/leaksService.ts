import { useState, useEffect } from 'react';
import { Leak } from '../types';
import { MOCK_LEAKS } from '../constants';

// --- Mock Firestore Database ---
let mockLeaksDB: Leak[] = [...MOCK_LEAKS];
const listeners = new Set<(leaks: Leak[]) => void>();
let intervalId: number | null = null;

const notifyListeners = () => {
  listeners.forEach(listener => listener([...mockLeaksDB]));
};

// --- Real-time Data Hook ---
export const useLeaksCollection = () => {
  const [leaks, setLeaks] = useState<Leak[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate initial fetch
    setTimeout(() => {
      setLeaks([...mockLeaksDB]);
      setLoading(false);
    }, 1000);

    // Subscribe to future changes
    const newListener = (updatedLeaks: Leak[]) => {
      setLeaks(updatedLeaks);
    };
    listeners.add(newListener);

    // Cleanup subscription on unmount
    return () => {
      listeners.delete(newListener);
    };
  }, []);

  return { leaks, loading };
};

// --- Database Interaction Functions ---
export const updateLeakStatus = (leakId: string, status: 'Active' | 'Fixed') => {
  mockLeaksDB = mockLeaksDB.map(leak =>
    leak.id === leakId ? { ...leak, status } : leak
  );
  notifyListeners();
};

// --- Real-time Simulator ---
// This will add a new leak every 30 seconds to demonstrate real-time updates.
const startLeakSimulator = () => {
  if (intervalId) clearInterval(intervalId);

  intervalId = window.setInterval(() => {
    // Only add a new leak if it doesn't already exist
    const hasSimulatedLeak = mockLeaksDB.some(leak => leak.id === 'leak4');
    if (!hasSimulatedLeak) {
        const newLeak: Leak = {
            id: 'leak4',
            location: 'Bathroom Shower',
            severity: 'Medium',
            distance: '10m from main valve',
            timestamp: new Date(),
            status: 'Active',
        };
        mockLeaksDB.push(newLeak);
        notifyListeners();
        console.log("INFO: A new leak has been simulated in the Bathroom.");
    }
  }, 30000); // every 30 seconds
};

// Start the simulator when the service is loaded
startLeakSimulator();

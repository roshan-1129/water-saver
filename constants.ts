import { Leak, UsageData, Badge, HistoricalUsageData } from './types';
import { EcoHeroIcon, LeakStopperIcon, ConservationChampIcon } from './components/icons';

export const MOCK_LEAKS: Leak[] = [
  { id: 'leak1', location: 'Kitchen Sink Pipe', severity: 'Medium', distance: '5m from kitchen valve', timestamp: new Date(Date.now() - 3600 * 1000 * 3), status: 'Active' },
  { id: 'leak2', location: 'Garden Sprinkler', severity: 'Low', distance: '25m from main valve', timestamp: new Date(Date.now() - 3600 * 1000 * 24 * 2), status: 'Active' },
  { id: 'leak3', location: 'Basement Main Pipe', severity: 'High', distance: '2m from main entry', timestamp: new Date(Date.now() - 3600 * 1000 * 24 * 5), status: 'Fixed' },
];

export const MOCK_USAGE_DATA: UsageData[] = [
  { day: 'Mon', usage: 300, wastage: 20 },
  { day: 'Tue', usage: 280, wastage: 15 },
  { day: 'Wed', usage: 320, wastage: 30 },
  { day: 'Thu', usage: 290, wastage: 18 },
  { day: 'Fri', usage: 350, wastage: 25 },
  { day: 'Sat', usage: 400, wastage: 35 },
  { day: 'Sun', usage: 380, wastage: 22 },
];

// Generate 2 years of historical data
const generateHistoricalData = (): HistoricalUsageData[] => {
    const data: HistoricalUsageData[] = [];
    const today = new Date();
    for (let i = 0; i < 730; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        
        const dayOfWeek = date.getDay(); // 0 = Sun, 6 = Sat
        const month = date.getMonth(); // 0 = Jan, 11 = Dec

        // Simulate weekly and seasonal patterns
        let baseUsage = 300;
        if (dayOfWeek === 0 || dayOfWeek === 6) baseUsage += 80; // Weekend
        if (month >= 5 && month <= 8) baseUsage += 50; // Summer
        
        const usage = Math.floor(baseUsage + (Math.random() - 0.5) * 100);
        const hasLeak = Math.random() < 0.05;

        data.push({
            date: date.toISOString().split('T')[0],
            usage: Math.max(150, usage),
            leakAlerts: hasLeak ? 1 : 0,
            aiSuggestions: hasLeak ? ["High usage detected, check for leaks."] : ["Usage is normal."],
        });
    }
    return data.reverse();
};

export const MOCK_HISTORICAL_USAGE_DATA: HistoricalUsageData[] = generateHistoricalData();


export const MOCK_USER_STATS = {
  points: 1250,
};

export const MOCK_BADGES: Badge[] = [
    { id: 'b1', name: 'Eco Hero', description: 'Saved over 1000L of water in a month.', icon: EcoHeroIcon },
    { id: 'b2', name: 'Leak Stopper', description: 'Fixed 3 leaks within 24 hours.', icon: LeakStopperIcon },
    { id: 'b3', name: 'Conservation Champ', description: 'Maintained below-average usage for a week.', icon: ConservationChampIcon },
];
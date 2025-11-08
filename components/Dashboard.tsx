import React, { useState, useEffect } from 'react';
import { MOCK_USAGE_DATA, MOCK_LEAKS, MOCK_USER_STATS, MOCK_BADGES } from '../constants';
import UsageChart from './UsageChart';
import { getAiSuggestions, getAIPredictions, getApplianceUsageBreakdown } from '../services/geminiService';
import { UsageData, AIInsight, ApplianceUsage } from '../types';
import { 
  WaterDropIcon, AlertIcon, SparklesIcon, CheckCircleIcon, TreeIcon, BrainCircuitIcon,
  LeaderboardIcon, PieChartIcon, LeafIcon, CarbonFootprintIcon
} from './icons';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode; colorClass: string }> = ({ title, value, icon, colorClass }) => (
  <div className="bg-white dark:bg-dark-card rounded-xl shadow-lg p-6 flex items-center transform hover:scale-105 transition-transform duration-300">
    <div className={`p-3 rounded-full ${colorClass}`}>
      {icon}
    </div>
    <div className="ml-4">
      <p className="text-sm text-gray-500 dark:text-dark-subtext">{title}</p>
      <p className="text-2xl font-bold text-aqua-deep dark:text-dark-text">{value}</p>
    </div>
  </div>
);

const AIInsights: React.FC<{ insights: AIInsight | null; loading: boolean }> = ({ insights, loading }) => {
  if (loading) return (
    <div className="bg-white dark:bg-dark-card rounded-xl shadow-lg p-6 animate-pulse">
      <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-4"></div>
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2"></div>
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
    </div>
  );

  return (
    <div className="bg-white dark:bg-dark-card rounded-xl shadow-lg p-6 border-l-4 border-aqua-medium">
        <h2 className="text-xl font-bold text-aqua-deep dark:text-dark-text mb-4 flex items-center">
            <BrainCircuitIcon />
            <span className="ml-2">Smart AI Insights</span>
        </h2>
        <div>
            <p className="text-gray-600 dark:text-dark-subtext">Tomorrow's Predicted Usage: <span className="font-bold text-aqua-deep dark:text-white">{insights?.predictedUsage} L</span></p>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 my-2">
                <div className="bg-aqua-medium h-2.5 rounded-full" style={{ width: `${insights?.confidence || 0}%` }}></div>
            </div>
            <p className="text-xs text-gray-500 dark:text-dark-subtext text-right">Confidence: {insights?.confidence || 0}%</p>
        </div>
        {insights?.anomaly && (
            <div className="mt-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-3 rounded">
                <p className="font-bold">Anomaly Detected</p>
                <p className="text-sm">{insights.anomaly}</p>
            </div>
        )}
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-4 italic">Powered by Gemini</p>
    </div>
  )
};

const Gamification: React.FC = () => (
    <div className="bg-white dark:bg-dark-card rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-aqua-deep dark:text-dark-text mb-4 flex items-center">
            <LeaderboardIcon />
            <span className="ml-2">Eco-Gamification</span>
        </h2>
        <div className="text-center mb-4">
            <p className="text-gray-500 dark:text-dark-subtext">Water Saver Points</p>
            <p className="text-4xl font-bold text-aqua-light">💧 {MOCK_USER_STATS.points}</p>
        </div>
        <div>
            <h3 className="font-semibold text-gray-700 dark:text-dark-subtext mb-2">My Badges</h3>
            <div className="flex space-x-2 justify-center">
                {MOCK_BADGES.slice(0, 3).map(badge => (
                    <div key={badge.id} className="group relative" title={badge.description}>
                        <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-full text-aqua-medium dark:text-aqua-light group-hover:bg-aqua-light group-hover:text-white transition-colors">
                           <badge.icon />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const EnvironmentalImpact: React.FC<{ savings: number }> = ({ savings }) => {
    // Arbitrary conversion: 1000L saved nurtures 1 tree for a month
    const treesSaved = (savings / 1000).toFixed(1); 
    // Conversion: ~0.344 kg CO2e per m³ (1000L) of municipal water saved.
    const carbonSaved = ((savings / 1000) * 0.344).toFixed(2);

    return (
        <div className="bg-gradient-to-br from-green-400 to-aqua-medium text-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center">
                <LeafIcon />
                <span className="ml-2">Environmental Impact</span>
            </h2>
            <div className="text-center mb-4">
                <p className="text-lg">This month you've saved</p>
                <p className="text-5xl font-bold my-2">{savings > 0 ? savings : 0} L</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-center border-t border-white/30 pt-4">
                <div>
                    <p className="text-3xl font-bold">{treesSaved}</p>
                    <div className="opacity-80 text-sm flex items-center justify-center gap-1">
                        <TreeIcon />
                        <span>Trees Nurtured</span>
                    </div>
                </div>
                 <div>
                    <p className="text-3xl font-bold">{carbonSaved} <span className="text-xl">kg</span></p>
                     <div className="opacity-80 text-sm flex items-center justify-center gap-1">
                        <CarbonFootprintIcon />
                        <span>CO₂ Reduced</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

const PIE_CHART_COLORS: string[] = [
  '#256D85', '#8FE3CF', '#38bdf8', '#2dd4bf', '#6366f1', '#4ade80', '#94a3b8',
];

const ApplianceBreakdown: React.FC<{ breakdown: ApplianceUsage[], loading: boolean }> = ({ breakdown, loading }) => {
    const chartData = breakdown.map(item => ({
        name: item.appliance,
        value: item.percentage,
    }));

    const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
        const radius = innerRadius + (outerRadius - innerRadius) * 0.6;
        const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
        const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));

        if (percent < 0.05) return null;

        return (
            <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="bold">
                {`${(percent * 100).toFixed(0)}%`}
            </text>
        );
    };

    return (
        <div className="bg-white dark:bg-dark-card rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-aqua-deep dark:text-dark-text mb-4 flex items-center">
                <PieChartIcon />
                <span className="ml-2">AI Appliance Usage Breakdown</span>
            </h2>
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center animate-pulse">
                    <div className="h-48 w-48 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto"></div>
                    <div className="space-y-4">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="flex items-center">
                                <div className="w-4 h-4 bg-gray-200 dark:bg-gray-700 rounded-full mr-3"></div>
                                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <div style={{ width: '100%', height: 220 }}>
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={renderCustomizedLabel}
                                    outerRadius={85}
                                    fill="#8884d8"
                                    dataKey="value"
                                    nameKey="name"
                                >
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={PIE_CHART_COLORS[index % PIE_CHART_COLORS.length]} className="focus:outline-none" />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', color: '#000' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <ul className="space-y-2">
                        {breakdown.map((item, index) => (
                            <li key={item.appliance} className="flex items-center">
                                <div style={{ backgroundColor: PIE_CHART_COLORS[index % PIE_CHART_COLORS.length] }} className="w-4 h-4 rounded-full mr-3 flex-shrink-0"></div>
                                <div className="w-full flex justify-between items-center">
                                    <span className="font-semibold text-gray-700 dark:text-dark-subtext text-sm">{item.appliance}</span>
                                    <span className="text-sm font-bold text-aqua-deep dark:text-dark-text">{item.usage} L ({item.percentage}%)</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};


const Dashboard: React.FC = () => {
  const [usageData] = useState<UsageData[]>(MOCK_USAGE_DATA);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(true);
  const [aiInsights, setAiInsights] = useState<AIInsight | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(true);
  const [applianceBreakdown, setApplianceBreakdown] = useState<ApplianceUsage[]>([]);
  const [loadingBreakdown, setLoadingBreakdown] = useState(true);

  const activeLeaks = MOCK_LEAKS.filter(leak => leak.status === 'Active').length;
  const totalSavings = usageData.reduce((acc, day) => acc + (350 - day.usage), 0);
  const todaysUsage = usageData[usageData.length - 1].usage;

  useEffect(() => {
    const fetchData = async () => {
      setLoadingSuggestions(true);
      setLoadingInsights(true);
      setLoadingBreakdown(true);
      
      const [newSuggestions, newInsights, newBreakdown] = await Promise.all([
        getAiSuggestions(usageData),
        getAIPredictions(usageData),
        getApplianceUsageBreakdown(todaysUsage)
      ]);

      setSuggestions(newSuggestions);
      setAiInsights(newInsights);
      setApplianceBreakdown(newBreakdown);

      setLoadingSuggestions(false);
      setLoadingInsights(false);
      setLoadingBreakdown(false);
    };
    fetchData();
  }, [usageData, todaysUsage]);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-aqua-deep dark:text-dark-text">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="Today's Usage" value={`${todaysUsage} L`} icon={<WaterDropIcon />} colorClass={todaysUsage > 350 ? "bg-orange-100 text-orange-600" : "bg-blue-100 text-blue-600"} />
        <StatCard title="Active Leak Alerts" value={`${activeLeaks}`} icon={<AlertIcon />} colorClass={activeLeaks > 0 ? "bg-red-100 text-red-600 animate-pulse" : "bg-green-100 text-green-600"} />
        <StatCard title="Weekly Savings" value={`${totalSavings > 0 ? totalSavings : 0} L`} icon={<CheckCircleIcon />} colorClass="bg-green-100 text-green-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 space-y-8">
          <div className="bg-white dark:bg-dark-card rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-aqua-deep dark:text-dark-text mb-4">Daily Usage & Wastage (L)</h2>
            <UsageChart data={usageData} />
          </div>
          <ApplianceBreakdown breakdown={applianceBreakdown} loading={loadingBreakdown} />
        </div>
        
        <div className="lg:col-span-2 space-y-8">
            <AIInsights insights={aiInsights} loading={loadingInsights} />
            <div className="bg-white dark:bg-dark-card rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-bold text-aqua-deep dark:text-dark-text mb-4 flex items-center">
                    <SparklesIcon />
                    <span className="ml-2">AI Suggestions</span>
                </h2>
                {loadingSuggestions ? (
                    <div className="space-y-4 animate-pulse">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
                    </div>
                ) : (
                    <ul className="space-y-4">
                    {suggestions.map((tip, index) => (
                        <li key={index} className="flex items-start">
                        <span className="text-green-500 mt-1 mr-3">
                            <CheckCircleIcon />
                        </span>
                        <span className="text-gray-600 dark:text-dark-subtext">{tip}</span>
                        </li>
                    ))}
                    </ul>
                )}
            </div>
            <Gamification />
            <EnvironmentalImpact savings={totalSavings} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
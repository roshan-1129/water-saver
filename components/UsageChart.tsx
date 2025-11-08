import React from 'react';
import { ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, Bar, CartesianGrid, ComposedChart, Line } from 'recharts';
import { UsageData } from '../types';
import { useTheme } from '../hooks/useTheme';

interface UsageChartProps {
  data: (UsageData | { day: string, forecast?: number, usage?: number, wastage?: number } | { date: string, usage: number, leakAlerts?: number })[];
  xAxisKey?: string;
}

const UsageChart: React.FC<UsageChartProps> = ({ data, xAxisKey = 'day' }) => {
  const { theme } = useTheme();
  const tickColor = theme === 'dark' ? '#a0aec0' : '#6B7280';
  const gridColor = theme === 'dark' ? '#4a5568' : '#e0e0e0';

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <ComposedChart data={data as any} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
          <XAxis dataKey={xAxisKey} tick={{ fill: tickColor }} />
          <YAxis tick={{ fill: tickColor }} />
          <Tooltip
            contentStyle={{
              backgroundColor: theme === 'dark' ? 'rgba(45, 55, 72, 0.9)' : 'rgba(255, 255, 255, 0.9)',
              border: `1px solid ${gridColor}`,
              borderRadius: '0.5rem',
              color: theme === 'dark' ? '#e2e8f0' : '#000',
            }}
          />
          <Legend wrapperStyle={{ color: tickColor }} />
          <Bar dataKey="usage" fill="#256D85" name="Total Usage" radius={[4, 4, 0, 0]} />
          <Bar dataKey="wastage" fill="#FF6B6B" name="Wastage" radius={[4, 4, 0, 0]} />
          <Line type="monotone" dataKey="forecast" stroke="#8FE3CF" strokeWidth={3} strokeDasharray="5 5" name="AI Forecast" dot={{ r: 6 }} activeDot={{ r: 8 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default UsageChart;
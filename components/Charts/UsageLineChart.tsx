import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AnnualUsage } from '../../types';

interface Props {
  data: AnnualUsage[];
}

const UsageLineChart: React.FC<Props> = ({ data }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-eco-100 h-[400px]">
      <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
        <span className="w-2 h-6 bg-eco-500 rounded-full mr-2"></span>
        Annual Usage Trend
      </h3>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis 
              dataKey="year" 
              stroke="#64748b" 
              fontSize={12} 
              tickMargin={10} 
            />
            <YAxis 
              stroke="#64748b" 
              fontSize={12} 
              tickLine={false}
              axisLine={false}
            />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              itemStyle={{ color: '#166534' }}
            />
            <Line 
              type="monotone" 
              dataKey="sheets" 
              stroke="#22c55e" 
              strokeWidth={3} 
              dot={{ r: 4, fill: '#22c55e', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 6, fill: '#15803d' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default UsageLineChart;
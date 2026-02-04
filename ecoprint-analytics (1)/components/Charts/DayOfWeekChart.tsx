import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Props {
  data: { day: string; fullDay: string; sheets: number }[];
}

const DayOfWeekChart: React.FC<Props> = ({ data }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-eco-100 h-[400px]">
      <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
        <span className="w-2 h-6 bg-blue-500 rounded-full mr-2"></span>
        Weekly Activity Pattern
      </h3>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis 
              dataKey="day" 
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
              cursor={{ fill: '#f0f9ff' }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              formatter={(value: number) => [value.toLocaleString() + ' sheets', 'Usage']}
              labelFormatter={(label) => `Day: ${label}`}
            />
            <Bar dataKey="sheets" radius={[6, 6, 0, 0]} barSize={45}>
               {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index > 0 && index < 6 ? '#3b82f6' : '#94a3b8'} fillOpacity={index > 0 && index < 6 ? 0.8 : 0.5} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
       <div className="text-center text-sm text-gray-400 mt-[-20px]">
        Peak usage days highlight potential maintenance windows
      </div>
    </div>
  );
};

export default DayOfWeekChart;
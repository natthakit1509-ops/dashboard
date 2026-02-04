import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { DepartmentUsage } from '../../types';

interface Props {
  data: DepartmentUsage[];
}

const DeptBarChart: React.FC<Props> = ({ data }) => {
  // Sort top 5 for better visualization if many departments
  const chartData = data.slice(0, 8); 

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-eco-100 h-[400px]">
      <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
        <span className="w-2 h-6 bg-eco-500 rounded-full mr-2"></span>
        Usage by Department (Top 8)
      </h3>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis 
              dataKey="department" 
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
              cursor={{ fill: '#f0fdf4' }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Bar dataKey="sheets" radius={[4, 4, 0, 0]} barSize={40}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#22c55e' : '#86efac'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default DeptBarChart;
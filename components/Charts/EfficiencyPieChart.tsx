import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface Props {
  data: { name: string; value: number }[];
}

const COLORS = ['#e2e8f0', '#22c55e']; // Grey for standard, Green for Eco

const EfficiencyPieChart: React.FC<Props> = ({ data }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-eco-100 h-[400px]">
      <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
        <span className="w-2 h-6 bg-eco-500 rounded-full mr-2"></span>
        Resource Efficiency
      </h3>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              fill="#8884d8"
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Legend verticalAlign="bottom" height={36} iconType="circle" />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="text-center text-sm text-gray-500 mt-[-20px]">
        Comparison of 1-Page vs 2-Pages per sheet
      </div>
    </div>
  );
};

export default EfficiencyPieChart;
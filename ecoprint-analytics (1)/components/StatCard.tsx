import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, description }) => {
  return (
    <div className="group relative bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-eco-100/50 p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 overflow-hidden">
      {/* Decorative gradient blob */}
      <div className="absolute top-0 right-0 -mr-8 -mt-8 w-24 h-24 rounded-full bg-gradient-to-br from-eco-50 to-eco-100 opacity-50 group-hover:scale-150 transition-transform duration-500 ease-out"></div>
      
      <div className="relative flex items-start space-x-4">
        <div className="bg-gradient-to-br from-eco-500 to-eco-600 p-3 rounded-xl text-white shadow-md shadow-eco-200 group-hover:shadow-eco-300 transition-shadow">
          <Icon size={24} className="stroke-[2.5px]" />
        </div>
        <div>
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{title}</h3>
          <p className="text-3xl font-extrabold text-gray-800 tracking-tight">{value}</p>
          {description && (
            <p className="text-sm text-eco-600 mt-2 font-medium bg-eco-50 inline-block px-2 py-0.5 rounded-full border border-eco-100">
              {description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
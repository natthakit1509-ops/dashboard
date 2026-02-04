import React from 'react';
import { Trees, CloudFog, Droplets } from 'lucide-react';

interface ImpactProps {
  trees: number;
  co2: number;
  water: number;
}

const ImpactSection: React.FC<ImpactProps> = ({ trees, co2, water }) => {
  return (
    <div className="bg-gradient-to-r from-teal-800 to-eco-900 rounded-2xl p-6 text-white shadow-lg overflow-hidden relative">
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl"></div>
      
      <h3 className="text-lg font-semibold mb-6 flex items-center relative z-10">
        <span className="w-2 h-6 bg-yellow-400 rounded-full mr-3"></span>
        Environmental Impact Estimate
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
        {/* Trees */}
        <div className="flex items-center space-x-4">
          <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm">
            <Trees className="text-eco-200" size={32} />
          </div>
          <div>
            <div className="text-2xl font-bold">{trees.toFixed(1)}</div>
            <div className="text-eco-200 text-sm font-medium">Trees Cut</div>
            <p className="text-[10px] text-eco-300 opacity-70 mt-1">~8,333 sheets/tree</p>
          </div>
        </div>

        {/* CO2 */}
        <div className="flex items-center space-x-4">
           <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm">
            <CloudFog className="text-gray-200" size={32} />
          </div>
          <div>
            <div className="text-2xl font-bold">{co2.toFixed(1)} <span className="text-sm font-normal">kg</span></div>
            <div className="text-gray-300 text-sm font-medium">CO₂ Emitted</div>
          </div>
        </div>

        {/* Water */}
        <div className="flex items-center space-x-4">
           <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm">
            <Droplets className="text-blue-200" size={32} />
          </div>
          <div>
            <div className="text-2xl font-bold">{Math.round(water).toLocaleString()} <span className="text-sm font-normal">L</span></div>
            <div className="text-blue-200 text-sm font-medium">Water Used</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImpactSection;
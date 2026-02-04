import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { X, Sparkles, Lightbulb, TrendingUp, AlertCircle, Bot } from 'lucide-react';
import { DashboardStats, AnnualUsage, DepartmentUsage } from '../types';

interface AIInsightsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: DashboardStats;
  annualData: AnnualUsage[];
  deptData: DepartmentUsage[];
  filters: { year: string; department: string; userType: string };
}

const AIInsightsModal: React.FC<AIInsightsModalProps> = ({ 
  isOpen, 
  onClose, 
  stats, 
  annualData, 
  deptData,
  filters 
}) => {
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && !insight) {
      generateInsights();
    }
  }, [isOpen]);

  const generateInsights = async () => {
    setLoading(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Prepare data summary for the prompt (prevent token overflow by limiting details)
      const dataSummary = {
        totalSheets: stats.totalSheetsUsed,
        totalJobs: stats.totalRequests,
        ecoEfficiency: `${((stats.totalDoubleSided / stats.totalRequests) * 100).toFixed(1)}%`,
        topDepartment: stats.topDepartment,
        topDeptUsage: deptData[0]?.sheets || 0,
        trendData: annualData.map(d => `${d.year}:${d.sheets}`).join(', '),
        context: filters.year ? `Year ${filters.year}` : 'All time',
      };

      const prompt = `
        As an Eco-Consultant and Data Analyst, analyze this paper usage dashboard data:
        ${JSON.stringify(dataSummary)}

        Please provide a concise analysis in HTML format (without \`\`\`html tags, just the inner content) using Tailwind CSS classes for styling. 
        Structure the response into 3 specific sections:
        
        1. <div class="mb-4"><h4 class="font-bold text-gray-800 flex items-center gap-2 mb-2">📊 Executive Summary</h4><p class="text-sm text-gray-600">...summary of current situation...</p></div>
        2. <div class="mb-4"><h4 class="font-bold text-gray-800 flex items-center gap-2 mb-2">🔎 Key Trend & Anomaly</h4><p class="text-sm text-gray-600">...what stands out in the data...</p></div>
        3. <div><h4 class="font-bold text-eco-700 flex items-center gap-2 mb-2">🌱 Actionable Recommendations</h4><ul class="list-disc list-inside text-sm text-gray-600 space-y-1">...3 specific bullet points to save paper...</ul></div>

        Keep the tone professional, encouraging, and focused on sustainability.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      setInsight(response.text || "No insights generated.");
    } catch (err) {
      console.error(err);
      setError("Unable to generate insights at this moment. Please check your API configuration.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] animate-fade-in-up">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 flex justify-between items-start text-white">
          <div className="flex gap-3">
            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm h-fit">
              <Sparkles size={24} className="text-yellow-200" />
            </div>
            <div>
              <h2 className="text-xl font-bold">AI Data Insights</h2>
              <p className="text-indigo-100 text-xs opacity-90 mt-1">Powered by Gemini 3 Flash</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-white/70 hover:text-white hover:bg-white/10 rounded-full p-1 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 space-y-4">
              <div className="relative">
                <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Bot size={20} className="text-indigo-500" />
                </div>
              </div>
              <p className="text-indigo-600 font-medium animate-pulse text-sm">
                Analyzing patterns & generating eco-tips...
              </p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex gap-3 text-red-700">
              <AlertCircle size={24} className="shrink-0" />
              <div>
                <p className="font-semibold text-sm">Analysis Failed</p>
                <p className="text-xs mt-1 opacity-80">{error}</p>
                <button 
                  onClick={generateInsights}
                  className="mt-3 text-xs bg-red-100 hover:bg-red-200 px-3 py-1.5 rounded-lg font-medium transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          ) : (
            <div className="prose prose-sm max-w-none">
              {/* Render the HTML content returned by Gemini */}
              <div dangerouslySetInnerHTML={{ __html: insight }} />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 border-t border-gray-100 p-4 flex justify-between items-center text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <Lightbulb size={14} className="text-yellow-500" />
            Insights are based on displayed data.
          </span>
          <button 
             onClick={generateInsights}
             disabled={loading}
             className="flex items-center gap-1.5 text-indigo-600 hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors font-medium disabled:opacity-50"
          >
            <TrendingUp size={14} />
            Regenerate
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIInsightsModal;
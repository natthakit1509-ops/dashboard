import React, { useEffect, useState, useMemo } from 'react';
import { fetchPrintData } from './services/dataService';
import { PrintLog, FilterCriteria } from './types';
import { 
  calculateStats, 
  getAnnualUsage, 
  getDepartmentUsage, 
  getEfficiencyData, 
  getYearFromLog,
  getEcoImpact,
  getDayOfWeekUsage 
} from './utils/analytics';
import StatCard from './components/StatCard';
import UsageLineChart from './components/Charts/UsageLineChart';
import DeptBarChart from './components/Charts/DeptBarChart';
import EfficiencyPieChart from './components/Charts/EfficiencyPieChart';
import DayOfWeekChart from './components/Charts/DayOfWeekChart';
import ImpactSection from './components/ImpactSection';
import AIInsightsModal from './components/AIInsightsModal';
import { FileText, Printer, TreeDeciduous, Users, RefreshCw, Filter, X, ChevronDown, Leaf, Download, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [rawData, setRawData] = useState<PrintLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState<boolean>(false);

  // Filter State
  const [filters, setFilters] = useState<FilterCriteria>({
    year: '',
    department: '',
    userType: ''
  });

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchPrintData();
      setRawData(result);
    } catch (err) {
      setError('Failed to load dashboard data. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- Extract Options for Select Dropdowns ---
  const { years, departments, userTypes } = useMemo(() => {
    const yearsSet = new Set<string>();
    const deptsSet = new Set<string>();
    const usersSet = new Set<string>();

    rawData.forEach(item => {
      // Use shared logic to extract year
      const year = getYearFromLog(item);
      if (year && year.length === 4) yearsSet.add(year);
      
      if (item.department) deptsSet.add(item.department);
      if (item.user_type) usersSet.add(item.user_type);
    });

    return {
      years: Array.from(yearsSet).sort(),
      departments: Array.from(deptsSet).sort(),
      userTypes: Array.from(usersSet).sort()
    };
  }, [rawData]);

  // --- Filtering Logic ---
  const filteredData = useMemo(() => {
    return rawData.filter(item => {
      // 1. Filter by Year
      if (filters.year) {
         const itemYear = getYearFromLog(item);
         if (itemYear !== filters.year) return false;
      }

      // 2. Filter by Department
      if (filters.department && item.department !== filters.department) return false;

      // 3. Filter by User Type
      if (filters.userType && item.user_type !== filters.userType) return false;

      return true;
    });
  }, [rawData, filters]);

  // --- Derived Analytics from Filtered Data ---
  const stats = calculateStats(filteredData);
  const annualData = getAnnualUsage(filteredData);
  const deptData = getDepartmentUsage(filteredData);
  const efficiencyData = getEfficiencyData(filteredData);
  
  // New Analytics
  const ecoImpact = getEcoImpact(stats.totalSheetsUsed);
  const dayOfWeekData = getDayOfWeekUsage(filteredData);

  const resetFilters = () => {
    setFilters({ year: '', department: '', userType: '' });
  };

  // --- Export Function ---
  const handleExport = () => {
    if (!filteredData.length) return;
    
    const headers = ['Date', 'Department', 'User Type', 'Pages/Sheet', 'Sheets Used', 'Total Pages', 'Copies'];
    const csvContent = [
      headers.join(','),
      ...filteredData.map(row => [
        row.date,
        `"${row.department}"`, // Quote to handle commas in names
        `"${row.user_type}"`,
        row.pages_per_sheet,
        row.sheet_used,
        row.total_pages,
        row.copies
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `eco-print_report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const hasActiveFilters = filters.year || filters.department || filters.userType;

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-eco-50 to-white text-eco-700">
        <div className="relative">
            <div className="absolute inset-0 bg-eco-200 rounded-full animate-ping opacity-20"></div>
            <RefreshCw className="animate-spin w-12 h-12 mb-4 relative z-10" />
        </div>
        <p className="font-semibold text-lg tracking-wide animate-pulse">Processing Eco Data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50 text-red-700">
        <div className="text-center p-8 bg-white rounded-2xl shadow-xl">
          <h2 className="text-2xl font-bold mb-2">Something went wrong</h2>
          <p className="mb-6 opacity-80">{error}</p>
          <button 
            onClick={loadData}
            className="px-6 py-3 bg-red-600 text-white rounded-xl shadow-lg hover:bg-red-700 transition-all hover:scale-105 active:scale-95"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fcf9] bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-eco-50 via-[#f8fcf9] to-[#f0f9ff] text-slate-800 font-sans pb-20">
      
      {/* Modern Glass Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-eco-100/50 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo Area */}
            <div className="flex items-center space-x-4 group cursor-pointer" onClick={() => window.scrollTo({top:0, behavior:'smooth'})}>
              <div className="relative">
                <div className="absolute inset-0 bg-eco-400 blur-md opacity-20 rounded-full group-hover:opacity-40 transition-opacity"></div>
                <div className="relative bg-gradient-to-tr from-eco-600 to-eco-500 p-2.5 rounded-xl text-white shadow-lg group-hover:rotate-12 transition-transform duration-300">
                  <Leaf size={26} fill="currentColor" fillOpacity={0.2} />
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight leading-none">
                  Eco<span className="text-eco-600">Print</span>
                </h1>
                <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mt-0.5">Analytics Dashboard</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2">
              {/* AI Insights Button (New) */}
              <button
                onClick={() => setIsAIModalOpen(true)}
                disabled={filteredData.length === 0}
                className="flex items-center space-x-2 px-3 py-2.5 md:px-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl text-sm font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md shadow-indigo-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                title="Get AI Insights"
              >
                <Sparkles size={18} className="text-yellow-200" />
                <span className="hidden md:inline">AI Insights</span>
              </button>

               {/* Export Button */}
              <button 
                onClick={handleExport}
                disabled={filteredData.length === 0}
                className="flex items-center space-x-2 px-3 py-2.5 md:px-4 bg-eco-600 text-white rounded-xl text-sm font-semibold hover:bg-eco-700 transition-all shadow-md shadow-eco-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                title="Download CSV"
              >
                <Download size={18} />
                <span className="hidden md:inline">Export</span>
              </button>

              <button 
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center space-x-2 px-3 py-2.5 md:px-4 rounded-xl text-sm font-semibold transition-all duration-200 border ${showFilters || hasActiveFilters ? 'bg-eco-50 border-eco-200 text-eco-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'}`}
              >
                <Filter size={18} className={hasActiveFilters ? "fill-eco-200" : ""} />
                <span className="hidden md:inline">Filters</span>
                {hasActiveFilters && (
                   <span className="ml-0.5 md:ml-2 bg-eco-500 text-white text-[10px] px-1.5 py-0.5 rounded-full min-w-[20px] text-center">!</span>
                )}
                <ChevronDown size={16} className={`transition-transform duration-200 ${showFilters ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>

          {/* Collapsible Filter Panel */}
          <div className={`overflow-hidden transition-all duration-300 ease-in-out ${showFilters ? 'max-h-96 opacity-100 border-t border-dashed border-eco-200' : 'max-h-0 opacity-0'}`}>
            <div className="py-6 grid grid-cols-1 md:grid-cols-4 gap-6">
              
              {/* Year Filter */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Year</label>
                <div className="relative">
                  <select 
                    className="w-full pl-4 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-eco-500/20 focus:border-eco-500 outline-none appearance-none transition-shadow hover:border-slate-300"
                    value={filters.year}
                    onChange={(e) => setFilters({...filters, year: e.target.value})}
                  >
                    <option value="">All Years</option>
                    {years.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-3 text-slate-400 pointer-events-none" size={16} />
                </div>
              </div>

              {/* Department Filter */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Department</label>
                <div className="relative">
                  <select 
                     className="w-full pl-4 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-eco-500/20 focus:border-eco-500 outline-none appearance-none transition-shadow hover:border-slate-300"
                    value={filters.department}
                    onChange={(e) => setFilters({...filters, department: e.target.value})}
                  >
                    <option value="">All Departments</option>
                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-3 text-slate-400 pointer-events-none" size={16} />
                </div>
              </div>

              {/* User Type Filter */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">User Type</label>
                <div className="relative">
                  <select 
                     className="w-full pl-4 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-eco-500/20 focus:border-eco-500 outline-none appearance-none transition-shadow hover:border-slate-300"
                    value={filters.userType}
                    onChange={(e) => setFilters({...filters, userType: e.target.value})}
                  >
                    <option value="">All Types</option>
                    {userTypes.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-3 text-slate-400 pointer-events-none" size={16} />
                </div>
              </div>

               {/* Filter Actions */}
               <div className="flex items-end pb-0.5">
                  {hasActiveFilters && (
                    <button 
                      onClick={resetFilters}
                      className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-red-50 text-red-600 rounded-xl text-sm font-semibold hover:bg-red-100 transition-colors"
                    >
                      <X size={16} />
                      <span>Clear Filters</span>
                    </button>
                  )}
               </div>

            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in-up">
        
        {/* Filter Summary Badge */}
        {hasActiveFilters && (
           <div className="flex flex-wrap gap-2 items-center text-sm text-slate-500">
             <span>Showing results for:</span>
             {filters.year && <span className="bg-white px-3 py-1 rounded-full border border-slate-200 text-slate-700 font-medium">Year: {filters.year}</span>}
             {filters.department && <span className="bg-white px-3 py-1 rounded-full border border-slate-200 text-slate-700 font-medium">Dept: {filters.department}</span>}
             {filters.userType && <span className="bg-white px-3 py-1 rounded-full border border-slate-200 text-slate-700 font-medium">Type: {filters.userType}</span>}
           </div>
        )}

        {/* Top: Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="Total Sheets" 
            value={stats.totalSheetsUsed.toLocaleString()} 
            icon={FileText} 
            description="Paper sheets consumed"
          />
          <StatCard 
            title="Total Jobs" 
            value={stats.totalRequests.toLocaleString()} 
            icon={Printer} 
            description="Print requests sent"
          />
          <StatCard 
            title="Eco Prints" 
            value={stats.totalDoubleSided.toLocaleString()} 
            icon={TreeDeciduous} 
            description="Resource saving jobs"
          />
           <StatCard 
            title="Top Dept" 
            value={stats.topDepartment} 
            icon={Users} 
            description="Highest usage group"
          />
        </div>

        {/* Environmental Impact Section */}
        {filteredData.length > 0 && (
           <ImpactSection 
             trees={ecoImpact.trees} 
             co2={ecoImpact.co2} 
             water={ecoImpact.water} 
           />
        )}

        {/* Charts Section */}
        {filteredData.length > 0 ? (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-2xl p-1 shadow-sm border border-slate-100">
                <UsageLineChart data={annualData} />
              </div>
              <div className="lg:col-span-1 bg-white rounded-2xl p-1 shadow-sm border border-slate-100">
                <EfficiencyPieChart data={efficiencyData} />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
               <div className="bg-white rounded-2xl p-1 shadow-sm border border-slate-100">
                  <DeptBarChart data={deptData} />
               </div>
               <div className="bg-white rounded-2xl p-1 shadow-sm border border-slate-100">
                  <DayOfWeekChart data={dayOfWeekData} />
               </div>
            </div>
          </>
        ) : (
          <div className="py-20 text-center bg-white/50 rounded-3xl border border-dashed border-slate-300">
            <div className="inline-block p-4 rounded-full bg-slate-100 mb-4">
               <Filter className="text-slate-400 w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700">No data found</h3>
            <p className="text-slate-500 mt-1">Try adjusting your filters to see results.</p>
            <button onClick={resetFilters} className="mt-4 text-eco-600 font-medium hover:underline">Clear all filters</button>
          </div>
        )}
      </main>

      {/* AI Insights Modal */}
      <AIInsightsModal 
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        stats={stats}
        annualData={annualData}
        deptData={deptData}
        filters={filters}
      />
    </div>
  );
};

export default App;
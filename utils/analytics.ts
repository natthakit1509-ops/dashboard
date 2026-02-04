import { PrintLog, DailyUsage, AnnualUsage, DepartmentUsage, PaperEfficiency, DashboardStats } from '../types';

export const calculateStats = (data: PrintLog[]): DashboardStats => {
  const totalSheetsUsed = data.reduce((acc, curr) => acc + curr.sheet_used, 0);
  const totalRequests = data.length;
  // Count any request where pages_per_sheet is NOT '1' as resource saving (2, 4, etc.)
  const totalDoubleSided = data.filter(d => d.pages_per_sheet !== '1' && d.pages_per_sheet !== '').length;
  
  const deptCounts: Record<string, number> = {};
  data.forEach(d => {
    deptCounts[d.department] = (deptCounts[d.department] || 0) + d.sheet_used;
  });
  
  const topDepartment = Object.entries(deptCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

  return {
    totalSheetsUsed,
    totalRequests,
    totalDoubleSided,
    topDepartment
  };
};

// Helper function to robustly parse dates (handling DD/MM/YYYY)
export const parseDateString = (dateStr: string): Date | null => {
  if (!dateStr) return null;
  
  // Try standard construction
  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) return d;

  // Try splitting by slash or dash
  const parts = dateStr.split(/[\/\-]/);
  if (parts.length === 3) {
    const p1 = parseInt(parts[0], 10);
    const p2 = parseInt(parts[1], 10);
    const p3 = parseInt(parts[2], 10);
    
    if (isNaN(p1) || isNaN(p2) || isNaN(p3)) return null;

    // Detect format: if year is last (4 digits)
    if (p3 > 1000) {
      // Assume DD/MM/YYYY
      return new Date(p3, p2 - 1, p1);
    }
    // If year is first
    if (p1 > 1000) {
      // Assume YYYY/MM/DD
      return new Date(p1, p2 - 1, p3);
    }
  }
  return null;
};

// Helper to extract year consistently for filters and charts
export const getYearFromLog = (log: PrintLog): string => {
  const dateObj = parseDateString(log.date);
  if (dateObj) return dateObj.getFullYear().toString();
  
  // Fallback parsing for manual dates via regex
  const match = log.date.match(/20\d{2}/);
  return match ? match[0] : '';
};

export const getDailyUsage = (data: PrintLog[]): DailyUsage[] => {
  const map: Record<string, number> = {};
  
  data.forEach(item => {
    const dateObj = parseDateString(item.date);
    // If parse fails, use raw string as fallback key, or skip
    // For sorting consistency, we prefer YYYY-MM-DD
    const key = dateObj ? dateObj.toISOString().split('T')[0] : item.date;
    
    map[key] = (map[key] || 0) + item.sheet_used;
  });

  return Object.keys(map).map(date => ({
    date,
    sheets: map[date]
  })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};

export const getAnnualUsage = (data: PrintLog[]): AnnualUsage[] => {
  const map: Record<string, number> = {};
  
  data.forEach(item => {
    const year = getYearFromLog(item);
    if (year) {
      map[year] = (map[year] || 0) + item.sheet_used;
    }
  });

  return Object.keys(map).map(year => ({
    year,
    sheets: map[year]
  })).sort((a, b) => Number(a.year) - Number(b.year));
};

export const getDepartmentUsage = (data: PrintLog[]): DepartmentUsage[] => {
  const map: Record<string, number> = {};
  
  data.forEach(item => {
    // Basic cleanup of department name if needed
    const dept = item.department || 'Unknown';
    map[dept] = (map[dept] || 0) + item.sheet_used;
  });

  return Object.keys(map).map(dept => ({
    department: dept,
    sheets: map[dept]
  })).sort((a, b) => b.sheets - a.sheets); // Sort descending
};

export const getEfficiencyData = (data: PrintLog[]): PaperEfficiency[] => {
  let single = 0;
  let eco = 0;

  data.forEach(item => {
    // Determine if user used N-up printing (anything not 1 page per sheet)
    if (item.pages_per_sheet !== '1' && item.pages_per_sheet !== '') {
      eco += 1; 
    } else {
      single += 1;
    }
  });

  return [
    { name: 'Standard (1-Up)', value: single },
    { name: 'Eco-Friendly (N-Up)', value: eco },
  ];
};

// New Function: Calculate Environmental Impact
export const getEcoImpact = (totalSheets: number) => {
  // Conversions (Approximations based on environmental paper calculator sources)
  // 1 Tree = approx 8,333 sheets of standard copy paper
  // CO2 = approx 0.0045 kg per sheet (production + waste)
  // Water = approx 0.378 liters per sheet
  
  return {
    trees: totalSheets / 8333,
    co2: totalSheets * 0.0045, // kg
    water: totalSheets * 0.378 // liters
  };
};

// New Function: Analyze usage by Day of Week (Monday Start)
export const getDayOfWeekUsage = (data: PrintLog[]) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const counts = new Array(7).fill(0);

  data.forEach(item => {
    const dateObj = parseDateString(item.date);
    if (dateObj) {
      const dayIndex = dateObj.getDay(); // 0 is Sunday
      counts[dayIndex] += item.sheet_used;
    }
  });

  // Reorder to start with Monday (Work week standard)
  // Current: [Sun, Mon, Tue, Wed, Thu, Fri, Sat]
  // Target:  [Mon, Tue, Wed, Thu, Fri, Sat, Sun]
  const orderedDays = [...days.slice(1), days[0]];
  const orderedCounts = [...counts.slice(1), counts[0]];

  return orderedDays.map((day, index) => ({
    day: day.substring(0, 3), // Mon, Tue...
    fullDay: day,
    sheets: orderedCounts[index]
  }));
};
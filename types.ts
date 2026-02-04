export interface PrintLog {
  date: string;
  user_type: string;
  department: string;
  pages_per_sheet: string; // "1" or "2"
  total_pages: number;
  copies: number;
  sheet_used: number;
}

export interface DashboardStats {
  totalSheetsUsed: number;
  totalRequests: number;
  totalDoubleSided: number; // Represents sheets with 2 pages per sheet (resource saving)
  topDepartment: string;
}

export interface DailyUsage {
  date: string;
  sheets: number;
}

export interface AnnualUsage {
  year: string;
  sheets: number;
}

export interface DepartmentUsage {
  department: string;
  sheets: number;
}

export interface PaperEfficiency {
  name: string;
  value: number;
}

export interface FilterCriteria {
  year: string;
  department: string;
  userType: string;
}
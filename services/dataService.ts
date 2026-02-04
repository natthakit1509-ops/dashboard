import { PrintLog } from '../types';

const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTgRUAeVirDu3K1NFpU2otq3PASY6tm_jve-7qRh-nce-WZtj4l1yGtR4fBmDmf8gDPpjGoIGOKv6Rt/pub?gid=0&single=true&output=csv';

export const fetchPrintData = async (): Promise<PrintLog[]> => {
  try {
    const response = await fetch(CSV_URL);
    if (!response.ok) {
      throw new Error(`Failed to fetch data: ${response.statusText}`);
    }
    const text = await response.text();
    return parseCSV(text);
  } catch (error) {
    console.error("Error loading print data:", error);
    throw error;
  }
};

const parseCSV = (csvText: string): PrintLog[] => {
  // Handle different line endings
  const lines = csvText.trim().split(/\r?\n/);
  
  // Skip header row
  const dataRows = lines.slice(1);

  return dataRows.map(line => {
    if (!line.trim()) return null;

    // Robust CSV parser handling quoted fields
    const columns: string[] = [];
    let currentVal = '';
    let inQuote = false;
    
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            if (inQuote && line[i+1] === '"') {
                // Handle escaped quotes ("")
                currentVal += '"';
                i++; 
            } else {
                // Toggle quote state
                inQuote = !inQuote;
            }
        } else if (char === ',' && !inQuote) {
            // End of field
            columns.push(currentVal.trim());
            currentVal = '';
        } else {
            currentVal += char;
        }
    }
    // Push last field
    columns.push(currentVal.trim());

    // Validation: Ensure we have enough columns
    // Expected: date, user_type, department, pages_per_sheet, total_pages, copies, sheet_used
    if (columns.length < 7) return null;

    // Helper to clean and parse numbers (remove commas)
    const parseNum = (val: string) => {
        if (!val) return 0;
        // Remove commas and convert
        const num = parseFloat(val.replace(/,/g, ''));
        return isNaN(num) ? 0 : num;
    };

    return {
      date: columns[0],
      user_type: columns[1],
      department: columns[2],
      pages_per_sheet: columns[3],
      total_pages: parseNum(columns[4]),
      copies: parseNum(columns[5]),
      sheet_used: parseNum(columns[6]),
    };
  }).filter((item): item is PrintLog => item !== null);
};
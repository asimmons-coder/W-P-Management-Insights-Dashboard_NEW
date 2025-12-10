
import { Employee, Session, SessionStatus } from './types';

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  const y = date.getFullYear();
  return `${m}/${d}/${y}`;
};

export const calculateStats = (employees: Employee[]) => {
  let totalSessions = 0;
  let completedSessions = 0;

  employees.forEach(emp => {
    totalSessions += emp.totalSessions;
    completedSessions += emp.completedSessions;
  });

  return {
    totalEmployees: employees.length,
    totalSessions,
    completedSessions
  };
};

export interface TrendDataPoint {
  label: string;
  value: number;
  dateKey: string;
}

export const getSessionTrend = (employees: Employee[]): TrendDataPoint[] => {
  const sessionsByMonth = new Map<string, number>();

  employees.forEach(emp => {
    emp.sessions.forEach(session => {
      // Only count completed sessions
      if (session.status === SessionStatus.COMPLETED && session.date) {
        const d = new Date(session.date);
        if (!isNaN(d.getTime())) {
          // Key format: YYYY-MM for correct string sorting
          const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
          sessionsByMonth.set(key, (sessionsByMonth.get(key) || 0) + 1);
        }
      }
    });
  });

  // Sort keys to ensure chronological order
  const sortedKeys = Array.from(sessionsByMonth.keys()).sort();

  return sortedKeys.map(key => {
    const [year, month] = key.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    // Label format: "Jan '23"
    const label = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    
    return {
      label,
      value: sessionsByMonth.get(key) || 0,
      dateKey: key
    };
  });
};

// Robust CSV parser that handles quoted fields containing commas
// e.g. "Pintar, Adam", "2023-01-01" -> ["Pintar, Adam", "2023-01-01"]
export const parseCSVRow = (row: string): string[] => {
  const result: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    
    if (char === '"') {
      // Handle escaped quotes ("") or toggle quote state
      if (inQuotes && row[i + 1] === '"') {
        currentField += '"';
        i++; 
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      // End of field
      result.push(currentField.trim());
      currentField = '';
    } else {
      currentField += char;
    }
  }
  result.push(currentField.trim());
  return result;
};

// --- Fuzzy Matching & Deduping Utilities ---

const COMMON_NICKNAMES: Record<string, string[]> = {
  'edward': ['ed', 'eddie', 'ted'],
  'william': ['bill', 'billy', 'will', 'liam'],
  'robert': ['bob', 'bobby', 'rob', 'bert'],
  'james': ['jim', 'jimmy', 'jamie'],
  'matthew': ['matt'],
  'michael': ['mike', 'mikey'],
  'christopher': ['chris', 'topher', 'kit'],
  'daniel': ['dan', 'danny'],
  'joshua': ['josh'],
  'benjamin': ['ben', 'benny'],
  'samuel': ['sam', 'sammy'],
  'joseph': ['joe', 'joey'],
  'alexander': ['alex', 'xander'],
  'nicholas': ['nick'],
  'anthony': ['tony', 'ant'],
  'andrew': ['andy', 'drew'],
  'bradley': ['brad'],
  'jeffrey': ['jeff', 'geoff'],
  'timothy': ['tim', 'timmy'],
  'colin': ['collin'],
  'patrick': ['pat', 'paddy'],
  'thomas': ['tom', 'tommy'],
  'nathan': ['nate'],
  'richard': ['dick', 'rich', 'rick'],
  'charles': ['charlie', 'chuck'],
  'david': ['dave', 'davy'],
  'steven': ['steve', 'steph'],
  'stephen': ['steve', 'steph'],
  'jonathan': ['jon', 'john', 'johnny'],
  'john': ['jack', 'johnny', 'jon'],
  'elizabeth': ['beth', 'liz', 'lizzie', 'ellie'],
  'katherine': ['katie', 'kate', 'kat', 'kathy'],
  'susan': ['sue', 'suzie'],
  'rebecca': ['becky', 'becca'],
  'jennifer': ['jen', 'jenny'],
  'nicole': ['nikki', 'nic'],
  'megan': ['meg'],
  'margaret': ['maggie', 'meg', 'peggy'],
};

export const getLevenshteinDistance = (a: string, b: string): number => {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix = Array(b.length + 1).fill(null).map(() => Array(a.length + 1).fill(null));

  for (let i = 0; i <= b.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      const cost = b[i - 1] === a[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[b.length][a.length];
};

export const areNamesEquivalent = (name1: string, name2: string): boolean => {
  const n1 = name1.toLowerCase().trim();
  const n2 = name2.toLowerCase().trim();
  
  if (n1 === n2) return true;

  // Cleanup for better matching (remove special chars AND collapse spaces)
  const clean1 = n1.replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
  const clean2 = n2.replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();

  if (clean1 === clean2) return true;

  // Token check (First Last analysis)
  const parts1 = clean1.split(/\s+/).filter(p => p.length > 0);
  const parts2 = clean2.split(/\s+/).filter(p => p.length > 0);

  // Require at least First and Last names to perform intelligent token matching
  if (parts1.length >= 2 && parts2.length >= 2) {
      const last1 = parts1[parts1.length - 1];
      const last2 = parts2[parts2.length - 1];
      const first1 = parts1[0];
      const first2 = parts2[0];

      // Last Name Logic: Must match very closely.
      const lastDist = getLevenshteinDistance(last1, last2);
      // Allow 1 char typo only if name is reasonably long (>3 chars). 
      // Prevents "Li" matching "Le", but allows "Smith" matching "Smyth".
      const isLastNameClose = (lastDist === 0) || (lastDist <= 1 && last1.length > 3 && last2.length > 3);

      if (!isLastNameClose) return false;

      // --- First Name Logic ---
      
      // 1. Exact Match
      if (first1 === first2) return true;

      // 2. Prefix Match (e.g. Brad vs Bradley)
      // Must be at least 3 chars to avoid "E" matching "Eric" (risky if both exist)
      if (first1.length >= 3 && first2.length >= 3) {
          if (first1.startsWith(first2) || first2.startsWith(first1)) return true;
      }
      
      // 3. Nicknames
      const checkNicknames = (root: string, variant: string) => COMMON_NICKNAMES[root]?.includes(variant);
      if (checkNicknames(first1, first2) || checkNicknames(first2, first1)) return true;
      
      // 4. Minor Typos in First Name
      // "Collin" vs "Colin" (dist 1) -> Match
      // "Eric" vs "Kevin" (dist 5) -> No Match
      // Ensure length is sufficient (e.g. >2) to avoid matching "Bo" and "Jo"
      const firstDist = getLevenshteinDistance(first1, first2);
      if (firstDist <= 1 && first1.length > 2 && first2.length > 2) return true;

      // If we are here, Last Name matched but First Name did not.
      // We explicitly return FALSE to prevent "Eric Hernandez" matching "Kevin Hernandez".
      return false;
  }

  // Fallback: Global Distance for non-standard formats (single names, etc)
  // We use strict logic here.
  const dist = getLevenshteinDistance(clean1, clean2);
  const maxLen = Math.max(clean1.length, clean2.length);
  
  // Only allow very minor global typos (1 char)
  if (dist <= 1) return true;
  
  // Allow 2 chars only if string is very long (e.g. > 12 chars) and likely contains multiple words/typos
  // But be careful not to merge distinct people.
  // With the token check above handling most "First Last" cases, this fallback is rarely hit for full names.
  if (dist <= 2 && maxLen > 12 && !clean1.includes(' ') && !clean2.includes(' ')) {
      return true;
  }

  return false;
};

// Mock data generator (unused but kept for reference)
export const generateAdamSessions = (): Session[] => {
  const sessions: Session[] = [];
  const startDate = new Date('2023-02-14');
  
  for (let i = 1; i <= 75; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + (i - 1) * 14); 
    
    let status = SessionStatus.COMPLETED;
    if ([11, 13, 19, 31, 35, 42, 45, 50, 55, 60].includes(i)) {
      status = SessionStatus.NO_SHOW;
    } else if (i > 71) {
      status = SessionStatus.SCHEDULED;
    }

    sessions.push({
      id: `s-${i}`,
      number: i,
      date: currentDate.toISOString(),
      status: status
    });
  }
  return sessions;
};

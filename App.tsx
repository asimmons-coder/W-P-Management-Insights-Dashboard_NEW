
import React, { useState, useMemo, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { StatCard } from './components/StatCard';
import { EmployeeTable } from './components/EmployeeTable';
import { EmployeeDetail } from './components/EmployeeDetail';
import { TrendChart } from './components/TrendChart';
import { EmployeeManager } from './components/EmployeeManager';
import { WelcomeSurveySummary } from './components/WelcomeSurveySummary';
import { Employee, SessionStatus, Session } from './types';
import { calculateStats, parseCSVRow, getSessionTrend, areNamesEquivalent } from './utils';
import { Users, Calendar, CheckCircle2, Menu, Loader2, AlertCircle, Percent, Activity, BarChart3, Link, Settings } from 'lucide-react';

// Spreadsheet Configuration
const SPREADSHEET_ID = '1w4DGM0Y5gNmiPrCfuICmKRmijHeipGOR35iPBezlGEM';
const SESSION_GID = '1820587104';
const MANAGER_GID = '1365878578'; 

// URLs
const SESSION_CSV_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&gid=${SESSION_GID}`;
const MANAGER_CSV_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&gid=${MANAGER_GID}`;

const App: React.FC = () => {
  // Raw data states
  const [sessionData, setSessionData] = useState<Employee[]>([]);
  const [managerData, setManagerData] = useState<Partial<Employee>[]>([]);
  
  // Local overrides (merged with Sheet data)
  const [localEmployeeData, setLocalEmployeeData] = useState<Record<string, Partial<Employee>>>(() => {
    try {
      const saved = localStorage.getItem('boon_local_employee_data');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Track deleted employees to hide them immediately
  const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set());

  // App Config State (API URL)
  const [scriptUrl, setScriptUrl] = useState<string>(() => localStorage.getItem('boon_apps_script_url') || '');
  
  const [currentView, setCurrentView] = useState<'dashboard' | 'manager' | 'survey'>('dashboard');
  const [dashboardProgramFilter, setDashboardProgramFilter] = useState<string>('GROW - COHORT 1');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<string>('');
  const [refreshStatus, setRefreshStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSaveUrl = (url: string) => {
    const cleanUrl = url.trim();
    if (cleanUrl) {
      if (!cleanUrl.includes('/exec')) {
          if (!window.confirm("The URL does not look like a Google Apps Script Web App URL (usually ends in /exec). Are you sure you want to use this?")) {
              return;
          }
      }
      localStorage.setItem('boon_apps_script_url', cleanUrl);
      setScriptUrl(cleanUrl);
    } else {
       // Allow clearing
       localStorage.removeItem('boon_apps_script_url');
       setScriptUrl('');
    }
  };

  const openSetup = () => {
    const current = localStorage.getItem('boon_apps_script_url') || '';
    const val = window.prompt("Enter Google Apps Script Web App URL for Write Access:", current);
    if (val !== null) {
        handleSaveUrl(val);
    }
  };

  // --- CENTRAL MERGE LOGIC ---
  const employees = useMemo(() => {
    const mergedMap = new Map<string, Employee>();

    // 1. Start with Manager Data (The Roster)
    managerData.forEach(rosterEmp => {
      if (!rosterEmp.name) return;
      const cleanName = rosterEmp.name.trim().replace(/\s+/g, ' ');

      const existingId = Array.from(mergedMap.keys()).find(key => {
         const existingName = mergedMap.get(key)!.name;
         return areNamesEquivalent(existingName, cleanName);
      });

      if (existingId) {
          const existing = mergedMap.get(existingId)!;
          if (!existing.email && rosterEmp.email) existing.email = rosterEmp.email;
          if (!existing.department && rosterEmp.department) existing.department = rosterEmp.department;
          if (!existing.jobTitle && rosterEmp.jobTitle) existing.jobTitle = rosterEmp.jobTitle;
          if (!existing.notes && rosterEmp.notes) existing.notes = rosterEmp.notes;
          return;
      }

      const id = cleanName; 
      mergedMap.set(id, {
        id: id,
        name: cleanName,
        firstName: rosterEmp.firstName,
        lastName: rosterEmp.lastName,
        program: rosterEmp.program || 'GROW',
        sessions: [],
        totalSessions: 0,
        completedSessions: 0,
        noShows: 0,
        scheduledSessions: 0,
        email: rosterEmp.email,
        department: rosterEmp.department,
        jobTitle: rosterEmp.jobTitle,
        companyRole: rosterEmp.companyRole,
        startDate: rosterEmp.startDate,
        endDate: rosterEmp.endDate,
        notes: rosterEmp.notes,
      });
    });

    // 2. Merge in Session Data
    sessionData.forEach(sessionEmp => {
      let displayName = sessionEmp.name;
      let flippedName: string | undefined;

      if (displayName.includes(' ')) {
        const parts = displayName.split(',').map(s=>s.trim());
        if (parts.length === 2) {
           flippedName = `${parts[1] || ''} ${parts[0] || ''}`.trim();
           displayName = flippedName; 
        }
      }

      let existingId: string | undefined;

      if (mergedMap.has(displayName)) {
        existingId = displayName;
      } else if (flippedName && mergedMap.has(flippedName)) {
        existingId = flippedName;
      }
      
      if (!existingId) {
        existingId = Array.from(mergedMap.keys()).find(key => {
           const rosterName = mergedMap.get(key)!.name;
           if (areNamesEquivalent(rosterName, sessionEmp.name)) return true;
           if (flippedName && areNamesEquivalent(rosterName, flippedName)) return true;
           return false;
        });
      }

      if (existingId) {
        const existing = mergedMap.get(existingId)!;
        existing.sessions = [...existing.sessions, ...sessionEmp.sessions];
        if (sessionEmp.program && sessionEmp.program.trim() !== '' && sessionEmp.program !== 'GROW') {
            existing.program = sessionEmp.program;
        }
      } else {
        let first = '', last = '';
        if (displayName.includes(' ')) {
             const parts = displayName.split(' ');
             first = parts[0];
             last = parts.length > 1 ? parts.slice(1).join(' ') : '';
        } else {
             first = displayName;
        }
        
        const cleanName = displayName.trim().replace(/\s+/g, ' ');

        mergedMap.set(cleanName, {
            ...sessionEmp,
            name: cleanName,
            firstName: first,
            lastName: last
        });
      }
    });

    // 3. Apply Local Overrides
    Object.values(localEmployeeData).forEach((val) => {
        const localEmp = val as Partial<Employee>;
        if (!localEmp.id) return;
        
        if (mergedMap.has(localEmp.id)) {
            const existing = mergedMap.get(localEmp.id)!;
            mergedMap.set(localEmp.id, { ...existing, ...localEmp });
        } else {
            const newEmp: Employee = {
                id: localEmp.id,
                name: localEmp.name || 'Unknown',
                firstName: localEmp.firstName,
                lastName: localEmp.lastName,
                program: localEmp.program || 'GROW',
                sessions: [],
                totalSessions: 0,
                completedSessions: 0,
                noShows: 0,
                scheduledSessions: 0,
                ...localEmp
            } as Employee;
            mergedMap.set(newEmp.id, newEmp);
        }
    });

    // 4. Final Cleanup & Recalculation
    const finalEmployees = Array.from(mergedMap.values()).map(emp => {
        const uniqueSessions = new Map();
        emp.sessions.forEach(s => uniqueSessions.set(s.id, s));
        const cleanSessions = Array.from(uniqueSessions.values()) as Session[];

        cleanSessions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        cleanSessions.forEach((s, i) => s.number = i + 1);

        return {
            ...emp,
            sessions: cleanSessions,
            totalSessions: cleanSessions.length,
            completedSessions: cleanSessions.filter(s => s.status === SessionStatus.COMPLETED).length,
            noShows: cleanSessions.filter(s => s.status === SessionStatus.NO_SHOW).length,
            scheduledSessions: cleanSessions.filter(s => s.status === SessionStatus.SCHEDULED).length,
        };
    });

    return finalEmployees
      .filter(e => !deletedIds.has(e.id))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [sessionData, managerData, localEmployeeData, deletedIds]);

  // Derived state for Dashboard View
  const dashboardEmployees = useMemo(() => {
    return employees.filter(e => (e.program || '').toUpperCase() === dashboardProgramFilter);
  }, [employees, dashboardProgramFilter]);

  const stats = useMemo(() => calculateStats(dashboardEmployees), [dashboardEmployees]);
  const trendData = useMemo(() => getSessionTrend(dashboardEmployees), [dashboardEmployees]);

  useEffect(() => {
    localStorage.setItem('boon_local_employee_data', JSON.stringify(localEmployeeData));
  }, [localEmployeeData]);

  // Manager Actions
  const saveToSheet = async (action: 'add' | 'update' | 'delete', data: any) => {
     if (!scriptUrl) {
       const val = window.prompt("To save changes to Google Sheets, please enter the Web App URL:");
       if (val) {
          handleSaveUrl(val);
          alert("Configuration saved. Please try your action again.");
       }
       return;
     }

     // Basic validation
     if (!scriptUrl.includes('/exec')) {
        alert("Invalid Script URL. The URL must end with '/exec' to work correctly. Please check your deployment URL.");
        openSetup();
        return;
     }
     
     try {
       // IMPORTANT: Use text/plain to avoid CORS preflight (OPTIONS) requests which Google Apps Script
       // does not handle well. The script must parse the POST body as a string.
       await fetch(scriptUrl, {
         method: 'POST',
         mode: 'no-cors',
         headers: {
           'Content-Type': 'text/plain;charset=utf-8',
         },
         body: JSON.stringify({
           action,
           ...data
         })
       });
       // We can't read the response in no-cors, but we assume it worked.
     } catch (e) {
       console.error("Failed to sync to sheet:", e);
       alert("Data saved locally, but failed to sync to Google Sheet. Please check your connection.");
     }
  };

  const handleAddEmployee = async (newEmp: Partial<Employee>) => {
    if (!newEmp.id) return;
    
    // 1. Optimistic Update (Instant feedback)
    setLocalEmployeeData(prev => ({
      ...prev,
      [newEmp.id!]: newEmp
    }));

    // 2. Persist to Sheet
    setIsSaving(true);
    await saveToSheet('add', newEmp);
    setIsSaving(false);
  };

  const handleUpdateEmployee = async (id: string, updates: Partial<Employee>) => {
    // 1. Optimistic Update
    setLocalEmployeeData(prev => ({
      ...prev,
      [id]: { ...(prev[id] || {}), ...updates, id }
    }));

    // 2. Persist to Sheet
    setIsSaving(true);
    await saveToSheet('update', { originalName: id, ...updates });
    setIsSaving(false);
  };

  const handleDeleteEmployee = async (id: string) => {
    if (!id) return;
    
    // 1. Optimistic Update (Hide immediately)
    setDeletedIds(prev => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });

    // 2. Persist to Sheet
    setIsSaving(true);
    await saveToSheet('delete', { originalName: id });
    setIsSaving(false);
  };

  const fetchSheetData = async () => {
    setIsLoading(true);
    setRefreshStatus('idle');
    setError(null);
    setDebugInfo('');
    
    try {
      const [sessionRes, managerRes] = await Promise.all([
        fetch(`${SESSION_CSV_URL}&t=${Date.now()}`),
        fetch(`${MANAGER_CSV_URL}&t=${Date.now()}`)
      ]);

      if (!sessionRes.ok || !managerRes.ok) throw new Error('Failed to fetch data');
      
      const sessionText = await sessionRes.text();
      const managerText = await managerRes.text();

      const sessionCount = processSessionCSV(sessionText);
      const managerCount = processManagerCSV(managerText);

      setLastUpdated(new Date());
      setDebugInfo(`${sessionCount} sessions, ${managerCount} roster`);
      setRefreshStatus('success');
      setTimeout(() => setRefreshStatus('idle'), 3000);
    } catch (err) {
      console.error(err);
      setError('Could not load data. Please ensure the data source is accessible.');
      setRefreshStatus('error');
      setIsLoading(false);
    }
  };

  const processManagerCSV = (csvText: string): number => {
    const lines = csvText.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length < 2) return 0;

    let headerRowIndex = -1;
    const keywords = ['first name', 'last name', 'company email', 'job title', 'department'];
    
    for (let i = 0; i < Math.min(lines.length, 20); i++) {
        const rowLower = lines[i].toLowerCase();
        if (keywords.every(k => rowLower.includes(k))) {
            headerRowIndex = i;
            break;
        }
    }
    if (headerRowIndex === -1) {
         for (let i = 0; i < Math.min(lines.length, 20); i++) {
            if (lines[i].toLowerCase().includes('company email')) {
                headerRowIndex = i;
                break;
            }
        }
    }

    if (headerRowIndex === -1) return 0;

    const headers = parseCSVRow(lines[headerRowIndex]).map(h => h.toLowerCase().trim());
    
    const idxFirst = headers.findIndex(h => h.includes('first name'));
    const idxLast = headers.findIndex(h => h.includes('last name'));
    const idxEmail = headers.findIndex(h => h.includes('email'));
    const idxProgram = headers.findIndex(h => h.includes('program'));
    const idxDept = headers.findIndex(h => h.includes('department'));
    const idxTitle = headers.findIndex(h => h.includes('job title'));
    const idxRole = headers.findIndex(h => h.includes('role'));
    const idxStart = headers.findIndex(h => h.includes('start date'));
    const idxEnd = headers.findIndex(h => h.includes('end date'));
    const idxNotes = headers.findIndex(h => h.includes('notes'));

    const roster: Partial<Employee>[] = [];

    for (let i = headerRowIndex + 1; i < lines.length; i++) {
        const cols = parseCSVRow(lines[i]);
        const firstName = idxFirst > -1 ? cols[idxFirst]?.trim() : '';
        const lastName = idxLast > -1 ? cols[idxLast]?.trim() : '';
        
        if (!firstName && !lastName) continue;

        const fullName = `${firstName} ${lastName}`.trim();
        
        roster.push({
            name: fullName,
            firstName,
            lastName,
            email: idxEmail > -1 ? cols[idxEmail]?.trim() : '',
            program: idxProgram > -1 ? cols[idxProgram]?.trim() : 'GROW',
            department: idxDept > -1 ? cols[idxDept]?.trim() : '',
            jobTitle: idxTitle > -1 ? cols[idxTitle]?.trim() : '',
            companyRole: idxRole > -1 ? cols[idxRole]?.trim() : '',
            startDate: idxStart > -1 ? cols[idxStart]?.trim() : '',
            endDate: idxEnd > -1 ? cols[idxEnd]?.trim() : '',
            notes: idxNotes > -1 ? cols[idxNotes]?.trim() : '',
        });
    }

    setManagerData(roster);
    return roster.length;
  };

  const processSessionCSV = (csvText: string): number => {
    const lines = csvText.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length < 2) {
      setIsLoading(false);
      return 0;
    }

    let headerRowIndex = -1;
    let maxScore = 0;
    const keywords = ['name', 'employee', 'date', 'time', 'start', 'status', 'program', 'session', 'coach', 'cohort'];
    
    for (let i = 0; i < Math.min(lines.length, 20); i++) {
      const row = parseCSVRow(lines[i]).map(c => c.toLowerCase().trim());
      let score = 0;
      row.forEach(cell => { if (keywords.some(k => cell.includes(k))) score++; });
      if (score >= 2 && score > maxScore) { maxScore = score; headerRowIndex = i; }
    }

    if (headerRowIndex === -1) headerRowIndex = 0;
    const headers = parseCSVRow(lines[headerRowIndex]).map(h => h.toLowerCase().trim());

    let nameIdx = headers.findIndex(h => h.includes('name') || h === 'employee');
    let dateIdx = headers.findIndex(h => h.includes('date') || h.includes('start'));
    let statusIdx = headers.findIndex(h => h.includes('status') || h === 'attendance');
    
    let programIdx = -1;
    const getColumnScore = (colIdx: number) => {
        if (colIdx === -1 || colIdx === nameIdx || colIdx === dateIdx || colIdx === statusIdx) return 0;
        let score = 0;
        const checkLimit = Math.min(lines.length, headerRowIndex + 50);
        for (let i = headerRowIndex + 1; i < checkLimit; i++) {
             const row = parseCSVRow(lines[i]);
             if (row[colIdx]) {
                 const val = row[colIdx].toUpperCase();
                 if (val.includes('COHORT 1') || val.includes('COHORT 2')) score += 10;
                 else if (val.includes('GROW') && val.includes('COHORT')) score += 5;
                 else if (val === 'GROW' || val === 'LEAD') score += 1;
             }
        }
        return score;
    };

    const headerCandidates = headers
        .map((h, i) => ({ h, i }))
        .filter(({ h }) => h.includes('program') || h.includes('cohort') || h.includes('group'))
        .map(({ i }) => i);
    
    let bestScore = 0;
    for (const idx of headerCandidates) {
        const score = getColumnScore(idx);
        if (score > bestScore) {
            bestScore = score;
            programIdx = idx;
        }
    }

    if (bestScore < 5) { 
        for (let i = 0; i < 20; i++) {
            if (headerCandidates.includes(i) || i === nameIdx || i === dateIdx || i === statusIdx) continue;
            const score = getColumnScore(i);
            if (score > bestScore) {
                 bestScore = score;
                 programIdx = i;
            }
        }
    }

    if (nameIdx === -1) {
       if (headers[0]?.includes('id') || headers[0]?.includes('record')) nameIdx = 1;
       else nameIdx = 0;
    }
    if (dateIdx === -1) dateIdx = 2;
    if (statusIdx === -1) statusIdx = 3;

    const empMap = new Map<string, Employee>();
    let totalSessionsParsed = 0;

    for (let i = headerRowIndex + 1; i < lines.length; i++) {
      const line = lines[i];
      const columns = parseCSVRow(line);
      if (columns.length <= nameIdx) continue;

      const name = columns[nameIdx]?.trim();
      if (!name || name.toLowerCase().includes('total') || name === headers[nameIdx] || name.toLowerCase() === 'record id') continue;

      const dateStr = columns[dateIdx]?.trim();
      const statusRaw = columns[statusIdx]?.trim();
      
      const rawProgram = (programIdx > -1 && columns[programIdx]) ? columns[programIdx].trim() : '';
      let program = rawProgram;
      
      if (rawProgram) {
          const up = rawProgram.toUpperCase();
          if (up.includes('COHORT 1')) program = 'GROW - COHORT 1';
          else if (up.includes('COHORT 2')) program = 'GROW - COHORT 2';
          else if (up.includes('GROW')) program = 'GROW';
          else if (up.includes('LEAD')) program = 'LEAD';
      }

      if (!dateStr && !statusRaw) continue;

      const empId = name; 

      if (!empMap.has(empId)) {
        empMap.set(empId, {
          id: empId,
          name: name,
          program: program || 'GROW',
          sessions: [],
          completedSessions: 0,
          noShows: 0,
          scheduledSessions: 0,
          totalSessions: 0,
        });
      }

      const emp = empMap.get(empId)!;
      
      if (program && program.trim() !== '' && (emp.program === 'GROW' || !emp.program) && program !== 'GROW') {
          emp.program = program;
      }

      const normalizedStatus = statusRaw?.toLowerCase() || '';
      let status = SessionStatus.SCHEDULED;
      
      // Updated Status Logic
      if (normalizedStatus.includes('complete') || normalizedStatus.includes('attended')) {
        status = SessionStatus.COMPLETED;
      } else if (
        normalizedStatus.includes('no show') || 
        normalizedStatus.includes('no-show') || 
        normalizedStatus.includes('noshow') || 
        normalizedStatus.includes('missed') || 
        normalizedStatus.includes('cancel') // Covers "Late Cancel"
      ) {
        status = SessionStatus.NO_SHOW;
      } else if (normalizedStatus.includes('scheduled')) {
        status = SessionStatus.SCHEDULED;
      }

      let validDate = dateStr;
      if (!dateStr) validDate = new Date().toISOString();

      emp.sessions.push({
        id: `${empId}-${i}`, 
        number: 0,
        date: validDate || '',
        status
      });
      totalSessionsParsed++;
    }

    setSessionData(Array.from(empMap.values()));
    setIsLoading(false);
    return totalSessionsParsed;
  };

  useEffect(() => {
    fetchSheetData();
    const interval = setInterval(fetchSheetData, 300000);
    return () => clearInterval(interval);
  }, []);

  // --- Render Content ---
  const renderContent = () => {
    if (isLoading && employees.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-[60vh]">
          <Loader2 className="w-12 h-12 text-boon-blue animate-spin mb-4" />
          <p className="text-boon-black font-medium">Syncing with Salesforce...</p>
        </div>
      );
    }

    if (error) {
       return (
        <div className="flex flex-col items-center justify-center h-[60vh]">
          <div className="bg-red-50 text-boon-peachDark px-6 py-8 rounded-xl text-center max-w-md border border-red-100">
            <AlertCircle className="w-10 h-10 mx-auto mb-3 text-boon-peachDark" />
            <h3 className="font-bold text-lg mb-2 text-boon-black">Connection Error</h3>
            <p className="mb-6 text-slate-600">{error}</p>
            <button onClick={fetchSheetData} className="bg-white border border-red-200 hover:bg-red-50 text-boon-peachDark px-6 py-2 rounded-lg font-bold text-sm transition-colors shadow-sm">
              Retry Connection
            </button>
          </div>
        </div>
      );
    }

    if (currentView === 'manager') {
      return (
        <EmployeeManager 
          employees={employees} 
          onAddEmployee={handleAddEmployee}
          onUpdateEmployee={handleUpdateEmployee}
          onDeleteEmployee={handleDeleteEmployee}
          isSaving={isSaving}
        />
      );
    }

    if (currentView === 'survey') {
      return <WelcomeSurveySummary />;
    }

    if (selectedEmployee) {
      return (
        <EmployeeDetail 
          employee={selectedEmployee} 
          onBack={() => setSelectedEmployee(null)} 
        />
      );
    }

    // Default: Dashboard
    const activeEmployees = dashboardEmployees.filter(e => e.totalSessions > 0).length;
    const utilization = stats.totalEmployees > 0 
        ? Math.round((activeEmployees / stats.totalEmployees) * 100) 
        : 0;
    
    // Average completed sessions per active participant
    const avgSessions = activeEmployees > 0 
        ? (stats.completedSessions / activeEmployees).toFixed(1) 
        : '0.0';

    return (
      <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto">
        <div>
          <div className="flex items-center gap-3">
             <h1 className="text-3xl font-black text-boon-black mb-2 tracking-tight uppercase">Session Tracking</h1>
             <span className="px-3 py-1 bg-boon-blueLight/30 text-boon-blue rounded-lg text-xs font-bold uppercase tracking-wide mb-2">
               {dashboardProgramFilter}
             </span>
          </div>
          <p className="text-slate-500 flex items-center gap-2 text-sm font-medium">
            Viewing {dashboardEmployees.length} employees in this program
            {debugInfo && (
              <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-slate-100 text-slate-500 border border-slate-200">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                {debugInfo}
              </span>
            )}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
          <StatCard 
            label="Total Employees" 
            value={stats.totalEmployees} 
            icon={<Users className="w-6 h-6" />}
            variant="blue"
          />
          <StatCard 
            label="Utilization" 
            value={`${utilization}%`} 
            icon={<Percent className="w-6 h-6" />}
            variant="purple"
          />
          <StatCard 
            label="Total Sessions" 
            value={stats.totalSessions} 
            icon={<Calendar className="w-6 h-6" />}
            variant="peach"
          />
          <StatCard 
            label="Completed" 
            value={stats.completedSessions} 
            icon={<CheckCircle2 className="w-6 h-6" />}
            variant="green"
          />
          <StatCard 
            label="Avg Sessions" 
            value={avgSessions} 
            icon={<Activity className="w-6 h-6" />}
            variant="yellow"
          />
        </div>

        <div className="w-full">
           <TrendChart data={trendData} />
        </div>

        <EmployeeTable 
          employees={dashboardEmployees} 
          onSelectEmployee={setSelectedEmployee} 
        />
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-boon-neutral font-sans selection:bg-boon-blueLight selection:text-boon-blueDark">
      <Sidebar 
        onRefresh={fetchSheetData} 
        isLoading={isLoading} 
        lastUpdated={lastUpdated} 
        refreshStatus={refreshStatus}
        employeeCount={employees.length}
        currentView={currentView}
        onViewChange={setCurrentView}
        dashboardProgramFilter={dashboardProgramFilter}
        onDashboardProgramFilterChange={setDashboardProgramFilter}
        onConfigureConnection={openSetup}
      />

      <div className="md:hidden fixed w-full bg-white border-b border-slate-200 z-50 px-4 py-3 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <img src="https://res.cloudinary.com/djbo6r080/image/upload/v1764863780/Wordmark_Blue_16_aw7lvc.png" alt="Boon Insights" className="h-6 w-auto" />
          <div className="h-6 w-px bg-slate-200"></div>
          <img 
            src="https://wandpmanagement.com/wp-content/uploads/2025/06/WPLogo_Stacked_Main-01.svg" 
            alt="W&P Management" 
            className="h-8 w-auto" 
          />
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          <Menu className="w-6 h-6 text-slate-600" />
        </button>
      </div>

      <main className={`flex-1 p-4 md:p-10 md:ml-72 mt-14 md:mt-0 transition-all`}>
        {renderContent()}
      </main>
    </div>
  );
};

export default App;

import React, { useState, useMemo } from 'react';
import { Employee } from '../types';
import { Search, Plus, Save, X, Ban, UserCheck, Trash2, Edit2, ArrowUpDown, ArrowUp, ArrowDown, Filter, Loader2 } from 'lucide-react';
import { formatDate } from '../utils';

interface EmployeeManagerProps {
  employees: Employee[];
  onAddEmployee: (employee: Partial<Employee>) => void;
  onUpdateEmployee: (id: string, updates: Partial<Employee>) => void;
  onDeleteEmployee: (id: string) => void;
  isSaving?: boolean;
}

type SortField = keyof Employee;

export const EmployeeManager: React.FC<EmployeeManagerProps> = ({ employees, onAddEmployee, onUpdateEmployee, onDeleteEmployee, isSaving = false }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [programFilter, setProgramFilter] = useState<string>('all');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Sorting State
  const [sortConfig, setSortConfig] = useState<{ key: SortField; direction: 'asc' | 'desc' }>({ key: 'lastName', direction: 'asc' });
  
  // Temporary state for the row being added/edited
  const [formData, setFormData] = useState<Partial<Employee>>({});

  // Filter and Sort Logic
  const filteredAndSortedEmployees = useMemo(() => {
    let result = employees.filter(emp => {
      const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            emp.email?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesProgram = programFilter === 'all' || emp.program === programFilter;
      return matchesSearch && matchesProgram;
    });

    result = result.sort((a, b) => {
      const valA = a[sortConfig.key];
      const valB = b[sortConfig.key];
      
      if (valA === valB) return 0;
      if (valA === undefined || valA === null) return 1;
      if (valB === undefined || valB === null) return -1;
      
      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [employees, searchTerm, programFilter, sortConfig]);

  const handleSort = (key: SortField) => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleEditClick = (emp: Employee) => {
    if (isSaving) return;
    setEditingId(emp.id);
    setFormData({
      name: emp.name,
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email || '',
      program: emp.program,
      department: emp.department || '',
      jobTitle: emp.jobTitle || '',
      companyRole: emp.companyRole || '',
      startDate: emp.startDate || '',
      endDate: emp.endDate || '',
      notes: emp.notes || ''
    });
  };

  const handleCancel = () => {
    if (isSaving) return;
    setIsAdding(false);
    setEditingId(null);
    setFormData({});
  };

  const handleSave = () => {
    // Reconstruct full name from parts or inputs
    const fullName = formData.name || `${formData.firstName || ''} ${formData.lastName || ''}`.trim();
    if (!fullName) return; 

    const finalData = {
        ...formData,
        name: fullName
    };

    if (isAdding) {
      onAddEmployee({
        ...finalData,
        id: crypto.randomUUID(),
        sessions: [],
        totalSessions: 0,
        completedSessions: 0,
        noShows: 0,
        scheduledSessions: 0
      });
    } else if (editingId) {
      onUpdateEmployee(editingId, finalData);
    }
    
    handleCancel();
  };

  const handleDelete = (emp: Employee) => {
    if (isSaving) return;
    if (confirm(`Are you sure you want to permanently delete ${emp.name}? This cannot be undone.`)) {
      onDeleteEmployee(emp.id);
    }
  };

  const handleTerminate = (emp: Employee) => {
    if (isSaving) return;
    if (confirm(`Are you sure you want to terminate ${emp.name}? This will set their end date to today.`)) {
      const today = new Date().toISOString().split('T')[0];
      onUpdateEmployee(emp.id, { endDate: today });
    }
  };

  const handleRehire = (emp: Employee) => {
     if (isSaving) return;
     if (confirm(`Reactivate ${emp.name}? This will clear their termination date.`)) {
      onUpdateEmployee(emp.id, { endDate: '' });
    }
  };

  const SortIcon = ({ column }: { column: SortField }) => {
    if (sortConfig.key !== column) return <ArrowUpDown className="w-3.5 h-3.5 text-boon-blueLight ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />;
    return sortConfig.direction === 'asc' 
      ? <ArrowUp className="w-3.5 h-3.5 text-boon-blue ml-1" />
      : <ArrowDown className="w-3.5 h-3.5 text-boon-blue ml-1" />;
  };

  // Extract unique programs for filter and dropdowns
  const uniquePrograms = useMemo(() => {
    const programs = new Set(employees.map(e => e.program));
    // Ensure standard options are available
    programs.add('Grow - Cohort 1');
    programs.add('Grow - Cohort 2');
    return Array.from(programs).filter(Boolean).sort();
  }, [employees]);

  // High contrast input style
  const inputClass = "w-full bg-white text-gray-900 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-boon-blue focus:border-transparent shadow-sm transition-all placeholder-gray-400 disabled:opacity-50 disabled:bg-gray-100";

  return (
    <div className="space-y-6 animate-in fade-in duration-500 font-sans max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-black text-boon-black mb-2 uppercase tracking-tight">Employee Manager</h1>
        <p className="text-slate-500 text-sm font-bold">Manage roster, coaching programs, and employment status.</p>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl border border-boon-blueLight/30 shadow-sm">
        <div className="flex items-center gap-3 w-full md:w-auto flex-1">
          <div className="relative w-full md:w-72 group">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-boon-blue pointer-events-none group-focus-within:text-boon-blueDark" />
            <input
              type="text"
              placeholder="Find by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-boon-neutral border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-boon-blue/20 text-boon-black font-semibold placeholder-slate-400"
              aria-label="Search employees"
            />
          </div>
          
          <div className="relative w-full md:w-auto">
             <Filter aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-boon-blue pointer-events-none" />
             <select 
               aria-label="Filter employees by program"
               title="Filter employees by program"
               value={programFilter}
               onChange={(e) => setProgramFilter(e.target.value)}
               className="pl-9 pr-8 py-2.5 bg-boon-neutral border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-boon-blue/20 text-boon-black font-semibold appearance-none cursor-pointer w-full md:w-auto"
             >
               <option value="all">All Programs</option>
               {uniquePrograms.map(p => (
                 <option key={p} value={p}>{p}</option>
               ))}
             </select>
          </div>
        </div>

        <button 
          onClick={() => { setIsAdding(true); setFormData({ program: 'Grow - Cohort 1' }); }}
          disabled={isAdding || isSaving}
          className="flex items-center gap-2 bg-boon-blue text-white px-5 py-2.5 rounded-xl hover:bg-boon-blueDark transition-colors text-sm font-bold whitespace-nowrap shadow-md hover:shadow-lg transform hover:-translate-y-0.5 uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-4 h-4" />
          Add Employee
        </button>
      </div>

      <div className="bg-white border border-boon-blueLight/30 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-boon-neutral text-boon-black font-black uppercase text-xs tracking-[0.1em] border-b border-boon-blueLight/30 select-none">
              <tr>
                <th onClick={() => handleSort('firstName')} className="px-4 py-4 cursor-pointer hover:bg-boon-blueLight/20 group"><div className="flex items-center">First Name <SortIcon column="firstName"/></div></th>
                <th onClick={() => handleSort('lastName')} className="px-4 py-4 cursor-pointer hover:bg-boon-blueLight/20 group"><div className="flex items-center">Last Name <SortIcon column="lastName"/></div></th>
                <th onClick={() => handleSort('email')} className="px-4 py-4 cursor-pointer hover:bg-boon-blueLight/20 group"><div className="flex items-center">Company Email <SortIcon column="email"/></div></th>
                <th onClick={() => handleSort('program')} className="px-4 py-4 cursor-pointer hover:bg-boon-blueLight/20 group"><div className="flex items-center">Program <SortIcon column="program"/></div></th>
                <th onClick={() => handleSort('department')} className="px-4 py-4 cursor-pointer hover:bg-boon-blueLight/20 group"><div className="flex items-center">Department <SortIcon column="department"/></div></th>
                <th onClick={() => handleSort('jobTitle')} className="px-4 py-4 cursor-pointer hover:bg-boon-blueLight/20 group"><div className="flex items-center">Job Title <SortIcon column="jobTitle"/></div></th>
                <th onClick={() => handleSort('companyRole')} className="px-4 py-4 cursor-pointer hover:bg-boon-blueLight/20 group"><div className="flex items-center">Company Role <SortIcon column="companyRole"/></div></th>
                <th onClick={() => handleSort('startDate')} className="px-4 py-4 cursor-pointer hover:bg-boon-blueLight/20 group"><div className="flex items-center">Start Date <SortIcon column="startDate"/></div></th>
                <th onClick={() => handleSort('endDate')} className="px-4 py-4 cursor-pointer hover:bg-boon-blueLight/20 group"><div className="flex items-center">End Date <SortIcon column="endDate"/></div></th>
                <th className="px-4 py-4">Notes</th>
                <th className="px-4 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-boon-neutral">
              {isAdding && (
                <tr className="bg-blue-50/50">
                  <td className="px-4 py-3"><input autoFocus disabled={isSaving} className={inputClass} style={{ width: '120px' }} placeholder="First" value={formData.firstName || ''} onChange={e => setFormData({...formData, firstName: e.target.value})} /></td>
                  <td className="px-4 py-3"><input disabled={isSaving} className={inputClass} style={{ width: '120px' }} placeholder="Last" value={formData.lastName || ''} onChange={e => setFormData({...formData, lastName: e.target.value})} /></td>
                  <td className="px-4 py-3"><input disabled={isSaving} className={inputClass} style={{ width: '180px' }} placeholder="email@company.com" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} /></td>
                  <td className="px-4 py-3">
                    <select disabled={isSaving} className={inputClass} style={{ width: '160px' }} value={formData.program || ''} onChange={e => setFormData({...formData, program: e.target.value})}>
                      {uniquePrograms.map(p => (
                         <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3"><input disabled={isSaving} className={inputClass} style={{ width: '120px' }} value={formData.department || ''} onChange={e => setFormData({...formData, department: e.target.value})} /></td>
                  <td className="px-4 py-3"><input disabled={isSaving} className={inputClass} style={{ width: '120px' }} value={formData.jobTitle || ''} onChange={e => setFormData({...formData, jobTitle: e.target.value})} /></td>
                  <td className="px-4 py-3"><input disabled={isSaving} className={inputClass} style={{ width: '120px' }} value={formData.companyRole || ''} onChange={e => setFormData({...formData, companyRole: e.target.value})} /></td>
                  <td className="px-4 py-3"><input disabled={isSaving} type="date" className={inputClass} style={{ width: '130px' }} value={formData.startDate || ''} onChange={e => setFormData({...formData, startDate: e.target.value})} /></td>
                  <td className="px-4 py-3"><input disabled={isSaving} type="date" className={inputClass} style={{ width: '130px' }} value={formData.endDate || ''} onChange={e => setFormData({...formData, endDate: e.target.value})} /></td>
                  <td className="px-4 py-3"><input disabled={isSaving} className={inputClass} style={{ width: '120px' }} value={formData.notes || ''} onChange={e => setFormData({...formData, notes: e.target.value})} /></td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                       <button onClick={handleSave} disabled={isSaving} className="p-2 text-white bg-boon-green hover:bg-green-600 rounded-lg shadow-sm transition-colors disabled:opacity-50">
                         {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                       </button>
                       <button onClick={handleCancel} disabled={isSaving} className="p-2 text-white bg-boon-peachDark hover:bg-red-500 rounded-lg shadow-sm transition-colors disabled:opacity-50"><X className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              )}

              {filteredAndSortedEmployees.map(emp => {
                const isEditing = editingId === emp.id;
                const isTerminated = emp.endDate && new Date(emp.endDate) <= new Date();

                if (isEditing) {
                   return (
                    <tr key={emp.id} className="bg-blue-50/30">
                      <td className="px-4 py-3"><input disabled={isSaving} className={inputClass} style={{ width: '120px' }} value={formData.firstName || ''} onChange={e => setFormData({...formData, firstName: e.target.value})} /></td>
                      <td className="px-4 py-3"><input disabled={isSaving} className={inputClass} style={{ width: '120px' }} value={formData.lastName || ''} onChange={e => setFormData({...formData, lastName: e.target.value})} /></td>
                      <td className="px-4 py-3"><input disabled={isSaving} className={inputClass} style={{ width: '180px' }} value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} /></td>
                      <td className="px-4 py-3">
                        <select disabled={isSaving} className={inputClass} style={{ width: '160px' }} value={formData.program || ''} onChange={e => setFormData({...formData, program: e.target.value})}>
                          {uniquePrograms.map(p => (
                             <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3"><input disabled={isSaving} className={inputClass} style={{ width: '120px' }} value={formData.department || ''} onChange={e => setFormData({...formData, department: e.target.value})} /></td>
                      <td className="px-4 py-3"><input disabled={isSaving} className={inputClass} style={{ width: '120px' }} value={formData.jobTitle || ''} onChange={e => setFormData({...formData, jobTitle: e.target.value})} /></td>
                      <td className="px-4 py-3"><input disabled={isSaving} className={inputClass} style={{ width: '120px' }} value={formData.companyRole || ''} onChange={e => setFormData({...formData, companyRole: e.target.value})} /></td>
                      <td className="px-4 py-3"><input disabled={isSaving} type="date" className={inputClass} style={{ width: '130px' }} value={formData.startDate || ''} onChange={e => setFormData({...formData, startDate: e.target.value})} /></td>
                      <td className="px-4 py-3"><input disabled={isSaving} type="date" className={inputClass} style={{ width: '130px' }} value={formData.endDate || ''} onChange={e => setFormData({...formData, endDate: e.target.value})} /></td>
                      <td className="px-4 py-3"><input disabled={isSaving} className={inputClass} style={{ width: '120px' }} value={formData.notes || ''} onChange={e => setFormData({...formData, notes: e.target.value})} /></td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button onClick={handleSave} disabled={isSaving} className="p-2 text-white bg-boon-green hover:bg-green-600 rounded-lg shadow-sm transition-colors disabled:opacity-50">
                            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                          </button>
                          <button onClick={handleCancel} disabled={isSaving} className="p-2 text-white bg-boon-peachDark hover:bg-red-500 rounded-lg shadow-sm transition-colors disabled:opacity-50"><X className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                   );
                }

                return (
                  <tr key={emp.id} className={`group hover:bg-blue-50/50 transition-colors ${isTerminated ? 'bg-slate-50 opacity-60' : ''}`}>
                    <td className="px-4 py-4 font-bold text-boon-black">{emp.firstName || '-'}</td>
                    <td className="px-4 py-4 font-bold text-boon-black">
                       {emp.lastName || '-'}
                       {isTerminated && <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-red-100 text-red-600 font-extrabold uppercase">Terminated</span>}
                    </td>
                    <td className="px-4 py-4 text-slate-600 font-medium">{emp.email || '-'}</td>
                    <td className="px-4 py-4"><span className="px-2 py-0.5 bg-boon-blueLight/30 text-boon-blue rounded text-xs font-extrabold uppercase tracking-wide">{emp.program}</span></td>
                    <td className="px-4 py-4 text-slate-600">{emp.department || '-'}</td>
                    <td className="px-4 py-4 text-slate-600">{emp.jobTitle || '-'}</td>
                    <td className="px-4 py-4 text-slate-600">{emp.companyRole || '-'}</td>
                    <td className="px-4 py-4 text-slate-600 font-medium">{emp.startDate ? formatDate(emp.startDate) : '-'}</td>
                    <td className="px-4 py-4 text-slate-600 font-medium">{emp.endDate ? formatDate(emp.endDate) : '-'}</td>
                    <td className="px-4 py-4 text-slate-500 text-xs max-w-[150px] truncate font-medium" title={emp.notes}>{emp.notes || '-'}</td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button onClick={() => handleEditClick(emp)} disabled={isSaving} className="p-1.5 text-boon-blue hover:bg-blue-50 rounded disabled:opacity-30" title="Edit Details">
                           <Edit2 className="w-4 h-4" />
                         </button>
                         {isTerminated ? (
                           <button onClick={() => handleRehire(emp)} disabled={isSaving} className="p-1.5 text-boon-green hover:bg-green-50 rounded disabled:opacity-30" title="Reactivate Employee">
                             <UserCheck className="w-4 h-4" />
                           </button>
                         ) : (
                           <button onClick={() => handleTerminate(emp)} disabled={isSaving} className="p-1.5 text-boon-peachDark hover:bg-red-50 rounded disabled:opacity-30" title="Terminate Employee">
                             <Ban className="w-4 h-4" />
                           </button>
                         )}
                         <button onClick={() => handleDelete(emp)} disabled={isSaving} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded disabled:opacity-30" title="Delete Employee">
                           <Trash2 className="w-4 h-4" />
                         </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              
              {filteredAndSortedEmployees.length === 0 && !isAdding && (
                 <tr>
                   <td colSpan={11} className="px-6 py-12 text-center text-slate-400">
                     <p className="font-bold">No employees found matching your filters.</p>
                   </td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
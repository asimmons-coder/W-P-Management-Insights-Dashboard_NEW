import React, { useState, useMemo } from 'react';
import { Employee } from '../types';
import { Search, ArrowUpDown, ArrowUp, ArrowDown, Filter, X } from 'lucide-react';

interface EmployeeTableProps {
  employees: Employee[];
  onSelectEmployee: (employee: Employee) => void;
}

type SortKey = 'name' | 'program' | 'completedSessions' | 'noShows' | 'scheduledSessions' | 'totalSessions';
type SortDirection = 'asc' | 'desc';
type StatusFilter = 'all' | 'has-completed' | 'has-noshows' | 'has-scheduled';

export const EmployeeTable: React.FC<EmployeeTableProps> = ({ employees, onSelectEmployee }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Handle sorting when a header is clicked
  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      // Default to descending for numbers (stats), ascending for text (name)
      setSortDirection(key === 'name' || key === 'program' ? 'asc' : 'desc');
    }
  };

  // Filter and Sort Data
  const filteredAndSortedEmployees = useMemo(() => {
    return employees
      .filter((emp) => {
        // Text Search
        const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              emp.program.toLowerCase().includes(searchTerm.toLowerCase());
        
        // Status Filter
        let matchesStatus = true;
        if (statusFilter === 'has-noshows') matchesStatus = emp.noShows > 0;
        if (statusFilter === 'has-completed') matchesStatus = emp.completedSessions > 0;
        if (statusFilter === 'has-scheduled') matchesStatus = emp.scheduledSessions > 0;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const valA = a[sortKey];
        const valB = b[sortKey];

        if (typeof valA === 'string' && typeof valB === 'string') {
          return sortDirection === 'asc' 
            ? valA.localeCompare(valB) 
            : valB.localeCompare(valA);
        }
        
        // Number sort
        return sortDirection === 'asc' 
          ? (valA as number) - (valB as number) 
          : (valB as number) - (valA as number);
      });
  }, [employees, searchTerm, statusFilter, sortKey, sortDirection]);

  // Helper to render sort arrow icon
  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortKey !== column) return <ArrowUpDown className="w-3.5 h-3.5 text-boon-blueLight ml-1.5 opacity-0 group-hover:opacity-100 transition-opacity" />;
    return sortDirection === 'asc' 
      ? <ArrowUp className="w-3.5 h-3.5 text-boon-blue ml-1.5" />
      : <ArrowDown className="w-3.5 h-3.5 text-boon-blue ml-1.5" />;
  };

  return (
    <div className="space-y-4 font-sans">
      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row gap-3 justify-between items-start md:items-center bg-white p-4 rounded-2xl border border-boon-blueLight/30 shadow-sm">
        
        {/* Search Input */}
        <div className="relative w-full md:w-64 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-boon-blue group-focus-within:text-boon-blueDark transition-colors" />
          <input
            type="text"
            placeholder="Search name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-8 py-3 bg-boon-neutral border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-boon-blue/20 text-boon-black font-semibold placeholder-slate-400 transition-all"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-boon-peachDark"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <Filter className="w-4 h-4 text-boon-blue hidden md:block" />
          <span className="text-sm text-boon-black font-extrabold hidden md:block uppercase tracking-wider text-xs">Filter:</span>
          
          <div className="flex bg-boon-neutral p-1.5 rounded-xl">
            <button 
              onClick={() => setStatusFilter('all')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all uppercase tracking-wide ${statusFilter === 'all' ? 'bg-white text-boon-blue shadow-sm' : 'text-slate-500 hover:text-boon-black'}`}
            >
              All
            </button>
            <button 
              onClick={() => setStatusFilter('has-completed')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all uppercase tracking-wide ${statusFilter === 'has-completed' ? 'bg-white text-boon-green shadow-sm' : 'text-slate-500 hover:text-boon-black'}`}
            >
              Completed
            </button>
             <button 
              onClick={() => setStatusFilter('has-noshows')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all uppercase tracking-wide ${statusFilter === 'has-noshows' ? 'bg-white text-boon-peachDark shadow-sm' : 'text-slate-500 hover:text-boon-black'}`}
            >
              No-Shows
            </button>
            <button 
              onClick={() => setStatusFilter('has-scheduled')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all uppercase tracking-wide ${statusFilter === 'has-scheduled' ? 'bg-white text-boon-blue shadow-sm' : 'text-slate-500 hover:text-boon-black'}`}
            >
              Scheduled
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-boon-blueLight/30 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-boon-neutral text-boon-black font-black uppercase text-xs tracking-[0.1em] border-b border-boon-blueLight/30 select-none">
              <tr>
                <th 
                  className="px-6 py-5 cursor-pointer hover:bg-boon-blueLight/20 transition-colors group"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center">
                    Employee Name
                    <SortIcon column="name" />
                  </div>
                </th>
                <th 
                  className="px-6 py-5 cursor-pointer hover:bg-boon-blueLight/20 transition-colors group"
                  onClick={() => handleSort('program')}
                >
                   <div className="flex items-center">
                    Program
                    <SortIcon column="program" />
                  </div>
                </th>
                <th 
                  className="px-6 py-5 text-center cursor-pointer hover:bg-boon-blueLight/20 transition-colors group"
                  onClick={() => handleSort('completedSessions')}
                >
                  <div className="flex items-center justify-center">
                    Completed
                    <SortIcon column="completedSessions" />
                  </div>
                </th>
                <th 
                  className="px-6 py-5 text-center cursor-pointer hover:bg-boon-blueLight/20 transition-colors group"
                  onClick={() => handleSort('noShows')}
                >
                  <div className="flex items-center justify-center">
                    No-Shows
                    <SortIcon column="noShows" />
                  </div>
                </th>
                <th 
                  className="px-6 py-5 text-center cursor-pointer hover:bg-boon-blueLight/20 transition-colors group"
                  onClick={() => handleSort('scheduledSessions')}
                >
                  <div className="flex items-center justify-center">
                    Scheduled
                    <SortIcon column="scheduledSessions" />
                  </div>
                </th>
                <th 
                  className="px-6 py-5 text-center cursor-pointer hover:bg-boon-blueLight/20 transition-colors group"
                  onClick={() => handleSort('totalSessions')}
                >
                  <div className="flex items-center justify-center">
                    Total
                    <SortIcon column="totalSessions" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-boon-neutral">
              {filteredAndSortedEmployees.map((emp) => (
                <tr 
                  key={emp.id} 
                  onClick={() => onSelectEmployee(emp)}
                  className="hover:bg-blue-50/50 cursor-pointer transition-colors duration-150 group"
                >
                  <td className="px-6 py-4 font-bold text-boon-black text-base">{emp.name}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-extrabold bg-boon-blueLight/30 text-boon-blue uppercase tracking-wide">
                      {emp.program}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {emp.completedSessions > 0 ? (
                      <span className="font-extrabold text-boon-black bg-boon-green px-3 py-1 rounded-full">{emp.completedSessions}</span>
                    ) : (
                      <span className="text-slate-300 font-bold">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {emp.noShows > 0 ? (
                      <span className="font-extrabold text-white bg-boon-peachDark px-3 py-1 rounded-full shadow-sm">{emp.noShows}</span>
                    ) : (
                      <span className="text-slate-300 font-bold">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center text-slate-500 font-bold">
                    {emp.scheduledSessions > 0 ? emp.scheduledSessions : <span className="text-slate-300">-</span>}
                  </td>
                  <td className="px-6 py-4 text-center text-boon-black font-black text-lg group-hover:text-boon-blue transition-colors">{emp.totalSessions}</td>
                </tr>
              ))}
              {filteredAndSortedEmployees.length === 0 && (
                 <tr>
                   <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                     <div className="flex flex-col items-center gap-2">
                        <Search className="w-8 h-8 text-boon-blueLight" />
                        <p>No employees match your filters.</p>
                        <button 
                          onClick={() => { setSearchTerm(''); setStatusFilter('all'); }}
                          className="text-sm text-boon-blue hover:text-boon-blueDark hover:underline mt-1 font-bold"
                        >
                          Clear all filters
                        </button>
                     </div>
                   </td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="bg-boon-neutral/50 px-6 py-3 border-t border-boon-blueLight/30 text-xs text-slate-500 flex justify-between items-center font-bold uppercase tracking-wide">
           <span>Showing {filteredAndSortedEmployees.length} of {employees.length} employees</span>
           {sortKey && (
             <span>Sorted by <span className="text-boon-blue">{sortKey.replace(/([A-Z])/g, ' $1').trim()}</span> ({sortDirection})</span>
           )}
        </div>
      </div>
    </div>
  );
};
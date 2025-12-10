import React from 'react';
import { Employee, SessionStatus } from '../types';
import { SessionCard } from './SessionCard';
import { X, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';

interface EmployeeDetailProps {
  employee: Employee;
  onBack: () => void;
}

export const EmployeeDetail: React.FC<EmployeeDetailProps> = ({ employee, onBack }) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300 font-sans max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-4xl font-black text-boon-black uppercase tracking-tight">
            {employee.name}
          </h1>
          <p className="text-boon-blue font-bold mt-1 text-lg uppercase tracking-wide">{employee.program} Program</p>
        </div>
        
        <button 
          onClick={onBack}
          className="p-3 hover:bg-slate-200 rounded-full text-slate-400 hover:text-boon-black transition-colors"
        >
          <X className="w-8 h-8" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {employee.sessions.map((session) => (
          <SessionCard key={session.id} session={session} />
        ))}
        {employee.sessions.length === 0 && (
          <div className="col-span-full py-16 text-center text-slate-400 bg-white rounded-3xl border-2 border-dashed border-slate-200">
            <p className="font-bold text-lg">No sessions recorded.</p>
          </div>
        )}
      </div>

      {/* Footer Legend & Summary */}
      <div className="mt-8 flex flex-col md:flex-row gap-6 justify-between items-stretch">
        
        {/* Total Completed Card */}
        <div className="bg-boon-blue text-white rounded-3xl p-8 shadow-md min-w-[240px] flex flex-col justify-center relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:scale-125 transition-transform duration-700"></div>
           <div className="text-sm font-black opacity-90 uppercase tracking-[0.15em] z-10 relative">Total Completed</div>
           <div className="text-6xl font-extrabold mt-3 z-10 relative">{employee.completedSessions} <span className="text-2xl font-bold opacity-70">sessions</span></div>
        </div>

        {/* Legend */}
        <div className="bg-white rounded-3xl p-8 flex flex-col justify-center gap-6 min-w-[320px] border border-boon-blueLight/30 shadow-sm">
          <h4 className="font-black text-boon-black uppercase tracking-widest text-xs">Legend</h4>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-lg bg-boon-green shadow-sm flex-shrink-0"></div>
              <div>
                 <div className="text-sm font-extrabold text-boon-black uppercase">Completed</div>
                 <div className="text-xs text-slate-500 font-medium">Session attended</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-lg bg-boon-peachDark shadow-sm flex-shrink-0"></div>
              <div>
                 <div className="text-sm font-extrabold text-boon-black uppercase">No-Show</div>
                 <div className="text-xs text-slate-500 font-medium">Late Cancel or Missed</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-lg bg-white border-2 border-boon-blueLight shadow-sm flex-shrink-0"></div>
               <div>
                 <div className="text-sm font-extrabold text-boon-black uppercase">Scheduled</div>
                 <div className="text-xs text-slate-500 font-medium">Upcoming session</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
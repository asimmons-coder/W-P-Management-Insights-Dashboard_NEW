
import React from 'react';
import { Users, BarChart3, RefreshCw, Cloud, Briefcase, Clock, Check, ChevronRight, Settings, FileText } from 'lucide-react';

interface SidebarProps {
  onRefresh: () => void;
  isLoading: boolean;
  lastUpdated: Date | null;
  refreshStatus?: 'idle' | 'success' | 'error';
  employeeCount?: number;
  currentView: 'dashboard' | 'manager' | 'survey';
  onViewChange: (view: 'dashboard' | 'manager' | 'survey') => void;
  dashboardProgramFilter: string;
  onDashboardProgramFilterChange: (program: string) => void;
  onConfigureConnection: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  onRefresh, 
  isLoading, 
  lastUpdated,
  refreshStatus = 'idle',
  employeeCount = 0,
  currentView,
  onViewChange,
  dashboardProgramFilter,
  onDashboardProgramFilterChange,
  onConfigureConnection
}) => {
  const getButtonClass = (view: 'dashboard' | 'manager' | 'survey') => {
    const baseClass = "w-full flex items-center gap-3 px-5 py-4 text-sm font-bold rounded-2xl transition-all duration-200";
    if (currentView === view) {
      return `${baseClass} bg-boon-blue text-white shadow-lg transform scale-[1.02]`;
    }
    return `${baseClass} text-slate-500 hover:bg-slate-100 hover:text-boon-black`;
  };

  const getSubTabClass = (filterName: string) => {
    const isActive = dashboardProgramFilter === filterName;
    return `w-full text-left px-4 py-3 text-xs font-bold rounded-xl transition-colors flex items-center justify-between group uppercase tracking-wider ${
      isActive 
        ? 'text-boon-blue bg-blue-50/80' 
        : 'text-slate-400 hover:text-boon-blue hover:bg-slate-50'
    }`;
  };

  return (
    <aside className="w-72 bg-white border-r border-slate-100 min-h-screen flex flex-col fixed left-0 top-0 hidden md:flex z-50 font-sans shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
      <div className="p-8 flex items-center gap-5">
        {/* Logos */}
        <img 
          src="https://res.cloudinary.com/djbo6r080/image/upload/v1764863780/Wordmark_Blue_16_aw7lvc.png" 
          alt="Boon Insights" 
          className="h-7 w-auto" 
        />
        <div className="h-8 w-px bg-slate-200 rounded-full"></div>
        <img 
          src="https://wandpmanagement.com/wp-content/uploads/2025/06/WPLogo_Stacked_Main-01.svg" 
          alt="W&P Management" 
          className="h-9 w-auto opacity-70 grayscale hover:grayscale-0 transition-all duration-300" 
        />
      </div>
      
      <nav className="flex-1 px-6 space-y-3 mt-2">
        <div>
          <button 
            onClick={() => onViewChange('dashboard')}
            className={getButtonClass('dashboard')}
          >
            <Users className={`w-5 h-5 ${currentView === 'dashboard' ? 'text-white' : 'text-slate-400'}`} />
            SESSION TRACKING
          </button>
          
          {/* Subtabs for Session Tracking */}
          {currentView === 'dashboard' && (
            <div className="ml-5 mt-2 space-y-1 pl-5 border-l-2 border-slate-100">
              <button 
                onClick={() => onDashboardProgramFilterChange('GROW - COHORT 1')}
                className={getSubTabClass('GROW - COHORT 1')}
              >
                Grow - Cohort 1
                {dashboardProgramFilter === 'GROW - COHORT 1' && <ChevronRight className="w-3 h-3" />}
              </button>
              <button 
                onClick={() => onDashboardProgramFilterChange('GROW - COHORT 2')}
                className={getSubTabClass('GROW - COHORT 2')}
              >
                Grow - Cohort 2
                {dashboardProgramFilter === 'GROW - COHORT 2' && <ChevronRight className="w-3 h-3" />}
              </button>
            </div>
          )}
        </div>

        <button 
          onClick={() => onViewChange('manager')}
          className={getButtonClass('manager')}
        >
          <Briefcase className={`w-5 h-5 ${currentView === 'manager' ? 'text-white' : 'text-slate-400'}`} />
          EMPLOYEE MANAGER
        </button>

        <button 
          onClick={() => onViewChange('survey')}
          className={getButtonClass('survey')}
        >
          <FileText className={`w-5 h-5 ${currentView === 'survey' ? 'text-white' : 'text-slate-400'}`} />
          WELCOME SURVEY
        </button>
      </nav>

      <div className="p-6 border-t border-slate-100">
        <div className="bg-boon-neutral rounded-2xl p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
             <Cloud className="w-3 h-3" />
             Data Source
          </div>
          
          <div className="flex items-center justify-between text-xs">
             <span className="font-extrabold text-boon-black">Salesforce (Live)</span>
             <button 
               onClick={onConfigureConnection}
               className="text-slate-400 hover:text-boon-blue p-1 rounded transition-colors"
               title="Configure Sheet Connection"
             >
               <Settings className="w-3 h-3" />
             </button>
          </div>

          <button 
            onClick={onRefresh}
            disabled={isLoading}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-bold rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden shadow-sm uppercase tracking-wide
              ${refreshStatus === 'success' 
                ? 'bg-boon-green text-boon-black' 
                : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
              }`}
          >
            {refreshStatus === 'success' ? (
              <>
                <Check className="w-3 h-3 animate-in zoom-in duration-300" />
                <span>Synced!</span>
              </>
            ) : (
              <>
                <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
                <span>{isLoading ? 'Syncing...' : 'Refresh Data'}</span>
              </>
            )}
          </button>
          
          {lastUpdated && (
            <div className="flex items-center justify-center gap-1 mt-1 text-[10px] text-slate-400 font-bold uppercase tracking-wide">
              <Clock className="w-3 h-3" />
              <span>{lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

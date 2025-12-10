import React from 'react';
import { Session, SessionStatus } from '../types';
import { formatDate } from '../utils';

interface SessionCardProps {
  session: Session;
}

export const SessionCard: React.FC<SessionCardProps> = ({ session }) => {
  let bgClass = 'bg-white';
  let borderClass = 'border-slate-100';
  let textClass = 'text-boon-black';
  let statusBadgeClass = '';
  let statusLabel = '';

  switch (session.status) {
    case SessionStatus.COMPLETED:
      bgClass = 'bg-boon-green'; 
      borderClass = 'border-boon-green';
      textClass = 'text-boon-black';
      statusBadgeClass = 'bg-white/30 text-boon-black';
      statusLabel = 'Completed';
      break;
    case SessionStatus.NO_SHOW:
      bgClass = 'bg-boon-peachDark'; 
      borderClass = 'border-boon-peachDark';
      textClass = 'text-white';
      statusBadgeClass = 'bg-white/20 text-white';
      statusLabel = 'No-Show';
      break;
    case SessionStatus.SCHEDULED:
      bgClass = 'bg-white';
      borderClass = 'border-boon-blueLight';
      textClass = 'text-boon-black';
      statusBadgeClass = 'bg-boon-blueLight/30 text-boon-blue';
      statusLabel = 'Scheduled';
      break;
  }

  return (
    <div className={`${bgClass} border-2 ${borderClass} rounded-3xl p-6 shadow-sm min-h-[140px] flex flex-col justify-between transition-all hover:shadow-lg hover:-translate-y-1 relative overflow-hidden group`}>
       {/* Decorative Elements for visual interest */}
       {session.status === SessionStatus.SCHEDULED && (
         <div className="absolute top-0 right-0 w-20 h-20 bg-boon-blueLight opacity-20 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-125"></div>
       )}
       {session.status === SessionStatus.COMPLETED && (
         <div className="absolute bottom-0 right-0 w-24 h-24 bg-white opacity-20 rounded-full blur-xl -mr-6 -mb-6"></div>
       )}

      <div className="z-10">
        <div className={`text-2xl font-extrabold ${textClass}`}>Session {session.number}</div>
        <div className={`text-sm font-semibold ${textClass} opacity-80 mt-1 uppercase tracking-wide`}>{formatDate(session.date)}</div>
      </div>
      
      <div className="mt-4 z-10">
        <span className={`inline-block px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${statusBadgeClass}`}>
          {statusLabel}
        </span>
      </div>
    </div>
  );
};
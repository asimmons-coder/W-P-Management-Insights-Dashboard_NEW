import React from 'react';

interface StatCardProps {
  label: string;
  value: number | string;
  icon?: React.ReactNode;
  variant?: 'blue' | 'peach' | 'green' | 'purple' | 'yellow';
}

const BoonSmileIcon = () => (
  <svg viewBox="0 0 40 20" className="w-full h-full text-current fill-none stroke-current stroke-[3] stroke-linecap-round">
    <path d="M2 2 C 10 20, 30 20, 38 8" />
  </svg>
);

export const StatCard: React.FC<StatCardProps> = ({ label, value, icon, variant = 'blue' }) => {
  const getColors = () => {
    switch (variant) {
      case 'peach':
        return 'bg-boon-peach text-white';
      case 'green':
        return 'bg-boon-green text-boon-black';
      case 'purple':
        return 'bg-boon-purple text-white';
      case 'yellow':
        return 'bg-boon-yellow text-boon-black';
      case 'blue':
      default:
        return 'bg-boon-blue text-white';
    }
  };

  const isDarkText = variant === 'green' || variant === 'yellow';
  const textColorClass = isDarkText ? 'text-boon-black' : 'text-white';

  return (
    <div className={`${getColors()} p-5 rounded-[1.5rem] shadow-lg transform transition-all hover:-translate-y-1 flex flex-col justify-between h-32 relative overflow-hidden group border-2 border-white/10`}>
      {/* Decorative Brand Shapes */}
      <div className="absolute -right-6 -top-6 w-24 h-24 bg-white opacity-10 rounded-full blur-2xl group-hover:scale-110 transition-transform duration-700"></div>
      <div className="absolute -left-6 -bottom-6 w-20 h-20 bg-black opacity-5 rounded-full blur-xl"></div>
      
      {/* Optional: subtle smile icon in background */}
      <div className="absolute right-3 bottom-3 w-10 h-5 opacity-20 rotate-[-10deg]">
        <BoonSmileIcon />
      </div>

      <div className="flex justify-between items-start z-10 relative">
        <h3 className={`text-[10px] font-black uppercase tracking-[0.15em] ${textColorClass} opacity-90`}>{label}</h3>
        {icon && <div className={`${textColorClass} opacity-90 scale-90`}>{icon}</div>}
      </div>
      <div className={`text-4xl font-extrabold z-10 relative mt-auto ${textColorClass}`}>{value}</div>
    </div>
  );
};
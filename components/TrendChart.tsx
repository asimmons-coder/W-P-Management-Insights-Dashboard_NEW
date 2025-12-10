import React, { useState, useMemo } from 'react';
import { TrendDataPoint } from '../utils';
import { TrendingUp } from 'lucide-react';

interface TrendChartProps {
  data: TrendDataPoint[];
}

export const TrendChart: React.FC<TrendChartProps> = ({ data }) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const { points, maxValue } = useMemo(() => {
    if (!data.length) return { points: [], maxValue: 0 };
    
    const maxVal = Math.max(...data.map(d => d.value)) || 1;
    // Add 20% headroom for better visuals
    const maxValue = Math.ceil(maxVal * 1.2);
    
    const width = 1000;
    const height = 300;
    const padding = { top: 30, right: 30, bottom: 40, left: 40 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const points = data.map((d, i) => {
      // Avoid division by zero if only 1 point
      const xProgress = data.length > 1 ? i / (data.length - 1) : 0.5;
      const x = padding.left + xProgress * chartWidth;
      const y = height - padding.bottom - (d.value / maxValue) * chartHeight;
      return { x, y, ...d };
    });

    return { points, maxValue };
  }, [data]);

  if (!data.length) return null;

  const width = 1000;
  const height = 300;
  const padding = { top: 30, right: 30, bottom: 40, left: 40 };

  // Generate SVG path commands
  const linePath = points.length > 1 
    ? "M " + points.map(p => `${p.x},${p.y}`).join(" L ")
    : points.length === 1 
      ? `M ${points[0].x-10},${points[0].y} L ${points[0].x+10},${points[0].y}` // small line for single point
      : "";

  const areaPath = points.length > 1
    ? `${linePath} L ${points[points.length-1].x},${height - padding.bottom} L ${points[0].x},${height - padding.bottom} Z`
    : "";

  return (
    <div className="bg-white p-6 rounded-3xl border border-boon-blueLight/30 shadow-sm animate-in fade-in duration-700 font-sans">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2.5 bg-blue-50 text-boon-blue rounded-xl">
           <TrendingUp className="w-5 h-5" />
        </div>
        <h3 className="text-sm font-black text-boon-black uppercase tracking-[0.1em]">Completed Sessions Trend</h3>
      </div>
      
      <div className="w-full aspect-[3/1] min-h-[250px] relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible select-none">
          {/* Defs for Gradients/Shadows */}
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#466FF6" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#466FF6" stopOpacity="0" />
            </linearGradient>
            <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000" floodOpacity="0.1"/>
            </filter>
          </defs>

          {/* Grid Lines (Horizontal) */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
             const val = Math.round(t * maxValue);
             const y = height - padding.bottom - (t * (height - padding.top - padding.bottom));
             return (
               <g key={t}>
                 <line 
                   x1={padding.left} 
                   y1={y} 
                   x2={width - padding.right} 
                   y2={y} 
                   stroke="#F0F3F7" 
                   strokeWidth="1.5" 
                   strokeDasharray={t === 0 ? "" : "6 6"}
                 />
                 <text 
                   x={padding.left - 12} 
                   y={y + 4} 
                   textAnchor="end" 
                   className="text-[11px] fill-slate-400 font-bold"
                 >
                   {val}
                 </text>
               </g>
             );
          })}

          {/* Area Fill */}
          <path d={areaPath} fill="url(#chartGradient)" />

          {/* Main Line */}
          <path 
            d={linePath} 
            fill="none" 
            stroke="#466FF6" 
            strokeWidth="4" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />

          {/* Data Points (Dots) */}
          {points.map((p, i) => (
             <circle 
               key={i} 
               cx={p.x} 
               cy={p.y} 
               r={hoveredIndex === i ? 7 : 4} 
               className={`transition-all duration-200 ${hoveredIndex === i ? 'fill-boon-blue stroke-white stroke-[3px]' : 'fill-white stroke-boon-blue stroke-[2px]'}`}
               style={{ opacity: hoveredIndex === i || data.length < 15 ? 1 : 0 }}
             />
          ))}

          {/* X Axis Labels */}
          {points.map((p, i) => {
             const skip = Math.ceil(data.length / 8); 
             const showLabel = i % skip === 0;
             if (!showLabel) return null;
             
             return (
               <text 
                 key={i} 
                 x={p.x} 
                 y={height - 10} 
                 textAnchor="middle" 
                 className="text-[11px] fill-slate-500 font-bold uppercase tracking-wide"
               >
                 {p.label}
               </text>
             );
          })}

          {/* Interaction Layer */}
          {points.map((p, i) => {
             const segmentWidth = (width - padding.left - padding.right) / (data.length - 1 || 1);
             return (
               <rect
                 key={i}
                 x={p.x - segmentWidth / 2}
                 y={0}
                 width={segmentWidth}
                 height={height}
                 fill="transparent"
                 onMouseEnter={() => setHoveredIndex(i)}
                 onMouseLeave={() => setHoveredIndex(null)}
                 className="cursor-crosshair"
               />
             );
          })}
          
          {/* Tooltip */}
          {hoveredIndex !== null && (
            <g transform={`translate(${points[hoveredIndex].x}, ${points[hoveredIndex].y - 15})`} style={{ pointerEvents: 'none' }}>
               <g transform="translate(0, -35)">
                 <rect x="-45" y="0" width="90" height="42" rx="10" fill="#2E353D" filter="url(#shadow)" />
                 <path d="M -6 42 L 0 48 L 6 42 Z" fill="#2E353D" />
                 <text x="0" y="15" textAnchor="middle" fill="#CCD9FF" className="text-[10px] uppercase font-black tracking-widest">
                   {data[hoveredIndex].label}
                 </text>
                 <text x="0" y="32" textAnchor="middle" fill="white" className="text-[14px] font-bold">
                   {data[hoveredIndex].value} sessions
                 </text>
               </g>
            </g>
          )}

        </svg>
      </div>
    </div>
  );
};
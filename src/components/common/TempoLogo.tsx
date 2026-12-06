import React from 'react';

interface TempoLogoProps {
  light?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const TempoLogo: React.FC<TempoLogoProps> = ({ light = false, size = 'md' }) => {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex ${iconSize} items-center justify-center rounded-xl bg-gradient-to-br from-tempo-electric to-tempo-teal text-white shadow-sm`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 7h14" />
          <path d="M12 7v11" />
          <path d="M8.5 14.5 12 18l3.5-3.5" />
        </svg>
      </div>
      <div className="leading-none">
        <span
          className={`block font-extrabold tracking-tight ${textSize} ${
            light ? 'text-white' : 'text-tempo-navy dark:text-white'
          }`}
        >
          TEMPO
        </span>
        <span
          className={`block text-[10px] font-medium tracking-wider uppercase ${
            light ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          Debt & Receivable
        </span>
      </div>
    </div>
  );
};

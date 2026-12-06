import React from 'react';

export const LoadingSpinner: React.FC<{ label?: string; fullScreen?: boolean }> = ({
  label = 'Memuat data...',
  fullScreen = false,
}) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-slate-200 border-t-tempo-electric dark:border-slate-700 dark:border-t-tempo-teal" />
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-tempo-surface dark:bg-tempo-surface-dark">
        {content}
      </div>
    );
  }

  return content;
};

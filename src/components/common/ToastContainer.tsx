import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed right-4 top-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5 sm:right-6 sm:top-6">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        const borderClass = isSuccess
          ? 'border-emerald-200 dark:border-emerald-800/60'
          : isError
          ? 'border-red-200 dark:border-red-800/60'
          : 'border-blue-200 dark:border-blue-800/60';

        const iconColor = isSuccess
          ? 'text-emerald-600 dark:text-emerald-400'
          : isError
          ? 'text-red-600 dark:text-red-400'
          : 'text-tempo-electric';

        return (
          <div
            key={toast.id}
            className={`flex items-start gap-3 rounded-2xl border bg-white/95 p-3.5 shadow-card-hover backdrop-blur-md animate-slideUp dark:bg-tempo-card-dark/95 ${borderClass}`}
          >
            <div className={`mt-0.5 shrink-0 ${iconColor}`}>
              {isSuccess ? (
                <CheckCircle2 size={18} />
              ) : isError ? (
                <AlertCircle size={18} />
              ) : (
                <Info size={18} />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 dark:text-white">{toast.title}</p>
              {toast.message && (
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

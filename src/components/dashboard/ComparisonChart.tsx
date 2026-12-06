import React from 'react';
import { formatRupiah } from '../../utils/format';

interface ComparisonChartProps {
  totalReceivable: number;
  totalPayable: number;
  paidCount: number;
  unpaidCount: number;
}

export const ComparisonChart: React.FC<ComparisonChartProps> = ({
  totalReceivable,
  totalPayable,
  paidCount,
  unpaidCount,
}) => {
  const sum = totalReceivable + totalPayable;
  const receivablePct = sum > 0 ? Math.round((totalReceivable / sum) * 100) : 50;
  const payablePct = sum > 0 ? 100 - receivablePct : 50;

  const totalTx = paidCount + unpaidCount;
  const paidPct = totalTx > 0 ? Math.round((paidCount / totalTx) * 100) : 0;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-tempo-card-dark">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Perbandingan Utang & Piutang Aktif
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Proporsi sisa kewajiban dan tagihan berjalan
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          Real-time
        </span>
      </div>

      {/* Horizontal Split Bar */}
      <div className="mt-5">
        <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          {sum === 0 ? (
            <div className="h-full w-full bg-slate-200 dark:bg-slate-700" />
          ) : (
            <>
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-tempo-teal transition-all duration-500"
                style={{ width: `${receivablePct}%` }}
                title={`Piutang: ${formatRupiah(totalReceivable)}`}
              />
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-red-500 transition-all duration-500"
                style={{ width: `${payablePct}%` }}
                title={`Utang: ${formatRupiah(totalPayable)}`}
              />
            </>
          )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-emerald-50/70 p-3 dark:bg-emerald-950/30">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                Piutang ({sum > 0 ? `${receivablePct}%` : '0%'})
              </span>
            </div>
            <p className="mt-1 text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
              {formatRupiah(totalReceivable)}
            </p>
          </div>

          <div className="rounded-xl bg-rose-50/70 p-3 dark:bg-rose-950/30">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                Utang ({sum > 0 ? `${payablePct}%` : '0%'})
              </span>
            </div>
            <p className="mt-1 text-sm font-extrabold text-rose-700 dark:text-rose-400">
              {formatRupiah(totalPayable)}
            </p>
          </div>
        </div>
      </div>

      {/* Rasio Pelunasan */}
      <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-600 dark:text-slate-300">
            Tingkat Pelunasan Transaksi
          </span>
          <span className="font-bold text-tempo-electric dark:text-tempo-teal">
            {paidCount} dari {totalTx} lunas ({paidPct}%)
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-tempo-electric transition-all duration-500 dark:bg-tempo-teal"
            style={{ width: `${paidPct}%` }}
          />
        </div>
      </div>
    </div>
  );
};

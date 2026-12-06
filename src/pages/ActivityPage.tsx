import React, { useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Edit3,
  PlusCircle,
  RotateCcw,
  Trash2,
  Wallet,
} from 'lucide-react';
import { ActivityAction, ActivityLog } from '../types';
import { formatDateID, formatRupiah } from '../utils/format';
import { EmptyState } from '../components/common/EmptyState';

interface ActivityPageProps {
  logs: ActivityLog[];
}

const ACTION_META: Record<
  ActivityAction,
  { label: string; badgeClass: string; icon: React.FC<{ size?: number }> }
> = {
  created: {
    label: 'Transaksi Baru',
    badgeClass:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
    icon: PlusCircle,
  },
  updated: {
    label: 'Transaksi Diedit',
    badgeClass:
      'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
    icon: Edit3,
  },
  payment_added: {
    label: 'Pembayaran Dicatat',
    badgeClass:
      'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300',
    icon: Wallet,
  },
  marked_paid: {
    label: 'Ditandai Lunas',
    badgeClass:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
    icon: CheckCircle2,
  },
  soft_deleted: {
    label: 'Dipindahkan ke Sampah',
    badgeClass:
      'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
    icon: Trash2,
  },
  restored: {
    label: 'Dipulihkan',
    badgeClass:
      'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300',
    icon: RotateCcw,
  },
  permanently_deleted: {
    label: 'Dihapus Permanen',
    badgeClass:
      'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
    icon: Trash2,
  },
};

export const ActivityPage: React.FC<ActivityPageProps> = ({ logs }) => {
  const [filterAction, setFilterAction] = useState<'all' | ActivityAction>('all');

  const filteredLogs = useMemo(() => {
    if (filterAction === 'all') return logs;
    return logs.filter((l) => l.action === filterAction);
  }, [logs, filterAction]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
            Riwayat Aktivitas
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Jejak audit seluruh perubahan data transaksi Anda (tetap tersimpan meski transaksi dihapus).
          </p>
        </div>

        <select
          value={filterAction}
          onChange={(e) =>
            setFilterAction(e.target.value as 'all' | ActivityAction)
          }
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 outline-none focus:border-tempo-electric dark:border-slate-700 dark:bg-tempo-card-dark dark:text-slate-200"
        >
          <option value="all">Semua Aktivitas</option>
          {Object.entries(ACTION_META).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
      </div>

      {filteredLogs.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="Belum ada riwayat aktivitas"
          description="Setiap pencatatan, edit, pembayaran, atau penghapusan transaksi akan tercatat otomatis di sini."
        />
      ) : (
        <div className="space-y-3">
          {filteredLogs.map((log) => {
            const meta = ACTION_META[log.action] || ACTION_META.updated;
            const Icon = meta.icon;

            return (
              <div
                key={log.id}
                className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-tempo-card-dark"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.badgeClass}`}
                >
                  <Icon size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {log.transactionName}
                      </span>
                    </div>
                    {log.amount > 0 && (
                      <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                        {formatRupiah(log.amount)}
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {log.description}
                  </p>
                  <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                    {formatDateID(log.timestamp, { withTime: true, shortMonth: true })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

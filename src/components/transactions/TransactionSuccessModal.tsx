import React from 'react';
import { CheckCircle2, Eye, LayoutDashboard } from 'lucide-react';
import { Transaction } from '../../types';
import { PAYMENT_METHOD_LABELS, TRANSACTION_TYPE_LABELS } from '../../utils/constants';
import { formatDateID, formatRupiah } from '../../utils/format';
import { StatusBadge } from '../common/StatusBadge';

interface TransactionSuccessModalProps {
  transaction: Transaction | null;
  onViewDetail: (tx: Transaction) => void;
  onBackToDashboard: () => void;
}

export const TransactionSuccessModal: React.FC<TransactionSuccessModalProps> = ({
  transaction,
  onViewDetail,
  onBackToDashboard,
}) => {
  if (!transaction) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm animate-fadeIn"
      onClick={onBackToDashboard}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-6 shadow-modal animate-scaleIn dark:border-slate-800 dark:bg-tempo-card-dark"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-8 ring-emerald-50 dark:bg-emerald-950/70 dark:text-emerald-400 dark:ring-emerald-950/30">
            <CheckCircle2 size={34} />
          </div>
          <h3 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
            Transaksi Berhasil Dicatat
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Data telah tersimpan aman di Firebase Firestore secara real-time.
          </p>
        </div>

        <div className="mt-5 space-y-2.5 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-sm dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Jenis Transaksi</span>
            <span className="font-bold text-slate-900 dark:text-white">
              {TRANSACTION_TYPE_LABELS[transaction.type]}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Pihak Terkait</span>
            <span className="font-bold text-slate-900 dark:text-white">
              {transaction.personName}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Nominal</span>
            <span
              className={`font-extrabold ${
                transaction.type === 'receivable'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {formatRupiah(transaction.amount)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Kategori</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {transaction.categoryName}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Tanggal Transaksi</span>
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {formatDateID(transaction.transactionDate, { shortMonth: true })}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Jatuh Tempo</span>
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {transaction.dueDate
                ? formatDateID(transaction.dueDate, { shortMonth: true })
                : '-'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Metode</span>
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {PAYMENT_METHOD_LABELS[transaction.paymentMethod]}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Status</span>
            <StatusBadge status={transaction.status} dueDate={transaction.dueDate} />
          </div>
          {transaction.description && (
            <div className="border-t border-slate-200/70 pt-2 dark:border-slate-700/60">
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                Keterangan
              </span>
              <p className="mt-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                {transaction.description}
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onViewDetail(transaction)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-tempo-electric bg-tempo-electric/5 px-4 py-2.5 text-sm font-bold text-tempo-electric transition hover:bg-tempo-electric/10 dark:border-tempo-teal dark:text-tempo-teal"
          >
            <Eye size={16} />
            Lihat Detail
          </button>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-tempo-electric px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-tempo-electric-hover"
          >
            <LayoutDashboard size={16} />
            Kembali ke Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

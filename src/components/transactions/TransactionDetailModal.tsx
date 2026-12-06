import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  History,
  PlusCircle,
  Trash2,
  X,
} from 'lucide-react';
import { subscribePayments } from '../../services/transactionService';
import { PaymentRecord, Transaction } from '../../types';
import { PAYMENT_METHOD_LABELS, TRANSACTION_TYPE_LABELS } from '../../utils/constants';
import { formatDateID, formatRupiah } from '../../utils/format';
import { CategoryIcon } from '../common/CategoryIcon';
import { StatusBadge } from '../common/StatusBadge';

interface TransactionDetailModalProps {
  uid: string;
  transaction: Transaction | null;
  onClose: () => void;
  onEdit: (tx: Transaction) => void;
  onMarkAsPaid: (tx: Transaction) => void;
  onOpenPayment: (tx: Transaction) => void;
  onRequestDelete: (tx: Transaction) => void;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  uid,
  transaction,
  onClose,
  onEdit,
  onMarkAsPaid,
  onOpenPayment,
  onRequestDelete,
}) => {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(false);

  useEffect(() => {
    if (!transaction || !uid) return;
    setLoadingPayments(true);
    const unsub = subscribePayments(
      uid,
      transaction.id,
      (records) => {
        setPayments(records);
        setLoadingPayments(false);
      },
      () => setLoadingPayments(false)
    );
    return () => unsub();
  }, [uid, transaction]);

  if (!transaction) return null;

  const isReceivable = transaction.type === 'receivable';
  const progressPercent =
    transaction.amount > 0
      ? Math.min(100, Math.round((transaction.paidAmount / transaction.amount) * 100))
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm animate-fadeIn sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-slate-200/80 bg-white p-5 shadow-modal animate-slideUp dark:border-slate-800 dark:bg-tempo-card-dark sm:max-w-xl sm:rounded-3xl sm:p-6 sm:animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <CategoryIcon
              icon={transaction.categoryIcon}
              color={transaction.categoryColor}
              size={22}
              className="h-12 w-12"
            />
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-tempo-electric dark:text-tempo-teal">
                Detail {TRANSACTION_TYPE_LABELS[transaction.type]}
              </span>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {transaction.personName}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X size={20} />
          </button>
        </div>

        {/* Ringkasan Nominal & Progres Cicilan */}
        <div className="mt-4 rounded-2xl bg-gradient-to-br from-tempo-navy to-tempo-navy-light p-4 text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-300">Total Nominal Awal</span>
            <StatusBadge status={transaction.status} dueDate={transaction.dueDate} />
          </div>
          <p className="mt-1 text-2xl font-extrabold tracking-tight">
            {formatRupiah(transaction.amount)}
          </p>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isReceivable ? 'bg-tempo-teal' : 'bg-tempo-electric'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3 text-xs">
            <div>
              <span className="block text-slate-300">Total Pembayaran</span>
              <span className="font-bold text-emerald-300">
                {formatRupiah(transaction.paidAmount)} ({progressPercent}%)
              </span>
            </div>
            <div className="text-right">
              <span className="block text-slate-300">
                Sisa {isReceivable ? 'Piutang' : 'Utang'}
              </span>
              <span className="font-bold text-white">
                {formatRupiah(transaction.remainingAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Rincian Metadata */}
        <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-xs dark:border-slate-800 dark:bg-slate-900/50">
          <div>
            <span className="text-slate-500 dark:text-slate-400">Kategori</span>
            <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
              {transaction.categoryName}
            </p>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Metode Pembayaran</span>
            <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
              {PAYMENT_METHOD_LABELS[transaction.paymentMethod]}
            </p>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Tanggal Transaksi</span>
            <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
              {formatDateID(transaction.transactionDate)}
            </p>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Jatuh Tempo</span>
            <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
              {transaction.dueDate ? formatDateID(transaction.dueDate) : 'Tidak ditentukan'}
            </p>
          </div>
          {transaction.description && (
            <div className="col-span-2 border-t border-slate-200/70 pt-2.5 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Keterangan</span>
              <p className="mt-0.5 font-medium text-slate-800 dark:text-slate-200">
                {transaction.description}
              </p>
            </div>
          )}
        </div>

        {/* Tombol Aksi */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {transaction.status !== 'paid' && transaction.remainingAmount > 0 && (
            <>
              <button
                type="button"
                onClick={() => onOpenPayment(transaction)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-tempo-electric px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-tempo-electric-hover sm:text-sm"
              >
                <PlusCircle size={16} />
                Catat Pembayaran
              </button>
              <button
                type="button"
                onClick={() => onMarkAsPaid(transaction)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 sm:text-sm"
              >
                <CheckCircle2 size={16} />
                Tandai Lunas
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => onEdit(transaction)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:text-sm"
          >
            <Edit3 size={15} />
            Edit Transaksi
          </button>
          <button
            type="button"
            onClick={() => onRequestDelete(transaction)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-950/70 sm:text-sm"
          >
            <Trash2 size={15} />
            Hapus Transaksi
          </button>
        </div>

        {/* Riwayat Pembayaran / Cicilan */}
        <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <History size={16} className="text-tempo-electric dark:text-tempo-teal" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Riwayat Pembayaran ({payments.length})
            </h3>
          </div>

          {loadingPayments ? (
            <p className="mt-3 text-xs text-slate-400">Memuat riwayat pembayaran...</p>
          ) : payments.length === 0 ? (
            <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
              Belum ada catatan pembayaran atau cicilan untuk transaksi ini.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {payments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/40"
                >
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {formatRupiah(p.amount)}
                    </p>
                    <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                      {formatDateID(p.paymentDate, { shortMonth: true })} •{' '}
                      {PAYMENT_METHOD_LABELS[p.paymentMethod]}
                    </p>
                    {p.note && (
                      <p className="mt-0.5 italic text-slate-500 dark:text-slate-400">
                        “{p.note}”
                      </p>
                    )}
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                    Tercatat
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

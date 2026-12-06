import React, { useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { Transaction } from '../types';
import { TRANSACTION_TYPE_LABELS } from '../utils/constants';
import { formatDateID, formatRupiah } from '../utils/format';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { EmptyState } from '../components/common/EmptyState';

interface TrashPageProps {
  deletedTransactions: Transaction[];
  onRestore: (tx: Transaction) => Promise<void>;
  onPermanentDelete: (tx: Transaction) => Promise<void>;
}

export const TrashPage: React.FC<TrashPageProps> = ({
  deletedTransactions,
  onRestore,
  onPermanentDelete,
}) => {
  const [restoreTarget, setRestoreTarget] = useState<Transaction | null>(null);
  const [permDeleteTarget, setPermDeleteTarget] = useState<Transaction | null>(null);
  const [permDeleteStep, setPermDeleteStep] = useState<1 | 2>(1);
  const [processing, setProcessing] = useState(false);

  const handleConfirmRestore = async () => {
    if (!restoreTarget) return;
    setProcessing(true);
    try {
      await onRestore(restoreTarget);
      setRestoreTarget(null);
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirmPermanentDelete = async () => {
    if (!permDeleteTarget) return;
    if (permDeleteStep === 1) {
      setPermDeleteStep(2);
      return;
    }
    setProcessing(true);
    try {
      await onPermanentDelete(permDeleteTarget);
      setPermDeleteTarget(null);
      setPermDeleteStep(1);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
          Sampah / Riwayat Penghapusan
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Transaksi yang dihapus disimpan sementara di sini. Anda dapat memulihkannya atau menghapus secara permanen.
        </p>
      </div>

      {deletedTransactions.length === 0 ? (
        <EmptyState
          icon={Trash2}
          title="Sampah kosong"
          description="Tidak ada catatan transaksi yang sedang berada di riwayat penghapusan."
        />
      ) : (
        <div className="space-y-3">
          {deletedTransactions.map((tx) => (
            <div
              key={tx.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-tempo-card-dark sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                    {tx.personName}
                  </h3>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                      tx.type === 'receivable'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                    }`}
                  >
                    {TRANSACTION_TYPE_LABELS[tx.type]}
                  </span>
                  <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                    {formatRupiah(tx.amount)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span>Kategori: {tx.categoryName}</span>
                  <span>•</span>
                  <span>
                    Tanggal Transaksi:{' '}
                    {formatDateID(tx.transactionDate, { shortMonth: true })}
                  </span>
                  <span>•</span>
                  <span className="text-rose-500 dark:text-rose-400">
                    Dihapus:{' '}
                    {formatDateID(tx.deletedAt, { withTime: true, shortMonth: true })}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRestoreTarget(tx)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-tempo-electric/10 px-3.5 py-2 text-xs font-bold text-tempo-electric transition hover:bg-tempo-electric/20 dark:bg-tempo-teal/15 dark:text-tempo-teal"
                >
                  <RotateCcw size={14} />
                  Pulihkan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPermDeleteTarget(tx);
                    setPermDeleteStep(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400"
                >
                  <Trash2 size={14} />
                  Hapus Permanen
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Konfirmasi Pemulihan */}
      <ConfirmModal
        isOpen={Boolean(restoreTarget)}
        variant="primary"
        title="Pulihkan Transaksi?"
        description={
          restoreTarget
            ? `Apakah Anda yakin ingin memulihkan catatan transaksi "${restoreTarget.personName}" (${formatRupiah(
                restoreTarget.amount
              )}) kembali ke daftar transaksi aktif?`
            : ''
        }
        confirmLabel="Ya, Pulihkan"
        cancelLabel="Tidak"
        loading={processing}
        onConfirm={handleConfirmRestore}
        onCancel={() => setRestoreTarget(null)}
      />

      {/* Konfirmasi Dua Tahap Hapus Permanen */}
      <ConfirmModal
        isOpen={Boolean(permDeleteTarget)}
        variant="danger"
        title={
          permDeleteStep === 1
            ? 'Hapus Transaksi Secara Permanen?'
            : 'Konfirmasi Terakhir: Hapus Permanen'
        }
        description={
          permDeleteTarget
            ? permDeleteStep === 1
              ? `Anda akan menghapus catatan "${permDeleteTarget.personName}" (${formatRupiah(
                  permDeleteTarget.amount
                )}) beserta riwayat pembayarannya. Data yang dihapus permanen tidak dapat dipulihkan lagi.`
              : `Tekan "Ya, Hapus Permanen Sekarang" untuk mengonfirmasi penghapusan permanen "${permDeleteTarget.personName}". Riwayat aktivitas audit akan tetap tersimpan.`
            : ''
        }
        confirmLabel={
          permDeleteStep === 1
            ? 'Lanjutkan ke Konfirmasi Akhir'
            : 'Ya, Hapus Permanen Sekarang'
        }
        cancelLabel="Batalkan"
        loading={processing}
        onConfirm={handleConfirmPermanentDelete}
        onCancel={() => {
          setPermDeleteTarget(null);
          setPermDeleteStep(1);
        }}
      />
    </div>
  );
};

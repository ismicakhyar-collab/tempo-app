import React, { useEffect, useMemo, useState } from 'react';
import { Settings2, X } from 'lucide-react';
import {
  Category,
  PaymentMethod,
  Transaction,
  TransactionFormInput,
  TransactionStatus,
  TransactionType,
} from '../../types';
import { PAYMENT_METHOD_LABELS } from '../../utils/constants';
import {
  formatRupiah,
  formatThousands,
  parseNumericInput,
  toInputDate,
} from '../../utils/format';

interface TransactionFormModalProps {
  isOpen: boolean;
  categories: Category[];
  editingTransaction?: Transaction | null;
  onClose: () => void;
  onSubmit: (input: TransactionFormInput) => Promise<void>;
  onOpenCategorySettings: () => void;
}

export const TransactionFormModal: React.FC<TransactionFormModalProps> = ({
  isOpen,
  categories,
  editingTransaction,
  onClose,
  onSubmit,
  onOpenCategorySettings,
}) => {
  const isEditing = Boolean(editingTransaction);

  const [type, setType] = useState<TransactionType>('receivable');
  const [personName, setPersonName] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [amountDisplay, setAmountDisplay] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [transactionDate, setTransactionDate] = useState(toInputDate());
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank_transfer');
  const [status, setStatus] = useState<TransactionStatus>('unpaid');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingTransaction) {
      setType(editingTransaction.type);
      setPersonName(editingTransaction.personName);
      setAmount(editingTransaction.amount);
      setAmountDisplay(formatThousands(editingTransaction.amount));
      setCategoryId(editingTransaction.categoryId);
      setTransactionDate(toInputDate(editingTransaction.transactionDate));
      setDueDate(
        editingTransaction.dueDate ? toInputDate(editingTransaction.dueDate) : ''
      );
      setDescription(editingTransaction.description || '');
      setPaymentMethod(editingTransaction.paymentMethod || 'bank_transfer');
      setStatus(editingTransaction.status);
    } else {
      setType('receivable');
      setPersonName('');
      setAmount(0);
      setAmountDisplay('');
      setTransactionDate(toInputDate());
      setDueDate('');
      setDescription('');
      setPaymentMethod('bank_transfer');
      setStatus('unpaid');
    }
  }, [isOpen, editingTransaction]);

  useEffect(() => {
    if (!isOpen) return;
    if (filteredCategories.length > 0) {
      const exists = filteredCategories.some((c) => c.id === categoryId);
      if (!exists) {
        setCategoryId(filteredCategories[0].id);
      }
    } else {
      setCategoryId('');
    }
  }, [filteredCategories, categoryId, isOpen]);

  if (!isOpen) return null;

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseNumericInput(e.target.value);
    setAmount(parsed);
    setAmountDisplay(parsed > 0 ? formatThousands(parsed) : '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!personName.trim()) {
      setError('Nama pihak terkait wajib diisi.');
      return;
    }
    if (amount <= 0) {
      setError('Nominal transaksi harus lebih besar dari Rp0.');
      return;
    }
    if (!transactionDate) {
      setError('Tanggal transaksi wajib diisi.');
      return;
    }
    if (dueDate && dueDate < transactionDate) {
      setError('Tanggal jatuh tempo tidak boleh lebih awal dari tanggal transaksi.');
      return;
    }

    const selectedCat = filteredCategories.find((c) => c.id === categoryId);

    setSubmitting(true);
    try {
      await onSubmit({
        type,
        personName: personName.trim(),
        amount,
        categoryId: selectedCat?.id || editingTransaction?.categoryId || '',
        categoryName:
          selectedCat?.name || editingTransaction?.categoryName || 'Lainnya',
        categoryColor:
          selectedCat?.color || editingTransaction?.categoryColor || '#1D63FF',
        categoryIcon:
          selectedCat?.icon || editingTransaction?.categoryIcon || 'Tag',
        transactionDate,
        dueDate,
        description: description.trim(),
        paymentMethod,
        status,
      });
    } catch (err) {
      setError((err as Error).message || 'Gagal menyimpan transaksi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm animate-fadeIn sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-slate-200/80 bg-white p-5 shadow-modal animate-slideUp dark:border-slate-800 dark:bg-tempo-card-dark sm:max-w-lg sm:rounded-3xl sm:p-6 sm:animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {isEditing ? 'Edit Catatan Transaksi' : 'Tambah Catatan Baru'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEditing
                ? 'Perbarui rincian catatan utang atau piutang Anda.'
                : 'Catat transaksi utang atau piutang dengan akurat.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </div>
          )}

          {/* Jenis Transaksi */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Jenis Transaksi
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setType('receivable')}
                className={`rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                  type === 'receivable'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800/70'
                }`}
              >
                Piutang (Orang Pinjam)
              </button>
              <button
                type="button"
                onClick={() => setType('payable')}
                className={`rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                  type === 'payable'
                    ? 'border-rose-500 bg-rose-50 text-rose-700 shadow-sm dark:bg-rose-950/50 dark:text-rose-300'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800/70'
                }`}
              >
                Utang (Saya Pinjam)
              </button>
            </div>
          </div>

          {/* Nama Pihak Terkait */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Nama Orang / Pihak Terkait *
            </label>
            <input
              type="text"
              required
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              placeholder={
                type === 'receivable' ? 'Contoh: Budi Santoso' : 'Contoh: Toko Maju Jaya'
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-tempo-electric focus:bg-white focus:ring-2 focus:ring-tempo-electric/20 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white dark:focus:bg-slate-900"
            />
          </div>

          {/* Nominal Transaksi */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Nominal Transaksi (Rupiah) *
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                required
                value={amountDisplay}
                onChange={handleAmountChange}
                placeholder="0"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-base font-bold text-slate-900 outline-none transition focus:border-tempo-electric focus:bg-white focus:ring-2 focus:ring-tempo-electric/20 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white dark:focus:bg-slate-900"
              />
            </div>
            {amount > 0 && (
              <p className="mt-1 text-xs font-medium text-tempo-electric dark:text-tempo-teal">
                Terbaca: {formatRupiah(amount)}
              </p>
            )}
          </div>

          {/* Kategori */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Kategori Transaksi
              </label>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCategorySettings();
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-tempo-electric hover:underline dark:text-tempo-teal"
              >
                <Settings2 size={13} />
                Kelola Kategori
              </button>
            </div>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-tempo-electric focus:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
            >
              {filteredCategories.length === 0 ? (
                <option value="">Lainnya</option>
              ) : (
                filteredCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Tanggal Transaksi & Jatuh Tempo */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Tanggal Transaksi *
              </label>
              <input
                type="date"
                required
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-tempo-electric focus:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Tanggal Jatuh Tempo
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-tempo-electric focus:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
              />
            </div>
          </div>

          {/* Metode Pembayaran & Status */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Metode Pembayaran
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-tempo-electric focus:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
              >
                {Object.entries(PAYMENT_METHOD_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Status Transaksi
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TransactionStatus)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-tempo-electric focus:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
              >
                <option value="unpaid">Belum Lunas</option>
                <option value="partial">Dibayar Sebagian</option>
                <option value="paid">Lunas</option>
              </select>
            </div>
          </div>

          {/* Keterangan */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Keterangan / Deskripsi
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Catatan tambahan (opsional)..."
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-tempo-electric focus:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-[1.5] rounded-xl bg-tempo-electric py-3 text-sm font-bold text-white shadow-sm transition hover:bg-tempo-electric-hover disabled:opacity-50"
            >
              {submitting
                ? 'Menyimpan...'
                : isEditing
                ? 'Simpan Perubahan'
                : 'Simpan Catatan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

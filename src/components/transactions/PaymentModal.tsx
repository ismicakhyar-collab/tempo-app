import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PaymentFormInput, PaymentMethod, Transaction } from '../../types';
import { PAYMENT_METHOD_LABELS } from '../../utils/constants';
import {
  formatRupiah,
  formatThousands,
  parseNumericInput,
  toInputDate,
} from '../../utils/format';

interface PaymentModalProps {
  isOpen: boolean;
  transaction: Transaction | null;
  onClose: () => void;
  onSubmit: (input: PaymentFormInput) => Promise<void>;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  transaction,
  onClose,
  onSubmit,
}) => {
  const [amount, setAmount] = useState(0);
  const [amountDisplay, setAmountDisplay] = useState('');
  const [paymentDate, setPaymentDate] = useState(toInputDate());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank_transfer');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen || !transaction) return;
    setAmount(0);
    setAmountDisplay('');
    setPaymentDate(toInputDate());
    setPaymentMethod(transaction.paymentMethod || 'bank_transfer');
    setNote('');
    setError('');
  }, [isOpen, transaction]);

  if (!isOpen || !transaction) return null;

  const remaining = transaction.remainingAmount;

  const setQuickAmount = (val: number) => {
    const safeVal = Math.min(remaining, Math.max(0, Math.round(val)));
    setAmount(safeVal);
    setAmountDisplay(safeVal > 0 ? formatThousands(safeVal) : '');
    setError('');
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseNumericInput(e.target.value);
    setAmount(parsed);
    setAmountDisplay(parsed > 0 ? formatThousands(parsed) : '');
    if (parsed > remaining) {
      setError(`Nominal tidak boleh melebihi sisa kewajiban (${formatRupiah(remaining)}).`);
    } else {
      setError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (amount <= 0) {
      setError('Nominal pembayaran harus lebih dari Rp0.');
      return;
    }
    if (amount > remaining) {
      setError(`Nominal pembayaran melebihi sisa kewajiban (${formatRupiah(remaining)}).`);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        amount,
        paymentDate,
        paymentMethod,
        note: note.trim(),
      });
      onClose();
    } catch (err) {
      setError((err as Error).message || 'Gagal mencatat pembayaran.');
    } finally {
      setSubmitting(false);
    }
  };

  const projectedRemaining = Math.max(0, remaining - amount);

  return (
    <div
      className="fixed inset-0 z-[55] flex items-end justify-center bg-slate-950/60 backdrop-blur-sm animate-fadeIn sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full rounded-t-3xl border border-slate-200/80 bg-white p-5 shadow-modal animate-slideUp dark:border-slate-800 dark:bg-tempo-card-dark sm:max-w-md sm:rounded-3xl sm:p-6 sm:animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Catat Pembayaran / Cicilan
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {transaction.personName} • Sisa: {formatRupiah(remaining)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Nominal Pembayaran (Rp) *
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-base font-bold text-slate-900 outline-none focus:border-tempo-electric focus:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
              />
            </div>

            <div className="mt-2 flex flex-wrap gap-2">
              {[0.25, 0.5, 1].map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setQuickAmount(remaining * ratio)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-tempo-electric hover:text-tempo-electric dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  {ratio === 1 ? 'Lunas (100%)' : `${ratio * 100}%`}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-900/60">
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Sisa setelah pembayaran:</span>
              <span className="font-bold text-slate-900 dark:text-white">
                {formatRupiah(projectedRemaining)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Tanggal Pembayaran
              </label>
              <input
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 outline-none focus:border-tempo-electric dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Metode Pembayaran
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 outline-none focus:border-tempo-electric dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
              >
                {Object.entries(PAYMENT_METHOD_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Catatan Pembayaran
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Cicilan ke-1 via transfer"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-tempo-electric dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
            />
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting || amount <= 0 || amount > remaining}
              className="flex-[1.4] rounded-xl bg-tempo-electric py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-tempo-electric-hover disabled:opacity-50"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Pembayaran'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

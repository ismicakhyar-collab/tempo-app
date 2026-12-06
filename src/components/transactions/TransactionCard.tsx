import React from 'react';
import { ArrowDownLeft, ArrowUpRight, CalendarClock } from 'lucide-react';
import { Transaction } from '../../types';
import { formatDateID, formatRupiah, isTransactionOverdue } from '../../utils/format';
import { CategoryIcon } from '../common/CategoryIcon';
import { StatusBadge } from '../common/StatusBadge';

interface TransactionCardProps {
  transaction: Transaction;
  onClick: (tx: Transaction) => void;
}

export const TransactionCard: React.FC<TransactionCardProps> = ({
  transaction,
  onClick,
}) => {
  const isReceivable = transaction.type === 'receivable';
  const overdue = isTransactionOverdue(transaction.dueDate, transaction.status);

  return (
    <button
      type="button"
      onClick={() => onClick(transaction)}
      className="group w-full rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-tempo-electric/40 hover:shadow-card-hover dark:border-slate-800 dark:bg-tempo-card-dark dark:hover:border-tempo-electric/50"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <CategoryIcon
            icon={transaction.categoryIcon}
            color={transaction.categoryColor}
            size={20}
            className="h-11 w-11"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="truncate text-sm font-bold text-slate-900 group-hover:text-tempo-electric dark:text-white sm:text-base">
                {transaction.personName}
              </h4>
              <span
                className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
                  isReceivable
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                }`}
              >
                {isReceivable ? (
                  <ArrowDownLeft size={12} />
                ) : (
                  <ArrowUpRight size={12} />
                )}
                {isReceivable ? 'Piutang' : 'Utang'}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>{transaction.categoryName}</span>
              <span>•</span>
              <span>{formatDateID(transaction.transactionDate, { shortMonth: true })}</span>
            </div>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p
            className={`text-sm font-extrabold sm:text-base ${
              isReceivable
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {isReceivable ? '+' : '-'}
            {formatRupiah(transaction.amount)}
          </p>
          {transaction.status === 'partial' && (
            <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Sisa: {formatRupiah(transaction.remainingAmount)}
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800/80">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          {transaction.dueDate ? (
            <span
              className={`inline-flex items-center gap-1 ${
                overdue ? 'font-semibold text-red-600 dark:text-red-400' : ''
              }`}
            >
              <CalendarClock size={13} />
              Jatuh tempo: {formatDateID(transaction.dueDate, { shortMonth: true })}
            </span>
          ) : (
            <span className="text-slate-400">Tanpa jatuh tempo</span>
          )}
        </div>

        <StatusBadge status={transaction.status} dueDate={transaction.dueDate} />
      </div>
    </button>
  );
};

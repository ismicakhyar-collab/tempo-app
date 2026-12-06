import React from 'react';
import { Timestamp } from 'firebase/firestore';
import { TransactionStatus } from '../../types';
import { isTransactionOverdue } from '../../utils/format';

interface StatusBadgeProps {
  status: TransactionStatus;
  dueDate?: Timestamp | null;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  dueDate,
  size = 'sm',
}) => {
  const overdue = isTransactionOverdue(dueDate, status);

  let label = 'Belum Lunas';
  let styles =
    'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/50';
  let dotColor = 'bg-amber-500';

  if (overdue) {
    label = 'Terlambat';
    styles =
      'bg-red-50 text-red-700 border-red-200/80 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/50';
    dotColor = 'bg-red-500';
  } else if (status === 'paid') {
    label = 'Lunas';
    styles =
      'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/50';
    dotColor = 'bg-emerald-500';
  } else if (status === 'partial') {
    label = 'Dibayar Sebagian';
    styles =
      'bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/50';
    dotColor = 'bg-blue-500';
  }

  const sizeClass =
    size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs sm:text-sm';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${styles} ${sizeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
      {label}
    </span>
  );
};

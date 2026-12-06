import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Plus,
  Scale,
  Wallet,
} from 'lucide-react';
import { AppPage, Transaction, UserProfile } from '../types';
import { formatRupiah, isTransactionOverdue } from '../utils/format';
import { ComparisonChart } from '../components/dashboard/ComparisonChart';
import { EmptyState } from '../components/common/EmptyState';
import { TransactionCard } from '../components/transactions/TransactionCard';

interface DashboardPageProps {
  profile: UserProfile | null;
  transactions: Transaction[];
  onAddNew: () => void;
  onSelectTransaction: (tx: Transaction) => void;
  onNavigate: (page: AppPage) => void;
}

type SummaryTab = 'recent' | 'due' | 'unpaid' | 'paid';

export const DashboardPage: React.FC<DashboardPageProps> = ({
  profile,
  transactions,
  onAddNew,
  onSelectTransaction,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<SummaryTab>('recent');

  const stats = useMemo(() => {
    let totalReceivable = 0;
    let activeReceivableCount = 0;
    let totalPayable = 0;
    let activePayableCount = 0;
    let paidCount = 0;
    let unpaidCount = 0;

    for (const tx of transactions) {
      if (tx.status === 'paid') {
        paidCount += 1;
      } else {
        unpaidCount += 1;
      }

      if (tx.type === 'receivable' && tx.status !== 'paid') {
        totalReceivable += tx.remainingAmount;
        activeReceivableCount += 1;
      } else if (tx.type === 'payable' && tx.status !== 'paid') {
        totalPayable += tx.remainingAmount;
        activePayableCount += 1;
      }
    }

    const netBalance = totalReceivable - totalPayable;

    return {
      totalReceivable,
      activeReceivableCount,
      totalPayable,
      activePayableCount,
      netBalance,
      paidCount,
      unpaidCount,
    };
  }, [transactions]);

  const tabTransactions = useMemo(() => {
    if (activeTab === 'recent') {
      return transactions.slice(0, 5);
    }
    if (activeTab === 'due') {
      return transactions
        .filter((tx) => tx.status !== 'paid' && tx.dueDate !== null)
        .sort((a, b) => {
          const da = a.dueDate?.toMillis() ?? Number.MAX_SAFE_INTEGER;
          const db = b.dueDate?.toMillis() ?? Number.MAX_SAFE_INTEGER;
          return da - db;
        })
        .slice(0, 5);
    }
    if (activeTab === 'unpaid') {
      return transactions
        .filter((tx) => tx.status === 'unpaid' || tx.status === 'partial')
        .slice(0, 5);
    }
    return transactions.filter((tx) => tx.status === 'paid').slice(0, 5);
  }, [transactions, activeTab]);

  const overdueCount = useMemo(
    () =>
      transactions.filter((tx) => isTransactionOverdue(tx.dueDate, tx.status))
        .length,
    [transactions]
  );

  return (
    <div className="space-y-6">
      {/* Header Greeting & Primary CTA */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-tempo-electric dark:text-tempo-teal">
            Ringkasan Keuangan
          </p>
          <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Halo, {profile?.name?.split(' ')[0] || 'Pengguna'}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {overdueCount > 0
              ? `Ada ${overdueCount} transaksi melewati jatuh tempo yang perlu perhatian.`
              : 'Pantau posisi utang dan piutang Anda secara real-time.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onAddNew}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-tempo-electric px-5 py-3 text-sm font-bold text-white shadow-md shadow-tempo-electric/20 transition hover:bg-tempo-electric-hover active:scale-[0.99]"
        >
          <Plus size={18} />
          + Tambah Catatan
        </button>
      </div>

      {/* 3 Primary Cards: Total Piutang, Total Utang, Saldo Bersih */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Saldo Bersih Hero Card */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-tempo-navy via-tempo-navy-light to-[#153668] p-5 text-white shadow-card">
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-tempo-teal/20 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">Saldo Bersih</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10">
              <Scale size={16} className="text-tempo-teal" />
            </div>
          </div>
          <p
            className={`mt-3 text-2xl font-extrabold tracking-tight ${
              stats.netBalance >= 0 ? 'text-white' : 'text-rose-300'
            }`}
          >
            {stats.netBalance < 0 ? '-' : ''}
            {formatRupiah(Math.abs(stats.netBalance))}
          </p>
          <p className="mt-1.5 text-[11px] text-slate-300">
            {stats.netBalance > 0
              ? 'Posisi surplus: Piutang lebih besar dari utang.'
              : stats.netBalance < 0
              ? 'Posisi defisit: Kewajiban utang melebihi piutang.'
              : 'Posisi seimbang antara piutang dan utang.'}
          </p>
        </div>

        {/* Total Piutang */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-tempo-card-dark">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Piutang Aktif
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <ArrowDownLeft size={17} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400">
            {formatRupiah(stats.totalReceivable)}
          </p>
          <p className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            {stats.activeReceivableCount} transaksi aktif belum lunas
          </p>
        </div>

        {/* Total Utang */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-tempo-card-dark">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Utang Aktif
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <ArrowUpRight size={17} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight text-rose-600 dark:text-rose-400">
            {formatRupiah(stats.totalPayable)}
          </p>
          <p className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            {stats.activePayableCount} kewajiban aktif belum lunas
          </p>
        </div>
      </div>

      {/* Visual Chart */}
      <ComparisonChart
        totalReceivable={stats.totalReceivable}
        totalPayable={stats.totalPayable}
        paidCount={stats.paidCount}
        unpaidCount={stats.unpaidCount}
      />

      {/* Ringkasan Transaksi */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Ringkasan Transaksi
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('transactions')}
            className="inline-flex items-center gap-1 text-xs font-bold text-tempo-electric hover:underline dark:text-tempo-teal"
          >
            Lihat Semua Transaksi
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(
            [
              { id: 'recent', label: 'Terbaru' },
              { id: 'due', label: 'Jatuh Tempo' },
              { id: 'unpaid', label: 'Belum Lunas' },
              { id: 'paid', label: 'Sudah Lunas' },
            ] as Array<{ id: SummaryTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                activeTab === tab.id
                  ? 'bg-tempo-navy text-white dark:bg-tempo-electric'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-tempo-card-dark dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {tabTransactions.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="Belum ada transaksi di kategori ini"
            description="Catat transaksi utang atau piutang pertama Anda untuk memantau kondisi keuangan secara teratur."
            actionLabel="+ Tambah Catatan"
            onAction={onAddNew}
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {tabTransactions.map((tx) => (
              <TransactionCard
                key={tx.id}
                transaction={tx}
                onClick={onSelectTransaction}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

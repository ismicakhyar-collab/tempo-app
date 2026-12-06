import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Filter,
  Plus,
  RotateCcw,
  Search,
  Wallet,
} from 'lucide-react';
import { Category, Transaction, TransactionType } from '../types';
import { isTransactionOverdue, toInputDate } from '../utils/format';
import { EmptyState } from '../components/common/EmptyState';
import { TransactionCard } from '../components/transactions/TransactionCard';

interface TransactionsPageProps {
  transactions: Transaction[];
  categories: Category[];
  onAddNew: () => void;
  onSelectTransaction: (tx: Transaction) => void;
}

type StatusFilter = 'all' | 'unpaid' | 'partial' | 'paid' | 'overdue';
type SortOption = 'date_desc' | 'amount_desc' | 'amount_asc' | 'due_asc';

export const TransactionsPage: React.FC<TransactionsPageProps> = ({
  transactions,
  categories,
  onAddNew,
  onSelectTransaction,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('date_desc');
  const [showFilters, setShowFilters] = useState(false);

  const filteredTransactions = useMemo(() => {
    const queryLower = searchQuery.trim().toLowerCase();

    return transactions
      .filter((tx) => {
        if (queryLower && !tx.personName.toLowerCase().includes(queryLower)) {
          return false;
        }
        if (typeFilter !== 'all' && tx.type !== typeFilter) {
          return false;
        }
        if (
          categoryFilter !== 'all' &&
          tx.categoryId !== categoryFilter &&
          tx.categoryName !== categoryFilter
        ) {
          return false;
        }
        if (statusFilter === 'overdue') {
          if (!isTransactionOverdue(tx.dueDate, tx.status)) return false;
        } else if (statusFilter !== 'all' && tx.status !== statusFilter) {
          return false;
        }

        const txDateStr = toInputDate(tx.transactionDate);
        if (startDate && txDateStr < startDate) return false;
        if (endDate && txDateStr > endDate) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'amount_desc') return b.amount - a.amount;
        if (sortBy === 'amount_asc') return a.amount - b.amount;
        if (sortBy === 'due_asc') {
          const da = a.dueDate?.toMillis() ?? Number.MAX_SAFE_INTEGER;
          const db = b.dueDate?.toMillis() ?? Number.MAX_SAFE_INTEGER;
          return da - db;
        }
        const ta = a.transactionDate?.toMillis() ?? 0;
        const tb = b.transactionDate?.toMillis() ?? 0;
        return tb - ta;
      });
  }, [
    transactions,
    searchQuery,
    typeFilter,
    categoryFilter,
    statusFilter,
    startDate,
    endDate,
    sortBy,
  ]);

  const hasActiveFilters =
    searchQuery ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    statusFilter !== 'all' ||
    startDate ||
    endDate;

  const resetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setStatusFilter('all');
    setStartDate('');
    setEndDate('');
    setSortBy('date_desc');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
            Daftar Transaksi
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Menampilkan {filteredTransactions.length} dari {transactions.length} catatan aktif
          </p>
        </div>
        <button
          type="button"
          onClick={onAddNew}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-tempo-electric px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-tempo-electric-hover"
        >
          <Plus size={16} />
          + Tambah Catatan
        </button>
      </div>

      {/* Search & Controls */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-tempo-card-dark">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berdasarkan nama pihak terkait..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none focus:border-tempo-electric focus:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowFilters((p) => !p)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                showFilters || hasActiveFilters
                  ? 'border-tempo-electric bg-tempo-electric/10 text-tempo-electric dark:border-tempo-teal dark:text-tempo-teal'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              <Filter size={15} />
              Filter
            </button>

            <div className="relative">
              <ArrowUpDown
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-xl border border-slate-200 bg-white py-2.5 pl-8 pr-3 text-xs font-bold text-slate-700 outline-none focus:border-tempo-electric dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="date_desc">Tanggal Terbaru</option>
                <option value="amount_desc">Nominal Terbesar</option>
                <option value="amount_asc">Nominal Terkecil</option>
                <option value="due_asc">Jatuh Tempo Terdekat</option>
              </select>
            </div>
          </div>
        </div>

        {/* Expandable Filter Panel */}
        {showFilters && (
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                Jenis Transaksi
              </label>
              <select
                value={typeFilter}
                onChange={(e) =>
                  setTypeFilter(e.target.value as 'all' | TransactionType)
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="all">Semua Jenis</option>
                <option value="receivable">Piutang</option>
                <option value="payable">Utang</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                Kategori
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="all">Semua Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} ({cat.type === 'receivable' ? 'Piutang' : 'Utang'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="all">Semua Status</option>
                <option value="unpaid">Belum Lunas</option>
                <option value="partial">Dibayar Sebagian</option>
                <option value="paid">Lunas</option>
                <option value="overdue">Terlambat Jatuh Tempo</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                Dari Tanggal
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                Sampai Tanggal
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            {hasActiveFilters && (
              <div className="sm:col-span-2 lg:col-span-5">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:underline dark:text-rose-400"
                >
                  <RotateCcw size={13} />
                  Reset Semua Filter
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Transaction Cards */}
      {filteredTransactions.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title={
            hasActiveFilters
              ? 'Tidak ada transaksi yang cocok'
              : 'Belum ada catatan transaksi'
          }
          description={
            hasActiveFilters
              ? 'Coba ubah kata kunci pencarian atau filter yang Anda gunakan.'
              : 'Mulai catat transaksi utang atau piutang pertama Anda sekarang.'
          }
          actionLabel={hasActiveFilters ? 'Reset Filter' : '+ Tambah Catatan'}
          onAction={hasActiveFilters ? resetFilters : onAddNew}
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredTransactions.map((tx) => (
            <TransactionCard
              key={tx.id}
              transaction={tx}
              onClick={onSelectTransaction}
            />
          ))}
        </div>
      )}
    </div>
  );
};

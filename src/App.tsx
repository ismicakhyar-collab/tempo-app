import React, { useEffect, useMemo, useState } from 'react';
import { ToastProvider, useToast } from './hooks/useToast';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './hooks/useTheme';
import { logoutUser, getFirebaseErrorMessage } from './services/authService';
import {
  addPayment,
  createTransaction,
  markTransactionAsPaid,
  permanentlyDeleteTransaction,
  restoreTransaction,
  softDeleteTransaction,
  subscribeActiveTransactions,
  subscribeDeletedTransactions,
  updateTransaction,
} from './services/transactionService';
import {
  createCategory,
  deleteCategory,
  subscribeCategories,
  updateCategory,
} from './services/categoryService';
import { subscribeActivityLogs } from './services/activityService';
import {
  ActivityLog,
  AppPage,
  Category,
  PaymentFormInput,
  Transaction,
  TransactionFormInput,
  TransactionType,
} from './types';
import { AppShell } from './components/layout/AppShell';
import { LoadingSpinner } from './components/common/LoadingSpinner';
import { ToastContainer } from './components/common/ToastContainer';
import { ConfirmModal } from './components/common/ConfirmModal';
import { TransactionFormModal } from './components/transactions/TransactionFormModal';
import { TransactionSuccessModal } from './components/transactions/TransactionSuccessModal';
import { TransactionDetailModal } from './components/transactions/TransactionDetailModal';
import { PaymentModal } from './components/transactions/PaymentModal';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { ActivityPage } from './pages/ActivityPage';
import { TrashPage } from './pages/TrashPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { SettingsPage } from './pages/SettingsPage';

const TempoAppContent: React.FC = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const [activePage, setActivePage] = useState<AppPage>('dashboard');
  const [activeTransactions, setActiveTransactions] = useState<Transaction[]>([]);
  const [deletedTransactions, setDeletedTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [newlyCreatedTx, setNewlyCreatedTx] = useState<Transaction | null>(null);
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const [paymentTx, setPaymentTx] = useState<Transaction | null>(null);
  const [softDeleteTarget, setSoftDeleteTarget] = useState<Transaction | null>(null);
  const [deletingTx, setDeletingTx] = useState(false);

  useEffect(() => {
    if (!user) {
      setActiveTransactions([]);
      setDeletedTransactions([]);
      setCategories([]);
      setActivityLogs([]);
      return;
    }

    setDataLoading(true);
    let initialLoaded = 0;
    const markLoaded = () => {
      initialLoaded += 1;
      if (initialLoaded >= 4) setDataLoading(false);
    };

    const handleErr = (err: Error) => {
      setDataLoading(false);
      showToast({
        type: 'error',
        title: 'Gagal memuat data',
        message: getFirebaseErrorMessage(err),
      });
    };

    const unsubActive = subscribeActiveTransactions(
      user.uid,
      (items) => {
        setActiveTransactions(items);
        markLoaded();
      },
      handleErr
    );

    const unsubDeleted = subscribeDeletedTransactions(
      user.uid,
      (items) => {
        setDeletedTransactions(items);
        markLoaded();
      },
      handleErr
    );

    const unsubCategories = subscribeCategories(
      user.uid,
      (items) => {
        setCategories(items);
        markLoaded();
      },
      handleErr
    );

    const unsubLogs = subscribeActivityLogs(
      user.uid,
      (items) => {
        setActivityLogs(items);
        markLoaded();
      },
      handleErr
    );

    return () => {
      unsubActive();
      unsubDeleted();
      unsubCategories();
      unsubLogs();
    };
  }, [user, showToast]);

  const selectedTransaction = useMemo(
    () => activeTransactions.find((t) => t.id === selectedTxId) || null,
    [activeTransactions, selectedTxId]
  );

  const allTransactions = useMemo(
    () => [...activeTransactions, ...deletedTransactions],
    [activeTransactions, deletedTransactions]
  );

  if (authLoading) {
    return <LoadingSpinner fullScreen label="Memverifikasi sesi Anda..." />;
  }

  if (!user) {
    return <AuthPage />;
  }

  const handleOpenCreate = () => {
    setEditingTx(null);
    setIsFormOpen(true);
  };

  const handleSaveTransaction = async (input: TransactionFormInput) => {
    try {
      if (editingTx) {
        await updateTransaction(user.uid, editingTx.id, input, editingTx);
        setIsFormOpen(false);
        setEditingTx(null);
        showToast({
          type: 'success',
          title: 'Transaksi diperbarui',
          message: `Catatan "${input.personName}" berhasil disimpan.`,
        });
      } else {
        const created = await createTransaction(user.uid, input);
        setIsFormOpen(false);
        setNewlyCreatedTx(created);
        showToast({
          type: 'success',
          title: 'Transaksi berhasil dicatat',
        });
      }
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal menyimpan transaksi',
        message: getFirebaseErrorMessage(err),
      });
      throw err;
    }
  };

  const handleMarkAsPaid = async (tx: Transaction) => {
    try {
      await markTransactionAsPaid(user.uid, tx);
      showToast({
        type: 'success',
        title: 'Transaksi ditandai lunas',
        message: `Catatan "${tx.personName}" telah lunas sepenuhnya.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal memperbarui status',
        message: getFirebaseErrorMessage(err),
      });
    }
  };

  const handleAddPayment = async (input: PaymentFormInput) => {
    if (!paymentTx) return;
    try {
      await addPayment(user.uid, paymentTx, input);
      showToast({
        type: 'success',
        title: 'Pembayaran dicatat',
        message: `Pembayaran untuk "${paymentTx.personName}" berhasil disimpan.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal mencatat pembayaran',
        message: getFirebaseErrorMessage(err),
      });
      throw err;
    }
  };

  const handleConfirmSoftDelete = async () => {
    if (!softDeleteTarget) return;
    setDeletingTx(true);
    try {
      await softDeleteTransaction(user.uid, softDeleteTarget);
      if (selectedTxId === softDeleteTarget.id) {
        setSelectedTxId(null);
      }
      setSoftDeleteTarget(null);
      showToast({
        type: 'info',
        title: 'Dipindahkan ke Sampah',
        message: 'Transaksi dapat dipulihkan kapan saja dari menu Sampah.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal menghapus transaksi',
        message: getFirebaseErrorMessage(err),
      });
    } finally {
      setDeletingTx(false);
    }
  };

  const handleRestore = async (tx: Transaction) => {
    try {
      await restoreTransaction(user.uid, tx);
      showToast({
        type: 'success',
        title: 'Transaksi dipulihkan',
        message: `"${tx.personName}" kembali ke daftar transaksi aktif.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal memulihkan transaksi',
        message: getFirebaseErrorMessage(err),
      });
    }
  };

  const handlePermanentDelete = async (tx: Transaction) => {
    try {
      await permanentlyDeleteTransaction(user.uid, tx);
      showToast({
        type: 'success',
        title: 'Transaksi dihapus permanen',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal menghapus permanen',
        message: getFirebaseErrorMessage(err),
      });
    }
  };

  const handleCreateCategory = async (input: {
    name: string;
    type: TransactionType;
    color: string;
    icon: string;
  }) => {
    try {
      await createCategory(user.uid, input);
      showToast({ type: 'success', title: 'Kategori baru ditambahkan' });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal menambah kategori',
        message: getFirebaseErrorMessage(err),
      });
    }
  };

  const handleUpdateCategory = async (
    categoryId: string,
    input: { name: string; type: TransactionType; color: string; icon: string }
  ) => {
    try {
      await updateCategory(user.uid, categoryId, input);
      showToast({ type: 'success', title: 'Kategori diperbarui' });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal memperbarui kategori',
        message: getFirebaseErrorMessage(err),
      });
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    try {
      await deleteCategory(user.uid, categoryId);
      showToast({ type: 'success', title: 'Kategori dihapus' });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal menghapus kategori',
        message: getFirebaseErrorMessage(err),
      });
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      showToast({ type: 'info', title: 'Anda telah keluar dari TEMPO' });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal keluar',
        message: getFirebaseErrorMessage(err),
      });
    }
  };

  return (
    <AppShell
      activePage={activePage}
      onNavigate={setActivePage}
      onAddNew={handleOpenCreate}
      profile={profile}
      theme={theme}
      onToggleTheme={toggleTheme}
      trashCount={deletedTransactions.length}
    >
      {dataLoading && activeTransactions.length === 0 ? (
        <LoadingSpinner label="Menyelaraskan data keuangan..." />
      ) : (
        <>
          {activePage === 'dashboard' && (
            <DashboardPage
              profile={profile}
              transactions={activeTransactions}
              onAddNew={handleOpenCreate}
              onSelectTransaction={(tx) => setSelectedTxId(tx.id)}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'transactions' && (
            <TransactionsPage
              transactions={activeTransactions}
              categories={categories}
              onAddNew={handleOpenCreate}
              onSelectTransaction={(tx) => setSelectedTxId(tx.id)}
            />
          )}

          {activePage === 'activity' && <ActivityPage logs={activityLogs} />}

          {activePage === 'trash' && (
            <TrashPage
              deletedTransactions={deletedTransactions}
              onRestore={handleRestore}
              onPermanentDelete={handlePermanentDelete}
            />
          )}

          {activePage === 'categories' && (
            <CategoriesPage
              categories={categories}
              allTransactions={allTransactions}
              onCreateCategory={handleCreateCategory}
              onUpdateCategory={handleUpdateCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          )}

          {activePage === 'settings' && (
            <SettingsPage
              profile={profile}
              theme={theme}
              trashCount={deletedTransactions.length}
              categoryCount={categories.length}
              onToggleTheme={toggleTheme}
              onNavigate={setActivePage}
              onLogout={handleLogout}
            />
          )}
        </>
      )}

      {/* Modal Tambah / Edit Transaksi */}
      <TransactionFormModal
        isOpen={isFormOpen}
        categories={categories}
        editingTransaction={editingTx}
        onClose={() => {
          setIsFormOpen(false);
          setEditingTx(null);
        }}
        onSubmit={handleSaveTransaction}
        onOpenCategorySettings={() => setActivePage('categories')}
      />

      {/* Pop-up Konfirmasi Transaksi Berhasil Dicatat */}
      <TransactionSuccessModal
        transaction={newlyCreatedTx}
        onViewDetail={(tx) => {
          setNewlyCreatedTx(null);
          setSelectedTxId(tx.id);
        }}
        onBackToDashboard={() => {
          setNewlyCreatedTx(null);
          setActivePage('dashboard');
        }}
      />

      {/* Modal Detail Transaksi */}
      <TransactionDetailModal
        uid={user.uid}
        transaction={selectedTransaction}
        onClose={() => setSelectedTxId(null)}
        onEdit={(tx) => {
          setSelectedTxId(null);
          setEditingTx(tx);
          setIsFormOpen(true);
        }}
        onMarkAsPaid={handleMarkAsPaid}
        onOpenPayment={(tx) => setPaymentTx(tx)}
        onRequestDelete={(tx) => setSoftDeleteTarget(tx)}
      />

      {/* Modal Catat Pembayaran / Cicilan */}
      <PaymentModal
        isOpen={Boolean(paymentTx)}
        transaction={paymentTx}
        onClose={() => setPaymentTx(null)}
        onSubmit={handleAddPayment}
      />

      {/* Pop-up Konfirmasi Soft Delete */}
      <ConfirmModal
        isOpen={Boolean(softDeleteTarget)}
        variant="danger"
        title="Hapus Transaksi?"
        description="Apakah Anda yakin ingin menghapus catatan transaksi ini? Transaksi akan dipindahkan ke riwayat penghapusan dan masih dapat dipulihkan kembali."
        confirmLabel="Ya, Hapus"
        cancelLabel="Tidak, Batalkan"
        loading={deletingTx}
        onConfirm={handleConfirmSoftDelete}
        onCancel={() => setSoftDeleteTarget(null)}
      />
    </AppShell>
  );
};

export function App() {
  return (
    <ToastProvider>
      <TempoAppContent />
      <ToastContainer />
    </ToastProvider>
  );
}

export default App;

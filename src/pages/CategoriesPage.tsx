import React, { useState } from 'react';
import { Edit3, Plus, Tag, Trash2, X } from 'lucide-react';
import { Category, Transaction, TransactionType } from '../types';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../utils/constants';
import { CategoryIcon } from '../components/common/CategoryIcon';
import { ConfirmModal } from '../components/common/ConfirmModal';

interface CategoriesPageProps {
  categories: Category[];
  allTransactions: Transaction[];
  onCreateCategory: (input: {
    name: string;
    type: TransactionType;
    color: string;
    icon: string;
  }) => Promise<void>;
  onUpdateCategory: (
    categoryId: string,
    input: { name: string; type: TransactionType; color: string; icon: string }
  ) => Promise<void>;
  onDeleteCategory: (categoryId: string) => Promise<void>;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  categories,
  allTransactions,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
}) => {
  const [activeTab, setActiveTab] = useState<TransactionType>('receivable');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);

  const [name, setName] = useState('');
  const [type, setType] = useState<TransactionType>('receivable');
  const [color, setColor] = useState(CATEGORY_COLORS[0].value);
  const [icon, setIcon] = useState<string>(CATEGORY_ICONS[0]);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = categories.filter((c) => c.type === activeTab);

  const openCreate = () => {
    setEditingCat(null);
    setName('');
    setType(activeTab);
    setColor(CATEGORY_COLORS[0].value);
    setIcon(CATEGORY_ICONS[0]);
    setIsFormOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditingCat(cat);
    setName(cat.name);
    setType(cat.type);
    setColor(cat.color);
    setIcon(cat.icon);
    setIsFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      if (editingCat) {
        await onUpdateCategory(editingCat.id, { name, type, color, icon });
      } else {
        await onCreateCategory({ name, type, color, icon });
      }
      setIsFormOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const getUsageCount = (catId: string) =>
    allTransactions.filter((t) => t.categoryId === catId).length;

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDeleteCategory(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
            Pengaturan Kategori Custom
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Atur kategori utang dan piutang sesuai kebutuhan Anda. Tersimpan otomatis di Firebase.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-tempo-electric px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-tempo-electric-hover"
        >
          <Plus size={16} />
          Tambah Kategori
        </button>
      </div>

      {/* Tabs Piutang / Utang */}
      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-tempo-card-dark">
        <button
          type="button"
          onClick={() => setActiveTab('receivable')}
          className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
            activeTab === 'receivable'
              ? 'bg-tempo-navy text-white dark:bg-tempo-electric'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Kategori Piutang
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('payable')}
          className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
            activeTab === 'payable'
              ? 'bg-tempo-navy text-white dark:bg-tempo-electric'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Kategori Utang
        </button>
      </div>

      {/* Category Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
          <Tag size={28} className="mx-auto text-slate-400" />
          <p className="mt-2 text-sm font-bold text-slate-700 dark:text-slate-200">
            Belum ada kategori untuk jenis ini
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((cat) => {
            const usage = getUsageCount(cat.id);
            return (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-tempo-card-dark"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <CategoryIcon
                    icon={cat.icon}
                    color={cat.color}
                    size={20}
                    className="h-11 w-11"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Digunakan pada {usage} transaksi
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    title="Edit Kategori"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-tempo-electric dark:hover:bg-slate-800"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    title="Hapus Kategori"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah / Edit Kategori */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm animate-fadeIn"
          onClick={() => setIsFormOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-modal animate-scaleIn dark:border-slate-800 dark:bg-tempo-card-dark"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {editingCat ? 'Edit Kategori' : 'Tambah Kategori Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Nama Kategori *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Modal Usaha"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-tempo-electric dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Jenis Transaksi
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setType('receivable')}
                    className={`rounded-xl border py-2 text-xs font-bold ${
                      type === 'receivable'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Piutang
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('payable')}
                    className={`rounded-xl border py-2 text-xs font-bold ${
                      type === 'payable'
                        ? 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                        : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Utang
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Pilih Warna
                </label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setColor(c.value)}
                      className={`h-8 w-8 rounded-full border-2 transition ${
                        color === c.value
                          ? 'scale-110 border-slate-900 dark:border-white'
                          : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c.value }}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Pilih Ikon
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {CATEGORY_ICONS.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setIcon(ic)}
                      className={`flex items-center justify-center rounded-xl border p-2 transition ${
                        icon === ic
                          ? 'border-tempo-electric bg-tempo-electric/10'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <CategoryIcon icon={ic} color={color} size={18} className="h-7 w-7" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold dark:border-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-tempo-electric py-2.5 text-sm font-bold text-white shadow-sm hover:bg-tempo-electric-hover disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Konfirmasi Hapus Kategori */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        variant={
          deleteTarget && getUsageCount(deleteTarget.id) > 0 ? 'warning' : 'danger'
        }
        title="Hapus Kategori?"
        description={
          deleteTarget
            ? getUsageCount(deleteTarget.id) > 0
              ? `Peringatan: Kategori "${deleteTarget.name}" saat ini digunakan oleh ${getUsageCount(
                  deleteTarget.id
                )} transaksi. Jika dihapus, transaksi lama akan tetap menyimpan nama kategori historisnya.`
              : `Apakah Anda yakin ingin menghapus kategori "${deleteTarget.name}"?`
            : ''
        }
        confirmLabel="Ya, Hapus Kategori"
        cancelLabel="Batalkan"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

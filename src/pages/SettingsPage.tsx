import React, { useState } from 'react';
import {
  ChevronRight,
  LogOut,
  Moon,
  ShieldCheck,
  Sun,
  Tag,
  Trash2,
} from 'lucide-react';
import { AppPage, UserProfile } from '../types';
import { ThemeMode } from '../hooks/useTheme';
import { ConfirmModal } from '../components/common/ConfirmModal';

interface SettingsPageProps {
  profile: UserProfile | null;
  theme: ThemeMode;
  trashCount: number;
  categoryCount: number;
  onToggleTheme: () => void;
  onNavigate: (page: AppPage) => void;
  onLogout: () => Promise<void>;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  profile,
  theme,
  trashCount,
  categoryCount,
  onToggleTheme,
  onNavigate,
  onLogout,
}) => {
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await onLogout();
    } finally {
      setLoggingOut(false);
      setConfirmLogout(false);
    }
  };

  const initial = (profile?.name || 'T').charAt(0).toUpperCase();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
          Pengaturan
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Kelola profil akun, kategori transaksi, riwayat penghapusan, dan preferensi tampilan.
        </p>
      </div>

      {/* Profil Akun */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-tempo-card-dark">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-tempo-navy to-tempo-electric text-xl font-extrabold text-white">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base font-extrabold text-slate-900 dark:text-white">
              {profile?.name || 'Pengguna TEMPO'}
            </h2>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {profile?.email || ''}
            </p>
            <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              <ShieldCheck size={12} />
              Akun Terproteksi Firebase
            </div>
          </div>
        </div>
      </div>

      {/* Menu Pengaturan */}
      <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card dark:divide-slate-800 dark:border-slate-800 dark:bg-tempo-card-dark">
        <button
          type="button"
          onClick={() => onNavigate('categories')}
          className="flex w-full items-center justify-between p-4 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-tempo-electric dark:bg-blue-950/50">
              <Tag size={18} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Pengaturan Kategori
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {categoryCount} kategori utang & piutang tersimpan
              </p>
            </div>
          </div>
          <ChevronRight size={18} className="text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('trash')}
          className="flex w-full items-center justify-between p-4 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
              <Trash2 size={18} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Sampah / Riwayat Penghapusan
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {trashCount > 0
                  ? `${trashCount} transaksi dapat dipulihkan`
                  : 'Tidak ada transaksi di sampah'}
              </p>
            </div>
          </div>
          <ChevronRight size={18} className="text-slate-400" />
        </button>

        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Preferensi Tampilan
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Saat ini: {theme === 'dark' ? 'Mode Gelap (Dark)' : 'Mode Terang (Light)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {theme === 'dark' ? 'Ubah ke Terang' : 'Ubah ke Gelap'}
          </button>
        </div>
      </div>

      {/* Tombol Logout */}
      <button
        type="button"
        onClick={() => setConfirmLogout(true)}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 py-3.5 text-sm font-bold text-red-600 transition hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-950/60"
      >
        <LogOut size={18} />
        Keluar dari Akun (Logout)
      </button>

      <ConfirmModal
        isOpen={confirmLogout}
        variant="danger"
        title="Keluar dari TEMPO?"
        description="Anda harus masuk kembali menggunakan email dan kata sandi untuk mengakses catatan utang piutang Anda."
        confirmLabel="Ya, Keluar"
        cancelLabel="Batal"
        loading={loggingOut}
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </div>
  );
};

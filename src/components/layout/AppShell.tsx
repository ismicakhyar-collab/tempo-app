import React from 'react';
import {
  Activity,
  ArrowLeftRight,
  Home,
  LucideIcon,
  Moon,
  Plus,
  Settings,
  Sun,
  Tag,
  Trash2,
} from 'lucide-react';
import { AppPage, UserProfile } from '../../types';
import { ThemeMode } from '../../hooks/useTheme';
import { TempoLogo } from '../common/TempoLogo';

interface AppShellProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  onAddNew: () => void;
  profile: UserProfile | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
  trashCount: number;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activePage,
  onNavigate,
  onAddNew,
  profile,
  theme,
  onToggleTheme,
  trashCount,
  children,
}) => {
  const sidebarItems: Array<{
    id: AppPage;
    label: string;
    icon: LucideIcon;
    badge?: number;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'transactions', label: 'Daftar Transaksi', icon: ArrowLeftRight },
    { id: 'activity', label: 'Riwayat Aktivitas', icon: Activity },
    { id: 'categories', label: 'Kategori Custom', icon: Tag },
    { id: 'trash', label: 'Sampah', icon: Trash2, badge: trashCount },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  const initial = (profile?.name || 'T').charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-tempo-surface text-slate-900 dark:bg-tempo-surface-dark dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-tempo-navy text-white lg:flex">
        <div className="flex items-center justify-between px-6 py-6">
          <TempoLogo light />
        </div>

        <div className="px-4">
          <button
            type="button"
            onClick={onAddNew}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-tempo-electric to-blue-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-tempo-electric/25 transition hover:brightness-110 active:scale-[0.99]"
          >
            <Plus size={18} />
            Tambah Catatan
          </button>
        </div>

        <nav className="mt-6 flex-1 space-y-1 px-3">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-white/15 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon size={18} />
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="rounded-full bg-rose-500/90 px-2 py-0.5 text-[11px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Sidebar User & Theme */}
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-white/5 p-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-tempo-teal font-bold text-tempo-navy">
                {initial}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-white">
                  {profile?.

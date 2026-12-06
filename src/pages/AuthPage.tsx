import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { isFirebaseConfigured } from '../config/firebase';
import { useToast } from '../hooks/useToast';
import {
  getFirebaseErrorMessage,
  loginUser,
  registerUser,
  resetPassword,
} from '../services/authService';
import { TempoLogo } from '../components/common/TempoLogo';

type AuthMode = 'login' | 'register' | 'forgot';

export const AuthPage: React.FC = () => {
  const { showToast } = useToast();
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (!isFirebaseConfigured) {
      setError('Konfigurasi Firebase (.env) belum diisi. Lihat panduan di bawah.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await loginUser(email, password);
        showToast({ type: 'success', title: 'Selamat datang kembali!' });
      } else if (mode === 'register') {
        if (!name.trim()) {
          setError('Nama lengkap wajib diisi.');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setError('Kata sandi minimal 6 karakter.');
          setLoading(false);
          return;
        }
        await registerUser(name, email, password);
        showToast({
          type: 'success',
          title: 'Akun berhasil dibuat',
          message: 'Selamat datang di TEMPO!',
        });
      } else {
        await resetPassword(email);
        setInfoMsg(
          'Tautan reset kata sandi telah dikirim ke email Anda. Silakan periksa kotak masuk atau folder spam.'
        );
      }
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-tempo-surface dark:bg-tempo-surface-dark lg:flex-row">
      {/* Left Hero Panel (UOB TMRW Inspired Deep Navy) */}
      <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-tempo-navy via-tempo-navy-light to-[#0D2E63] px-6 py-10 text-white lg:w-[46%] lg:px-12 lg:py-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-tempo-electric/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-tempo-teal/15 blur-3xl" />

        <div className="relative z-10">
          <TempoLogo light size="lg" />
          <h1 className="mt-8 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
            Kendali Penuh atas Utang & Piutang Pribadi Anda.
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
            Catat pinjaman, pantau jatuh tempo, kelola cicilan bertahap, dan jaga
            hubungan finansial tetap transparan dalam satu antarmuka perbankan modern.
          </p>
        </div>

        <div className="relative z-10 mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-12">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
            <ShieldCheck size={20} className="text-tempo-teal" />
            <p className="mt-2 text-xs font-bold text-white">Privasi Terisolasi</p>
            <p className="mt-0.5 text-[11px] text-slate-300">
              Dilindungi Firebase Auth & Firestore Security Rules per akun.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
            <KeyRound size={20} className="text-tempo-electric" />
            <p className="mt-2 text-xs font-bold text-white">Sinkron Real-time</p>
            <p className="mt-0.5 text-[11px] text-slate-300">
              Riwayat cicilan, kategori custom, dan audit aktivitas selalu tersimpan.
            </p>
          </div>
        </div>
      </div>

      {/* Right Auth Form */}
      <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          {!isFirebaseConfigured && (
            <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle size={16} />
                Konfigurasi Firebase Belum Terdeteksi
              </div>
              <p className="mt-1 leading-relaxed">
                Salin file <code className="font-mono font-semibold">.env.example</code>{' '}
                menjadi <code className="font-mono font-semibold">.env</code> dan isi
                kredensial Firebase Web App Anda agar fitur autentikasi & database aktif.
              </p>
            </div>
          )}

          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-tempo-card-dark sm:p-8">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {mode === 'login'
                ? 'Masuk ke TEMPO'
                : mode === 'register'
                ? 'Buat Akun Baru'
                : 'Reset Kata Sandi'}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {mode === 'login'
                ? 'Masukkan email dan kata sandi untuk mengakses catatan Anda.'
                : mode === 'register'
                ? 'Daftar gratis untuk mulai mencatat utang dan piutang secara aman.'
                : 'Masukkan email terdaftar untuk menerima tautan pemulihan.'}
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300">
                {error}
              </div>
            )}

            {infoMsg && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/50 dark:text-emerald-300">
                {infoMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nama Anda"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none focus:border-tempo-electric focus:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none focus:border-tempo-electric focus:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
                  />
                </div>
              </div>

              {mode !== 'forgot' && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Kata Sandi
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode('forgot');
                          setError('');
                          setInfoMsg('');
                        }}
                        className="text-xs font-semibold text-tempo-electric hover:underline dark:text-tempo-teal"
                      >
                        Lupa kata sandi?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none focus:border-tempo-electric focus:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-tempo-electric py-3 text-sm font-bold text-white shadow-sm transition hover:bg-tempo-electric-hover disabled:opacity-50"
              >
                {loading
                  ? 'Memproses...'
                  : mode === 'login'
                  ? 'Masuk Sekarang'
                  : mode === 'register'
                  ? 'Daftar Akun'
                  : 'Kirim Tautan Reset'}
                {!loading && <ArrowRight size={16} />}
              </button>
            </form>

            <div className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              {mode === 'login' ? (
                <>
                  Belum memiliki akun?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError('');
                      setInfoMsg('');
                    }}
                    className="font-bold text-tempo-electric hover:underline dark:text-tempo-teal"
                  >
                    Daftar Sekarang
                  </button>
                </>
              ) : (
                <>
                  Sudah punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                      setInfoMsg('');
                    }}
                    className="font-bold text-tempo-electric hover:underline dark:text-tempo-teal"
                  >
                    Masuk di sini
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import { Timestamp } from 'firebase/firestore';
import { TransactionStatus } from '../types';

const JAKARTA_TZ = 'Asia/Jakarta';

/**
 * Format angka menjadi mata uang Rupiah (contoh: Rp1.000.000)
 */
export function formatRupiah(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safeAmount);
}

/**
 * Konversi Timestamp / Date / string menjadi objek Date
 */
export function toDate(value: Timestamp | Date | string | null | undefined): Date | null {
  if (!value) return null;
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Format tanggal Indonesia dengan zona waktu Asia/Jakarta
 */
export function formatDateID(
  value: Timestamp | Date | string | null | undefined,
  options: { withTime?: boolean; shortMonth?: boolean } = {}
): string {
  const date = toDate(value);
  if (!date) return '-';

  const dateStr = new Intl.DateTimeFormat('id-ID', {
    timeZone: JAKARTA_TZ,
    day: '2-digit',
    month: options.shortMonth ? 'short' : 'long',
    year: 'numeric',
  }).format(date);

  if (!options.withTime) return dateStr;

  const timeStr = new Intl.DateTimeFormat('id-ID', {
    timeZone: JAKARTA_TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);

  return `${dateStr}, ${timeStr} WIB`;
}

/**
 * Format ke YYYY-MM-DD (zona waktu Asia/Jakarta) untuk input <input type="date">
 */
export function toInputDate(value?: Timestamp | Date | string | null): string {
  const date = value ? toDate(value) : new Date();
  if (!date) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: JAKARTA_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find((p) => p.type === 'year')?.value ?? '';
  const month = parts.find((p) => p.type === 'month')?.value ?? '';
  const day = parts.find((p) => p.type === 'day')?.value ?? '';
  return `${year}-${month}-${day}`;
}

/**
 * Buat Firestore Timestamp dari string YYYY-MM-DD pada pukul 12:00 WIB agar bebas pergeseran hari
 */
export function inputDateToTimestamp(dateStr: string): Timestamp {
  const [year, month, day] = dateStr.split('-').map(Number);
  // 12:00 WIB = 05:00 UTC
  const utcDate = new Date(Date.UTC(year, month - 1, day, 5, 0, 0));
  return Timestamp.fromDate(utcDate);
}

/**
 * Cek apakah transaksi terlambat jatuh tempo (berdasarkan hari ini di Asia/Jakarta)
 */
export function isTransactionOverdue(
  dueDate: Timestamp | Date | string | null | undefined,
  status: TransactionStatus
): boolean {
  if (status === 'paid' || !dueDate) return false;
  const dueStr = toInputDate(dueDate);
  const todayStr = toInputDate(new Date());
  if (!dueStr || !todayStr) return false;
  return dueStr < todayStr;
}

/**
 * Parse input string angka menjadi number valid
 */
export function parseNumericInput(raw: string): number {
  const digits = raw.replace(/[^\d]/g, '');
  return digits ? Number(digits) : 0;
}

/**
 * Format angka mentah untuk tampilan input (contoh: 1000000 -> 1.000.000)
 */
export function formatThousands(amount: number): string {
  if (!amount) return '';
  return new Intl.NumberFormat('id-ID').format(amount);
}

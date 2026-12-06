import { PaymentMethod, TransactionType } from '../types';

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Tunai',
  bank_transfer: 'Transfer Bank',
  e_wallet: 'E-Wallet',
  other: 'Lainnya',
};

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  receivable: 'Piutang',
  payable: 'Utang',
};

export const CATEGORY_COLORS = [
  { name: 'Electric Blue', value: '#1D63FF' },
  { name: 'Teal', value: '#00BFA6' },
  { name: 'Deep Navy', value: '#0B1D3A' },
  { name: 'Emerald', value: '#10B981' },
  { name: 'Amber', value: '#F59E0B' },
  { name: 'Rose', value: '#EF4444' },
  { name: 'Violet', value: '#8B5CF6' },
  { name: 'Cyan', value: '#06B6D4' },
];

export const CATEGORY_ICONS = [
  'User',
  'Users',
  'Home',
  'ShoppingBag',
  'Briefcase',
  'Wallet',
  'CreditCard',
  'HeartHandshake',
  'Building2',
  'Utensils',
  'Car',
  'Tag',
] as const;

export const DEFAULT_CATEGORIES: Array<{
  name: string;
  type: TransactionType;
  color: string;
  icon: string;
}> = [
  // Piutang
  { name: 'Pinjaman Pribadi', type: 'receivable', color: '#1D63FF', icon: 'User' },
  { name: 'Keluarga', type: 'receivable', color: '#00BFA6', icon: 'HeartHandshake' },
  { name: 'Teman', type: 'receivable', color: '#06B6D4', icon: 'Users' },
  { name: 'Bisnis', type: 'receivable', color: '#8B5CF6', icon: 'Briefcase' },
  { name: 'Lainnya', type: 'receivable', color: '#64748B', icon: 'Tag' },
  // Utang
  { name: 'Pinjaman Pribadi', type: 'payable', color: '#EF4444', icon: 'Wallet' },
  { name: 'Kebutuhan Rumah Tangga', type: 'payable', color: '#F59E0B', icon: 'Home' },
  { name: 'Belanja', type: 'payable', color: '#EC4899', icon: 'ShoppingBag' },
  { name: 'Bisnis', type: 'payable', color: '#0B1D3A', icon: 'Building2' },
  { name: 'Lainnya', type: 'payable', color: '#64748B', icon: 'Tag' },
];

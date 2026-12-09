import { Timestamp } from 'firebase/firestore';

export type TransactionType = 'receivable' | 'payable';

export type PaymentMethod = 'cash' | 'bank_transfer' | 'e_wallet' | 'other';

export type TransactionStatus = 'unpaid' | 'partial' | 'paid';

export type ActivityAction =
  | 'created'
  | 'updated'
  | 'payment_added'
  | 'marked_paid'
  | 'soft_deleted'
  | 'restored'
  | 'permanently_deleted';

export type AppPage =
  | 'dashboard'
  | 'transactions'
  | 'activity'
  | 'settings'
  | 'categories'
  | 'trash';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  walletBalance: number;
  createdAt: Timestamp | null;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  icon: string;
  createdAt: Timestamp | null;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  personName: string;
  amount: number;
  paidAmount: number;
  remainingAmount: number;
  categoryId: string;
  categoryName: string;
  categoryColor?: string;
  categoryIcon?: string;
  transactionDate: Timestamp;
  dueDate: Timestamp | null;
  description: string;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  isDeleted: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  deletedAt: Timestamp | null;
}

export interface TransactionFormInput {
  type: TransactionType;
  personName: string;
  amount: number;
  categoryId: string;
  categoryName: string;
  categoryColor?: string;
  categoryIcon?: string;
  transactionDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD or ''
  description: string;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
}

export interface PaymentRecord {
  id: string;
  amount: number;
  paymentDate: Timestamp;
  paymentMethod: PaymentMethod;
  note: string;
  createdAt: Timestamp | null;
}

export type WalletEffect = 'add' | 'subtract' | 'none';

export interface PaymentFormInput {
  amount: number;
  paymentDate: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  note: string;
  walletEffect?: WalletEffect;
}

export interface ActivityLog {
  id: string;
  action: ActivityAction;
  transactionId: string;
  transactionName: string;
  amount: number;
  description: string;
  timestamp: Timestamp | null;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

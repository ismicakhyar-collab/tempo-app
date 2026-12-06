import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import {
  PaymentFormInput,
  PaymentMethod,
  PaymentRecord,
  Transaction,
  TransactionFormInput,
  TransactionStatus,
  TransactionType,
} from '../types';
import { formatRupiah, inputDateToTimestamp } from '../utils/format';
import { logActivity } from './activityService';

function mapTransactionDoc(id: string, data: Record<string, unknown>): Transaction {
  return {
    id,
    type: (data.type as TransactionType) || 'receivable',
    personName: (data.personName as string) || '',
    amount: Number(data.amount) || 0,
    paidAmount: Number(data.paidAmount) || 0,
    remainingAmount: Number(data.remainingAmount) ?? Number(data.amount) ?? 0,
    categoryId: (data.categoryId as string) || '',
    categoryName: (data.categoryName as string) || 'Lainnya',
    categoryColor: (data.categoryColor as string) || '#1D63FF',
    categoryIcon: (data.categoryIcon as string) || 'Tag',
    transactionDate: data.transactionDate as Timestamp,
    dueDate: (data.dueDate as Timestamp | null) ?? null,
    description: (data.description as string) || '',
    paymentMethod: (data.paymentMethod as PaymentMethod) || 'bank_transfer',
    status: (data.status as TransactionStatus) || 'unpaid',
    isDeleted: Boolean(data.isDeleted),
    createdAt: (data.createdAt as Timestamp | null) ?? null,
    updatedAt: (data.updatedAt as Timestamp | null) ?? null,
    deletedAt: (data.deletedAt as Timestamp | null) ?? null,
  };
}

export function subscribeActiveTransactions(
  uid: string,
  onData: (transactions: Transaction[]) => void,
  onError?: (error: Error) => void
): () => void {
  const q = query(
    collection(db, 'users', uid, 'transactions'),
    where('isDeleted', '==', false)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapTransactionDoc(d.id, d.data()))
        .sort((a, b) => {
          const timeA = a.transactionDate?.toMillis?.() ?? 0;
          const timeB = b.transactionDate?.toMillis?.() ?? 0;
          return timeB - timeA;
        });
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function subscribeDeletedTransactions(
  uid: string,
  onData: (transactions: Transaction[]) => void,
  onError?: (error: Error) => void
): () => void {
  const q = query(
    collection(db, 'users', uid, 'transactions'),
    where('isDeleted', '==', true)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapTransactionDoc(d.id, d.data()))
        .sort((a, b) => {
          const timeA = a.deletedAt?.toMillis?.() ?? 0;
          const timeB = b.deletedAt?.toMillis?.() ?? 0;
          return timeB - timeA;
        });
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export async function createTransaction(
  uid: string,
  input: TransactionFormInput
): Promise<Transaction> {
  const txTimestamp = inputDateToTimestamp(input.transactionDate);
  const dueTimestamp = input.dueDate ? inputDateToTimestamp(input.dueDate) : null;

  const isInitiallyPaid = input.status === 'paid';
  const paidAmount = isInitiallyPaid ? input.amount : 0;
  const remainingAmount = isInitiallyPaid ? 0 : input.amount;

  const docData = {
    type: input.type,
    personName: input.personName.trim(),
    amount: input.amount,
    paidAmount,
    remainingAmount,
    categoryId: input.categoryId,
    categoryName: input.categoryName,
    categoryColor: input.categoryColor || '#1D63FF',
    categoryIcon: input.categoryIcon || 'Tag',
    transactionDate: txTimestamp,
    dueDate: dueTimestamp,
    description: input.description.trim(),
    paymentMethod: input.paymentMethod,
    status: input.status,
    isDeleted: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    deletedAt: null,
  };

  const docRef = await addDoc(collection(db, 'users', uid, 'transactions'), docData);

  if (isInitiallyPaid) {
    await addDoc(collection(db, 'users', uid, 'transactions', docRef.id, 'payments'), {
      amount: input.amount,
      paymentDate: txTimestamp,
      paymentMethod: input.paymentMethod,
      note: 'Pembayaran penuh saat pencatatan awal',
      createdAt: serverTimestamp(),
    });
  }

  const jenisLabel = input.type === 'receivable' ? 'Piutang' : 'Utang';
  await logActivity(uid, {
    action: 'created',
    transactionId: docRef.id,
    transactionName: input.personName.trim(),
    amount: input.amount,
    description: `Mencatat ${jenisLabel} baru kepada/dari ${input.personName.trim()} sebesar ${formatRupiah(input.amount)} (${input.categoryName}).`,
  });

  return {
    id: docRef.id,
    type: input.type,
    personName: input.personName.trim(),
    amount: input.amount,
    paidAmount,
    remainingAmount,
    categoryId: input.categoryId,
    categoryName: input.categoryName,
    categoryColor: input.categoryColor || '#1D63FF',
    categoryIcon: input.categoryIcon || 'Tag',
    transactionDate: txTimestamp,
    dueDate: dueTimestamp,
    description: input.description.trim(),
    paymentMethod: input.paymentMethod,
    status: input.status,
    isDeleted: false,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    deletedAt: null,
  };
}

export async function updateTransaction(
  uid: string,
  txId: string,
  input: TransactionFormInput,
  oldTx: Transaction
): Promise<void> {
  const txTimestamp = inputDateToTimestamp(input.transactionDate);
  const dueTimestamp = input.dueDate ? inputDateToTimestamp(input.dueDate) : null;

  let paidAmount = oldTx.paidAmount;
  if (input.status === 'paid') {
    paidAmount = input.amount;
  } else if (paidAmount >= input.amount) {
    paidAmount = input.amount;
  }

  const remainingAmount = Math.max(0, input.amount - paidAmount);
  let computedStatus: TransactionStatus = input.status;
  if (remainingAmount === 0) {
    computedStatus = 'paid';
  } else if (paidAmount > 0) {
    computedStatus = 'partial';
  } else {
    computedStatus = 'unpaid';
  }

  const ref = doc(db, 'users', uid, 'transactions', txId);
  await updateDoc(ref, {
    type: input.type,
    personName: input.personName.trim(),
    amount: input.amount,
    paidAmount,
    remainingAmount,
    categoryId: input.categoryId,
    categoryName: input.categoryName,
    categoryColor: input.categoryColor || '#1D63FF',
    categoryIcon: input.categoryIcon || 'Tag',
    transactionDate: txTimestamp,
    dueDate: dueTimestamp,
    description: input.description.trim(),
    paymentMethod: input.paymentMethod,
    status: computedStatus,
    updatedAt: serverTimestamp(),
  });

  await logActivity(uid, {
    action: 'updated',
    transactionId: txId,
    transactionName: input.personName.trim(),
    amount: input.amount,
    description: `Memperbarui transaksi ${input.personName.trim()} (nominal ${formatRupiah(input.amount)}).`,
  });
}

export async function addPayment(
  uid: string,
  tx: Transaction,
  paymentInput: PaymentFormInput
): Promise<void> {
  if (paymentInput.amount <= 0) {
    throw new Error('Nominal pembayaran harus lebih dari Rp0.');
  }

  const txRef = doc(db, 'users', uid, 'transactions', tx.id);
  const paymentColRef = collection(db, 'users', uid, 'transactions', tx.id, 'payments');
  const paymentDateTs = inputDateToTimestamp(paymentInput.paymentDate);

  let newRemaining = 0;

  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(txRef);
    if (!snap.exists()) {
      throw new Error('Transaksi tidak ditemukan.');
    }

    const currentData = snap.data();
    const currentAmount = Number(currentData.amount) || 0;
    const currentPaid = Number(currentData.paidAmount) || 0;
    const currentRemaining = Math.max(0, currentAmount - currentPaid);

    if (paymentInput.amount > currentRemaining) {
      throw new Error(
        `Pembayaran melebihi sisa kewajiban (${formatRupiah(currentRemaining)}).`
      );
    }

    const updatedPaid = currentPaid + paymentInput.amount;
    newRemaining = Math.max(0, currentAmount - updatedPaid);
    const updatedStatus: TransactionStatus =
      newRemaining === 0 ? 'paid' : 'partial';

    const newPaymentRef = doc(paymentColRef);
    transaction.set(newPaymentRef, {
      amount: paymentInput.amount,
      paymentDate: paymentDateTs,
      paymentMethod: paymentInput.paymentMethod,
      note: paymentInput.note.trim(),
      createdAt: serverTimestamp(),
    });

    transaction.update(txRef, {
      paidAmount: updatedPaid,
      remainingAmount: newRemaining,
      status: updatedStatus,
      updatedAt: serverTimestamp(),
    });
  });

  await logActivity(uid, {
    action: 'payment_added',
    transactionId: tx.id,
    transactionName: tx.personName,
    amount: paymentInput.amount,
    description: `Mencatat pembayaran sebesar ${formatRupiah(paymentInput.amount)} untuk ${tx.personName}. Sisa: ${formatRupiah(newRemaining)}.`,
  });
}

export async function markTransactionAsPaid(uid: string, tx: Transaction): Promise<void> {
  const txRef = doc(db, 'users', uid, 'transactions', tx.id);
  const paymentColRef = collection(db, 'users', uid, 'transactions', tx.id, 'payments');

  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(txRef);
    if (!snap.exists()) {
      throw new Error('Transaksi tidak ditemukan.');
    }

    const data = snap.data();
    const total = Number(data.amount) || 0;
    const paid = Number(data.paidAmount) || 0;
    const remaining = Math.max(0, total - paid);

    if (remaining > 0) {
      const paymentRef = doc(paymentColRef);
      transaction.set(paymentRef, {
        amount: remaining,
        paymentDate: Timestamp.now(),
        paymentMethod: data.paymentMethod || 'cash',
        note: 'Pelunasan penuh',
        createdAt: serverTimestamp(),
      });
    }

    transaction.update(txRef, {
      paidAmount: total,
      remainingAmount: 0,
      status: 'paid',
      updatedAt: serverTimestamp(),
    });
  });

  await logActivity(uid, {
    action: 'marked_paid',
    transactionId: tx.id,
    transactionName: tx.personName,
    amount: tx.remainingAmount > 0 ? tx.remainingAmount : tx.amount,
    description: `Menandai transaksi ${tx.personName} (${formatRupiah(tx.amount)}) sebagai Lunas.`,
  });
}

export function subscribePayments(
  uid: string,
  txId: string,
  onData: (payments: PaymentRecord[]) => void,
  onError?: (error: Error) => void
): () => void {
  const q = query(
    collection(db, 'users', uid, 'transactions', txId, 'payments'),
    orderBy('paymentDate', 'desc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: PaymentRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          amount: Number(data.amount) || 0,
          paymentDate: data.paymentDate as Timestamp,
          paymentMethod: (data.paymentMethod as PaymentMethod) || 'cash',
          note: (data.note as string) || '',
          createdAt: (data.createdAt as Timestamp | null) ?? null,
        };
      });
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export async function softDeleteTransaction(uid: string, tx: Transaction): Promise<void> {
  const ref = doc(db, 'users', uid, 'transactions', tx.id);
  await updateDoc(ref, {
    isDeleted: true,
    deletedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await logActivity(uid, {
    action: 'soft_deleted',
    transactionId: tx.id,
    transactionName: tx.personName,
    amount: tx.amount,
    description: `Memindahkan transaksi ${tx.personName} (${formatRupiah(tx.amount)}) ke Sampah / Riwayat Penghapusan.`,
  });
}

export async function restoreTransaction(uid: string, tx: Transaction): Promise<void> {
  const ref = doc(db, 'users', uid, 'transactions', tx.id);
  await updateDoc(ref, {
    isDeleted: false,
    deletedAt: null,
    updatedAt: serverTimestamp(),
  });

  await logActivity(uid, {
    action: 'restored',
    transactionId: tx.id,
    transactionName: tx.personName,
    amount: tx.amount,
    description: `Memulihkan transaksi ${tx.personName} (${formatRupiah(tx.amount)}) ke daftar aktif.`,
  });
}

export async function permanentlyDeleteTransaction(
  uid: string,
  tx: Transaction
): Promise<void> {
  const paymentsSnap = await getDocs(
    collection(db, 'users', uid, 'transactions', tx.id, 'payments')
  );

  if (!paymentsSnap.empty) {
    const batch = writeBatch(db);
    paymentsSnap.docs.forEach((pDoc) => {
      batch.delete(pDoc.ref);
    });
    await batch.commit();
  }

  await deleteDoc(doc(db, 'users', uid, 'transactions', tx.id));

  await logActivity(uid, {
    action: 'permanently_deleted',
    transactionId: tx.id,
    transactionName: tx.personName,
    amount: tx.amount,
    description: `Menghapus permanen transaksi ${tx.personName} (${formatRupiah(tx.amount)}).`,
  });
}

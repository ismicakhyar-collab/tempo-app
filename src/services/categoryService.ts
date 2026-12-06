import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Category, TransactionType } from '../types';
import { DEFAULT_CATEGORIES } from '../utils/constants';

export function subscribeCategories(
  uid: string,
  onData: (categories: Category[]) => void,
  onError?: (error: Error) => void
): () => void {
  const q = query(
    collection(db, 'users', uid, 'categories'),
    orderBy('createdAt', 'asc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: Category[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: data.name,
          type: data.type as TransactionType,
          color: data.color || '#1D63FF',
          icon: data.icon || 'Tag',
          createdAt: data.createdAt ?? null,
        };
      });
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export async function seedDefaultCategories(uid: string): Promise<void> {
  const catCol = collection(db, 'users', uid, 'categories');
  const existing = await getDocs(catCol);
  if (!existing.empty) return;

  const batch = writeBatch(db);
  for (const cat of DEFAULT_CATEGORIES) {
    const ref = doc(catCol);
    batch.set(ref, {
      ...cat,
      createdAt: serverTimestamp(),
    });
  }
  await batch.commit();
}

export async function createCategory(
  uid: string,
  input: { name: string; type: TransactionType; color: string; icon: string }
): Promise<string> {
  const docRef = await addDoc(collection(db, 'users', uid, 'categories'), {
    name: input.name.trim(),
    type: input.type,
    color: input.color,
    icon: input.icon,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateCategory(
  uid: string,
  categoryId: string,
  input: { name: string; type: TransactionType; color: string; icon: string }
): Promise<void> {
  const ref = doc(db, 'users', uid, 'categories', categoryId);
  await updateDoc(ref, {
    name: input.name.trim(),
    type: input.type,
    color: input.color,
    icon: input.icon,
  });
}

export async function deleteCategory(uid: string, categoryId: string): Promise<void> {
  const ref = doc(db, 'users', uid, 'categories', categoryId);
  await deleteDoc(ref);
}

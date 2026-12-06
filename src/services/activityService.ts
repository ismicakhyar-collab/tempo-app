import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { ActivityAction, ActivityLog } from '../types';

export async function logActivity(
  uid: string,
  payload: {
    action: ActivityAction;
    transactionId: string;
    transactionName: string;
    amount: number;
    description: string;
  }
): Promise<void> {
  await addDoc(collection(db, 'users', uid, 'activityLogs'), {
    action: payload.action,
    transactionId: payload.transactionId,
    transactionName: payload.transactionName,
    amount: payload.amount,
    description: payload.description,
    timestamp: serverTimestamp(),
  });
}

export function subscribeActivityLogs(
  uid: string,
  onData: (logs: ActivityLog[]) => void,
  onError?: (error: Error) => void
): () => void {
  const q = query(
    collection(db, 'users', uid, 'activityLogs'),
    orderBy('timestamp', 'desc'),
    limit(200)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ActivityLog[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          action: data.action as ActivityAction,
          transactionId: data.transactionId ?? '',
          transactionName: data.transactionName ?? '-',
          amount: typeof data.amount === 'number' ? data.amount : 0,
          description: data.description ?? '',
          timestamp: data.timestamp ?? null,
        };
      });
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

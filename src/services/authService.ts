import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { UserProfile } from '../types';
import { seedDefaultCategories } from './categoryService';

export function getFirebaseErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.';
    case 'auth/invalid-email':
      return 'Format alamat email tidak valid.';
    case 'auth/weak-password':
      return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email atau kata sandi salah. Periksa kembali kredensial Anda.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan gagal. Silakan tunggu beberapa saat.';
    case 'auth/network-request-failed':
      return 'Koneksi internet bermasalah. Periksa jaringan Anda.';
    case 'permission-denied':
      return 'Anda tidak memiliki izin untuk mengakses data ini.';
    default:
      return (error as Error)?.message || 'Terjadi kesalahan sistem. Silakan coba lagi.';
  }
}

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<UserProfile> {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const user = credential.user;

  await updateProfile(user, { displayName: name.trim() });

  const userRef = doc(db, 'users', user.uid);
  await setDoc(userRef, {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    walletBalance: 0,
    createdAt: serverTimestamp(),
  });

  await seedDefaultCategories(user.uid);

  return {
    uid: user.uid,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    walletBalance: 0,
    createdAt: null,
  };
}

export async function loginUser(email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    uid,
    name: data.name ?? 'Pengguna',
    email: data.email ?? '',
    walletBalance: Number(data.walletBalance) || 0,
    createdAt: data.createdAt ?? null,
  };
}

export function subscribeUserProfile(
  uid: string,
  fallback: { name: string; email: string },
  onData: (profile: UserProfile) => void
): () => void {
  const userRef = doc(db, 'users', uid);
  return onSnapshot(userRef, (snap) => {
    if (!snap.exists()) {
      onData({
        uid,
        name: fallback.name,
        email: fallback.email,
        walletBalance: 0,
        createdAt: null,
      });
      return;
    }
    const data = snap.data();
    onData({
      uid,
      name: data.name ?? fallback.name,
      email: data.email ?? fallback.email,
      walletBalance: Number(data.walletBalance) || 0,
      createdAt: data.createdAt ?? null,
    });
  });
}

export async function updateWalletBalance(uid: string, newBalance: number): Promise<void> {
  const userRef = doc(db, 'users', uid);
  await setDoc(userRef, { walletBalance: newBalance }, { merge: true });
}

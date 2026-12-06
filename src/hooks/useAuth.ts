import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../config/firebase';
import { getUserProfile } from '../services/authService';
import { seedDefaultCategories } from '../services/categoryService';
import { UserProfile } from '../types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const userProfile = await getUserProfile(firebaseUser.uid);
          setProfile(
            userProfile ?? {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || 'Pengguna TEMPO',
              email: firebaseUser.email || '',
              createdAt: null,
            }
          );
          await seedDefaultCategories(firebaseUser.uid);
        } catch (err) {
          console.error('Gagal memuat profil pengguna:', err);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { user, profile, loading };
}

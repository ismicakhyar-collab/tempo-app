import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../config/firebase';
import { subscribeUserProfile } from '../services/authService';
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

    let unsubProfile: (() => void) | null = null;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      setUser(firebaseUser);
      if (firebaseUser) {
        unsubProfile = subscribeUserProfile(
          firebaseUser.uid,
          {
            name: firebaseUser.displayName || 'Pengguna TEMPO',
            email: firebaseUser.email || '',
          },
          (userProfile) => {
            setProfile(userProfile);
            setLoading(false);
          }
        );

        try {
          await seedDefaultCategories(firebaseUser.uid);
        } catch (err) {
          console.error('Gagal menyiapkan kategori default:', err);
        }
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribe();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  return { user, profile, loading };
}

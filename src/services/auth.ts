import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import type { AdminUser } from '../types';
import { auth, db, isFirebaseConfigured, requireAuth, requireDb } from './firebase';

function isAuthorizedAdminDoc(data: Partial<AdminUser>): boolean {
  if (data.active === false) return false;
  if (data.role !== undefined) return data.role === 'admin';
  return data.active === true;
}

export async function verifyAdminRecord(uid: string): Promise<AdminUser | null> {
  if (!db) return null;
  const adminRef = doc(requireDb(), 'adminUsers', uid);
  const snap = await getDoc(adminRef);
  if (!snap.exists()) return null;
  const data = snap.data() as Partial<AdminUser>;
  if (!isAuthorizedAdminDoc(data)) {
    return null;
  }
  return {
    uid: snap.id,
    email: data.email || '',
    name: data.name || 'Campaign Administrator',
    role: 'admin',
    active: true,
  };
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<{ user: User; adminProfile: AdminUser }> {
  const authInstance = requireAuth();
  const credential = await signInWithEmailAndPassword(authInstance, email.trim(), password);
  try {
    const snap = await getDoc(doc(requireDb(), 'adminUsers', credential.user.uid));
    if (!snap.exists()) {
      await signOut(authInstance);
      throw new Error(
        `Authenticated, but no document exists at adminUsers/${credential.user.uid} in Firestore.`
      );
    }
    const data = snap.data() as Partial<AdminUser>;
    if (data.active === false) {
      await signOut(authInstance);
      throw new Error(`Admin account adminUsers/${credential.user.uid} is marked inactive.`);
    }
    if (!isAuthorizedAdminDoc(data)) {
      await signOut(authInstance);
      throw new Error(
        `Document adminUsers/${credential.user.uid} must have active: true or role: "admin".`
      );
    }
    return {
      user: credential.user,
      adminProfile: {
        uid: snap.id,
        email: data.email || credential.user.email || '',
        name: data.name || 'Campaign Administrator',
        role: 'admin',
        active: true,
      },
    };
  } catch (err) {
    const fbErr = err as { code?: string; message?: string };
    if (fbErr.code === 'permission-denied') {
      await signOut(authInstance);
      throw new Error(
        'Firestore denied reading adminUsers/{uid}. Publish firestore.rules in Firebase Console → Firestore → Rules (or run firebase deploy --only firestore:rules).'
      );
    }
    throw err;
  }
}

export async function logoutAdmin(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export function subscribeAdminAuth(
  callback: (state: { user: User | null; adminProfile: AdminUser | null; loading: boolean }) => void
): () => void {
  if (!isFirebaseConfigured || !auth) {
    callback({ user: null, adminProfile: null, loading: false });
    return () => {};
  }

  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback({ user: null, adminProfile: null, loading: false });
      return;
    }
    try {
      const adminProfile = await verifyAdminRecord(user.uid);
      if (!adminProfile) {
        callback({ user: null, adminProfile: null, loading: false });
        return;
      }
      callback({ user, adminProfile, loading: false });
    } catch {
      callback({ user: null, adminProfile: null, loading: false });
    }
  });
}

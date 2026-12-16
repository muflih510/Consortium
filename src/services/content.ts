import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type {
  Brochure,
  GalleryPhoto,
  LiveUpdate,
  Poster,
  ScheduleItem,
  Sponsor,
} from '../types';
import { db, isFirebaseConfigured, requireDb } from './firebase';

// ---------- SCHEDULE ----------
export async function getPublishedSchedule(): Promise<ScheduleItem[]> {
  if (!isFirebaseConfigured || !db) return [];
  const q = query(
    collection(db, 'schedule'),
    where('published', '==', true),
    orderBy('date', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<ScheduleItem, 'id'>) }))
    .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
}

export async function getAllSchedule(): Promise<ScheduleItem[]> {
  const firestore = requireDb();
  const q = query(collection(firestore, 'schedule'), orderBy('date', 'asc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ScheduleItem, 'id'>) }));
}

export async function createScheduleItem(
  item: Omit<ScheduleItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const firestore = requireDb();
  const ref = await addDoc(collection(firestore, 'schedule'), {
    ...item,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateScheduleItem(
  id: string,
  item: Partial<Omit<ScheduleItem, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const firestore = requireDb();
  await updateDoc(doc(firestore, 'schedule', id), {
    ...item,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteScheduleItem(id: string): Promise<void> {
  await deleteDoc(doc(requireDb(), 'schedule', id));
}

// ---------- GALLERY ----------
export async function getPublishedGallery(maxItems = 60): Promise<GalleryPhoto[]> {
  if (!isFirebaseConfigured || !db) return [];
  const q = query(
    collection(db, 'gallery'),
    where('published', '==', true),
    orderBy('createdAt', 'desc'),
    limit(maxItems)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryPhoto, 'id'>) }));
}

export async function getAllGallery(): Promise<GalleryPhoto[]> {
  const firestore = requireDb();
  const q = query(collection(firestore, 'gallery'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryPhoto, 'id'>) }));
}

export async function createGalleryPhoto(
  photo: Omit<GalleryPhoto, 'id' | 'createdAt'>
): Promise<string> {
  const firestore = requireDb();
  const ref = await addDoc(collection(firestore, 'gallery'), {
    ...photo,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateGalleryPhoto(
  id: string,
  patch: Partial<Omit<GalleryPhoto, 'id' | 'createdAt'>>
): Promise<void> {
  await updateDoc(doc(requireDb(), 'gallery', id), patch);
}

export async function deleteGalleryPhoto(id: string): Promise<void> {
  await deleteDoc(doc(requireDb(), 'gallery', id));
}

// ---------- LIVE UPDATES ----------
export async function getPublishedUpdates(maxItems = 20): Promise<LiveUpdate[]> {
  if (!isFirebaseConfigured || !db) return [];
  const q = query(
    collection(db, 'updates'),
    where('published', '==', true),
    orderBy('createdAt', 'desc'),
    limit(maxItems)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LiveUpdate, 'id'>) }));
}

export async function getAllUpdates(): Promise<LiveUpdate[]> {
  const firestore = requireDb();
  const q = query(collection(firestore, 'updates'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LiveUpdate, 'id'>) }));
}

export async function createLiveUpdate(
  item: Omit<LiveUpdate, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const ref = await addDoc(collection(requireDb(), 'updates'), {
    ...item,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateLiveUpdate(
  id: string,
  patch: Partial<Omit<LiveUpdate, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  await updateDoc(doc(requireDb(), 'updates', id), {
    ...patch,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteLiveUpdate(id: string): Promise<void> {
  await deleteDoc(doc(requireDb(), 'updates', id));
}

// ---------- POSTERS ----------
export async function getPublishedPosters(): Promise<Poster[]> {
  if (!isFirebaseConfigured || !db) return [];
  const q = query(
    collection(db, 'posters'),
    where('published', '==', true),
    orderBy('displayOrder', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Poster, 'id'>) }));
}

export async function getAllPosters(): Promise<Poster[]> {
  const firestore = requireDb();
  const q = query(collection(firestore, 'posters'), orderBy('displayOrder', 'asc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Poster, 'id'>) }));
}

export async function createPoster(
  item: Omit<Poster, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const ref = await addDoc(collection(requireDb(), 'posters'), {
    ...item,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updatePoster(
  id: string,
  patch: Partial<Omit<Poster, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  await updateDoc(doc(requireDb(), 'posters', id), {
    ...patch,
    updatedAt: serverTimestamp(),
  });
}

export async function deletePoster(id: string): Promise<void> {
  await deleteDoc(doc(requireDb(), 'posters', id));
}

// ---------- BROCHURES ----------
export async function getPublishedBrochure(): Promise<Brochure | null> {
  if (!isFirebaseConfigured || !db) return null;
  const q = query(
    collection(db, 'brochures'),
    where('published', '==', true),
    orderBy('createdAt', 'desc'),
    limit(1)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const first = snap.docs[0];
  return { id: first.id, ...(first.data() as Omit<Brochure, 'id'>) };
}

export async function getAllBrochures(): Promise<Brochure[]> {
  const firestore = requireDb();
  const q = query(collection(firestore, 'brochures'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Brochure, 'id'>) }));
}

export async function createBrochure(
  item: Omit<Brochure, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const ref = await addDoc(collection(requireDb(), 'brochures'), {
    ...item,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateBrochure(
  id: string,
  patch: Partial<Omit<Brochure, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  await updateDoc(doc(requireDb(), 'brochures', id), {
    ...patch,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteBrochure(id: string): Promise<void> {
  await deleteDoc(doc(requireDb(), 'brochures', id));
}

// ---------- SPONSORS ----------
export async function getPublishedSponsors(): Promise<Sponsor[]> {
  if (!isFirebaseConfigured || !db) return [];
  const q = query(
    collection(db, 'sponsors'),
    where('published', '==', true),
    orderBy('displayOrder', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Sponsor, 'id'>) }));
}

export async function getAllSponsors(): Promise<Sponsor[]> {
  const firestore = requireDb();
  const q = query(collection(firestore, 'sponsors'), orderBy('displayOrder', 'asc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Sponsor, 'id'>) }));
}

export async function createSponsor(
  item: Omit<Sponsor, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const ref = await addDoc(collection(requireDb(), 'sponsors'), {
    ...item,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateSponsor(
  id: string,
  patch: Partial<Omit<Sponsor, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  await updateDoc(doc(requireDb(), 'sponsors', id), {
    ...patch,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteSponsor(id: string): Promise<void> {
  await deleteDoc(doc(requireDb(), 'sponsors', id));
}

// ---------- AGGREGATE COUNTS FOR ADMIN OVERVIEW ----------
export async function getAdminContentCounts(): Promise<{
  galleryCount: number;
  updatesCount: number;
}> {
  const firestore = requireDb();
  const [gallerySnap, updatesSnap] = await Promise.all([
    getCountFromServer(collection(firestore, 'gallery')),
    getCountFromServer(collection(firestore, 'updates')),
  ]);
  return {
    galleryCount: gallerySnap.data().count,
    updatesCount: updatesSnap.data().count,
  };
}

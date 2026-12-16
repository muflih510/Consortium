import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { Project, ProjectCounter } from '../types';
import { slugify } from '../utils/format';
import { db, isFirebaseConfigured, requireDb } from './firebase';

const COLLECTION = 'projects';
const COUNTERS_COLLECTION = 'projectCounters';

export async function getPublishedProjects(): Promise<Project[]> {
  if (!isFirebaseConfigured || !db) return [];
  const q = query(
    collection(db, COLLECTION),
    where('status', '==', 'published'),
    orderBy('eventDate', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Project, 'id'>) }));
}

export async function getAllProjects(): Promise<Project[]> {
  const firestore = requireDb();
  const q = query(collection(firestore, COLLECTION), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Project, 'id'>) }));
}

export async function getProjectById(id: string): Promise<Project | null> {
  const firestore = requireDb();
  const snap = await getDoc(doc(firestore, COLLECTION, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<Project, 'id'>) };
}

export async function getPublishedProjectBySlug(slug: string): Promise<Project | null> {
  if (!isFirebaseConfigured || !db) return null;
  const q = query(
    collection(db, COLLECTION),
    where('slug', '==', slug),
    where('status', '==', 'published'),
    limit(1)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const first = snap.docs[0];
  return { id: first.id, ...(first.data() as Omit<Project, 'id'>) };
}

export async function getProjectCounters(): Promise<Record<string, number>> {
  if (!isFirebaseConfigured || !db) return {};
  try {
    const snap = await getDocs(collection(db, COUNTERS_COLLECTION));
    const map: Record<string, number> = {};
    snap.docs.forEach((d) => {
      const data = d.data() as Partial<ProjectCounter>;
      map[d.id] = typeof data.count === 'number' ? data.count : 0;
    });
    return map;
  } catch {
    return {};
  }
}

export async function getProjectCounter(projectId: string): Promise<number> {
  if (!isFirebaseConfigured || !db) return 0;
  try {
    const snap = await getDoc(doc(db, COUNTERS_COLLECTION, projectId));
    if (!snap.exists()) return 0;
    const data = snap.data() as Partial<ProjectCounter>;
    return typeof data.count === 'number' ? data.count : 0;
  } catch {
    return 0;
  }
}

async function ensureUniqueSlug(baseSlug: string, excludeId?: string): Promise<string> {
  const firestore = requireDb();
  const clean = slugify(baseSlug) || `project-${Date.now()}`;
  const q = query(collection(firestore, COLLECTION), where('slug', '==', clean));
  const snap = await getDocs(q);
  const conflict = snap.docs.some((d) => d.id !== excludeId);
  if (!conflict) return clean;
  return `${clean}-${Math.random().toString(36).slice(2, 6)}`;
}

export type ProjectInput = Omit<Project, 'id' | 'createdAt' | 'updatedAt'>;

export async function createProject(input: ProjectInput): Promise<string> {
  const firestore = requireDb();
  const uniqueSlug = await ensureUniqueSlug(input.slug || input.title);
  const docRef = await addDoc(collection(firestore, COLLECTION), {
    ...input,
    slug: uniqueSlug,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateProject(id: string, input: Partial<ProjectInput>): Promise<void> {
  const firestore = requireDb();
  const payload: Record<string, unknown> = {
    ...input,
    updatedAt: serverTimestamp(),
  };
  if (typeof input.slug === 'string') {
    payload.slug = await ensureUniqueSlug(input.slug, id);
  }
  await updateDoc(doc(firestore, COLLECTION, id), payload);
}

export async function duplicateProject(project: Project): Promise<string> {
  const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = project;
  return createProject({
    ...rest,
    title: `${project.title} (Copy)`,
    slug: `${project.slug}-copy`,
    status: 'draft',
  });
}

export async function deleteProject(id: string): Promise<void> {
  const firestore = requireDb();
  await deleteDoc(doc(firestore, COLLECTION, id));
}

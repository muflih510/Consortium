import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  startAfter,
  updateDoc,
  where,
  writeBatch,
  type DocumentSnapshot,
  type QueryConstraint,
} from 'firebase/firestore';
import type { Project, Registration, RegistrationStatus } from '../types';
import {
  generateRegistrationNumber,
  isBeforeStartDate,
  isDeadlinePassed,
  normalizePhone,
} from '../utils/format';
import { requireDb } from './firebase';

const COLLECTION = 'registrations';
const LOCKS_COLLECTION = 'registrationLocks';
const COUNTERS_COLLECTION = 'projectCounters';

export interface SubmitRegistrationPayload {
  project: Project;
  name: string;
  sectionOrDepartment: string;
  mobile: string;
  email: string;
  customFields: Record<string, string | number>;
}

function sanitizeLockKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9@._-]/g, '');
}

export async function submitProjectRegistration(
  payload: SubmitRegistrationPayload
): Promise<{ id: string; registrationNumber: string }> {
  const firestore = requireDb();
  const { project, name, sectionOrDepartment, mobile, email, customFields } = payload;

  if (project.status !== 'published' || !project.registrationEnabled) {
    throw new Error('Registrations are currently closed for this project.');
  }
  if (isBeforeStartDate(project.registrationStartDate)) {
    throw new Error('Registrations have not opened yet for this project.');
  }
  if (isDeadlinePassed(project.registrationDeadline)) {
    throw new Error('The registration deadline for this project has passed.');
  }

  const cleanMobile = normalizePhone(mobile);
  const cleanEmail = sanitizeLockKey(email.trim());

  const lockIds: string[] = [];
  if (cleanMobile) {
    lockIds.push(`${project.id}__m__${cleanMobile}`);
  }
  if (cleanEmail) {
    lockIds.push(`${project.id}__e__${cleanEmail}`);
  }
  if (lockIds.length === 0) {
    throw new Error('Please provide a valid mobile number or email address.');
  }

  const regDocRef = doc(collection(firestore, COLLECTION));
  const counterRef = doc(firestore, COUNTERS_COLLECTION, project.id);
  const projectRef = doc(firestore, 'projects', project.id);
  const registrationNumber = generateRegistrationNumber();

  try {
    await runTransaction(firestore, async (transaction) => {
      const [projectSnap, counterSnap] = await Promise.all([
        transaction.get(projectRef),
        transaction.get(counterRef),
      ]);

      if (!projectSnap.exists()) {
        throw new Error('This project is no longer available.');
      }
      const liveProject = projectSnap.data() as Project;
      if (liveProject.status !== 'published' || !liveProject.registrationEnabled) {
        throw new Error('Registrations are closed for this project.');
      }

      const currentCount = counterSnap.exists()
        ? Number((counterSnap.data() as { count?: number }).count || 0)
        : 0;

      if (liveProject.maxParticipants > 0 && currentCount >= liveProject.maxParticipants) {
        throw new Error('CAPACITY_REACHED');
      }

      transaction.set(regDocRef, {
        projectId: project.id,
        projectTitle: liveProject.title,
        projectSlug: liveProject.slug,
        registrationNumber,
        name: name.trim(),
        sectionOrDepartment: sectionOrDepartment.trim(),
        mobile: mobile.trim(),
        email: email.trim().toLowerCase(),
        customFields,
        lockIds,
        status: 'Pending' satisfies RegistrationStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      for (const lockId of lockIds) {
        transaction.set(doc(firestore, LOCKS_COLLECTION, lockId), {
          projectId: project.id,
          registrationId: regDocRef.id,
          createdAt: serverTimestamp(),
        });
      }

      transaction.set(counterRef, {
        projectId: project.id,
        count: currentCount + 1,
        updatedAt: serverTimestamp(),
      });
    });

    return { id: regDocRef.id, registrationNumber };
  } catch (err) {
    const error = err as { code?: string; message?: string };
    if (error.message === 'CAPACITY_REACHED') {
      throw new Error('All participant slots for this project have been filled.');
    }
    if (error.code === 'permission-denied' || error.code === 'already-exists') {
      throw new Error(
        'A registration with this mobile number or email already exists for this project, or registration rules rejected the submission.'
      );
    }
    throw err;
  }
}

export interface RegistrationQueryOptions {
  projectId?: string;
  status?: RegistrationStatus | 'ALL';
  pageSize?: number;
  cursor?: DocumentSnapshot | null;
}

export interface PaginatedRegistrations {
  items: Registration[];
  lastDoc: DocumentSnapshot | null;
  hasMore: boolean;
}

export async function getRegistrationsPage(
  options: RegistrationQueryOptions = {}
): Promise<PaginatedRegistrations> {
  const firestore = requireDb();
  const pageSize = options.pageSize ?? 25;
  const constraints: QueryConstraint[] = [];

  if (options.projectId && options.projectId !== 'ALL') {
    constraints.push(where('projectId', '==', options.projectId));
  }
  if (options.status && options.status !== 'ALL') {
    constraints.push(where('status', '==', options.status));
  }

  constraints.push(orderBy('createdAt', 'desc'));
  if (options.cursor) {
    constraints.push(startAfter(options.cursor));
  }
  constraints.push(limit(pageSize + 1));

  const q = query(collection(firestore, COLLECTION), ...constraints);
  const snap = await getDocs(q);
  const hasMore = snap.docs.length > pageSize;
  const docs = hasMore ? snap.docs.slice(0, pageSize) : snap.docs;

  return {
    items: docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Registration, 'id'>) })),
    lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
    hasMore,
  };
}

export async function searchRegistrations(searchTerm: string): Promise<Registration[]> {
  const firestore = requireDb();
  const trimmed = searchTerm.trim();
  if (!trimmed) return [];

  // Exact match by registrationNumber first, then fallback recent batch filtering
  if (
    trimmed.toUpperCase().startsWith('C30-') ||
    trimmed.toUpperCase().startsWith('M30-')
  ) {
    const q = query(
      collection(firestore, COLLECTION),
      where('registrationNumber', '==', trimmed.toUpperCase()),
      limit(10)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Registration, 'id'>) }));
    }
  }

  // Query recent 300 registrations for flexible client-side substring search on name/mobile/ID
  const q = query(collection(firestore, COLLECTION), orderBy('createdAt', 'desc'), limit(300));
  const snap = await getDocs(q);
  const lower = trimmed.toLowerCase();
  const cleanPhone = normalizePhone(trimmed);

  return snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<Registration, 'id'>) }))
    .filter((reg) => {
      const matchName = reg.name.toLowerCase().includes(lower);
      const matchId = reg.registrationNumber.toLowerCase().includes(lower);
      const matchEmail = reg.email.toLowerCase().includes(lower);
      const matchMobile =
        reg.mobile.toLowerCase().includes(lower) ||
        (cleanPhone.length >= 4 && normalizePhone(reg.mobile).includes(cleanPhone));
      return matchName || matchId || matchEmail || matchMobile;
    });
}

export async function getAllRegistrationsForExport(
  projectId?: string,
  status?: RegistrationStatus | 'ALL'
): Promise<Registration[]> {
  const firestore = requireDb();
  const constraints: QueryConstraint[] = [];
  if (projectId && projectId !== 'ALL') {
    constraints.push(where('projectId', '==', projectId));
  }
  if (status && status !== 'ALL') {
    constraints.push(where('status', '==', status));
  }
  constraints.push(orderBy('createdAt', 'desc'));
  const snap = await getDocs(query(collection(firestore, COLLECTION), ...constraints));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Registration, 'id'>) }));
}

export async function updateRegistrationStatus(
  registration: Registration,
  newStatus: RegistrationStatus
): Promise<void> {
  const firestore = requireDb();
  const wasActive = registration.status === 'Pending' || registration.status === 'Approved';
  const willBeActive = newStatus === 'Pending' || newStatus === 'Approved';

  await updateDoc(doc(firestore, COLLECTION, registration.id), {
    status: newStatus,
    updatedAt: serverTimestamp(),
  });

  if (wasActive !== willBeActive) {
    const counterRef = doc(firestore, COUNTERS_COLLECTION, registration.projectId);
    const counterSnap = await getDoc(counterRef);
    const currentCount = counterSnap.exists()
      ? Number((counterSnap.data() as { count?: number }).count || 0)
      : 0;
    const nextCount = willBeActive ? currentCount + 1 : Math.max(0, currentCount - 1);
    await updateDoc(counterRef, {
      count: nextCount,
      updatedAt: serverTimestamp(),
    }).catch(() => {});
  }
}

export async function deleteRegistration(registration: Registration & { lockIds?: string[] }): Promise<void> {
  const firestore = requireDb();
  const batch = writeBatch(firestore);
  batch.delete(doc(firestore, COLLECTION, registration.id));

  if (Array.isArray(registration.lockIds)) {
    registration.lockIds.forEach((lockId) => {
      batch.delete(doc(firestore, LOCKS_COLLECTION, lockId));
    });
  }
  await batch.commit();

  if (registration.status === 'Pending' || registration.status === 'Approved') {
    const counterRef = doc(firestore, COUNTERS_COLLECTION, registration.projectId);
    const counterSnap = await getDoc(counterRef);
    if (counterSnap.exists()) {
      const current = Number((counterSnap.data() as { count?: number }).count || 0);
      await updateDoc(counterRef, {
        count: Math.max(0, current - 1),
        updatedAt: serverTimestamp(),
      });
    }
  }
}

export async function getTotalRegistrationsCount(): Promise<number> {
  const firestore = requireDb();
  const snap = await getCountFromServer(collection(firestore, COLLECTION));
  return snap.data().count;
}

export async function getTodayRegistrationsCount(): Promise<number> {
  const firestore = requireDb();
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const q = query(collection(firestore, COLLECTION), where('createdAt', '>=', startOfDay));
  const snap = await getCountFromServer(q);
  return snap.data().count;
}

export async function getRecentRegistrations(count = 6): Promise<Registration[]> {
  const firestore = requireDb();
  const q = query(collection(firestore, COLLECTION), orderBy('createdAt', 'desc'), limit(count));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Registration, 'id'>) }));
}

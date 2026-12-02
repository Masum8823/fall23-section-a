import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType, PRIMARY_CR_EMAIL } from '../firebase';
import { MAX_LENGTHS, PortalData } from '../types';

export type CollectionName = keyof PortalData | 'routineSheets';

function clampString(val: unknown, max: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, max);
}

export async function checkIsAdminUser(uid: string, email?: string | null, emailVerified?: boolean): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email === PRIMARY_CR_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export function subscribeCollection<T>(
  collectionName: string,
  orderField: string,
  orderDir: 'asc' | 'desc',
  onData: (items: T[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const ref = collection(db, collectionName);
  return onSnapshot(
    ref,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<T, 'id'>),
      })) as T[];
      items.sort((a: any, b: any) => {
        const av = a[orderField];
        const bv = b[orderField];
        const aVal = av && typeof av.toMillis === 'function' ? av.toMillis() : String(av ?? '');
        const bVal = bv && typeof bv.toMillis === 'function' ? bv.toMillis() : String(bv ?? '');
        if (aVal < bVal) return orderDir === 'asc' ? -1 : 1;
        if (aVal > bVal) return orderDir === 'asc' ? 1 : -1;
        return 0;
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, collectionName);
      } catch (err) {
        if (onError && err instanceof Error) {
          onError(err);
        }
      }
    }
  );
}

function sanitizePayload(collectionName: string, raw: Record<string, unknown>): Record<string, unknown> {
  switch (collectionName) {
    case 'notices':
      return {
        title: clampString(raw.title, MAX_LENGTHS.title),
        content: clampString(raw.content, MAX_LENGTHS.content),
        category: raw.category,
        pinned: Boolean(raw.pinned),
        attachmentUrl: clampString(raw.attachmentUrl, MAX_LENGTHS.dataUrl),
        attachmentName: clampString(raw.attachmentName, MAX_LENGTHS.fileName),
        authorName: clampString(raw.authorName || auth.currentUser?.displayName || 'Section CR', 100),
      };
    case 'routines':
      return {
        day: raw.day,
        startTime: clampString(raw.startTime, 20),
        endTime: clampString(raw.endTime, 20),
        courseCode: clampString(raw.courseCode, MAX_LENGTHS.courseCode),
        courseTitle: clampString(raw.courseTitle, MAX_LENGTHS.shortTitle),
        room: clampString(raw.room, MAX_LENGTHS.room),
        instructor: clampString(raw.instructor, 100),
        classType: raw.classType,
      };
    case 'routineSheets':
      return {
        title: clampString(raw.title, MAX_LENGTHS.title),
        semester: clampString(raw.semester, 80),
        fileUrl: clampString(raw.fileUrl, 800000),
        fileName: clampString(raw.fileName, MAX_LENGTHS.fileName),
        fileType: raw.fileType,
      };
    case 'classUpdates':
      return {
        courseCode: clampString(raw.courseCode, MAX_LENGTHS.courseCode),
        courseTitle: clampString(raw.courseTitle, MAX_LENGTHS.shortTitle),
        updateType: raw.updateType,
        date: clampString(raw.date, 30),
        originalInfo: clampString(raw.originalInfo, 150),
        newInfo: clampString(raw.newInfo, 200),
        note: clampString(raw.note, MAX_LENGTHS.note),
      };
    case 'exams':
      return {
        courseCode: clampString(raw.courseCode, MAX_LENGTHS.courseCode),
        courseTitle: clampString(raw.courseTitle, MAX_LENGTHS.shortTitle),
        examType: raw.examType,
        examDate: clampString(raw.examDate, 40),
        examTime: clampString(raw.examTime, 40),
        room: clampString(raw.room, 60),
        syllabus: clampString(raw.syllabus, MAX_LENGTHS.syllabus),
        resultFileUrl: clampString(raw.resultFileUrl, 800000),
        resultFileName: clampString(raw.resultFileName, MAX_LENGTHS.fileName),
        resultFileType: raw.resultFileType || 'none',
      };
    case 'assignments':
      return {
        courseCode: clampString(raw.courseCode, MAX_LENGTHS.courseCode),
        title: clampString(raw.title, MAX_LENGTHS.title),
        description: clampString(raw.description, MAX_LENGTHS.description),
        deadline: clampString(raw.deadline, 40),
        submissionLink: clampString(raw.submissionLink, MAX_LENGTHS.url),
        attachmentUrl: clampString(raw.attachmentUrl, 800000),
        attachmentName: clampString(raw.attachmentName, MAX_LENGTHS.fileName),
        status: raw.status,
      };
    case 'materials':
      return {
        courseCode: clampString(raw.courseCode, MAX_LENGTHS.courseCode),
        title: clampString(raw.title, MAX_LENGTHS.title),
        materialType: raw.materialType,
        description: clampString(raw.description, MAX_LENGTHS.note),
        fileUrl: clampString(raw.fileUrl, 800000),
        fileName: clampString(raw.fileName, MAX_LENGTHS.fileName),
        fileFormat: raw.fileFormat,
      };
    case 'courses':
      return {
        courseCode: clampString(raw.courseCode, MAX_LENGTHS.courseCode),
        courseTitle: clampString(raw.courseTitle, MAX_LENGTHS.shortTitle),
        credits: Math.min(10, Math.max(0.5, Number(raw.credits) || 3)),
        teacherName: clampString(raw.teacherName, MAX_LENGTHS.name),
        teacherDesignation: clampString(raw.teacherDesignation, 100),
        officeRoom: clampString(raw.officeRoom, 80),
        syllabusSummary: clampString(raw.syllabusSummary, MAX_LENGTHS.syllabus),
      };
    case 'events':
      return {
        title: clampString(raw.title, MAX_LENGTHS.title),
        eventType: raw.eventType,
        eventDate: clampString(raw.eventDate, 30),
        eventTime: clampString(raw.eventTime, 40),
        venue: clampString(raw.venue, 120),
        description: clampString(raw.description, MAX_LENGTHS.syllabus),
      };
    case 'links':
      return {
        title: clampString(raw.title, MAX_LENGTHS.shortTitle),
        category: raw.category,
        url: clampString(raw.url, MAX_LENGTHS.url),
        courseCode: clampString(raw.courseCode, MAX_LENGTHS.courseCode),
        description: clampString(raw.description, 500),
      };
    case 'students':
      return {
        studentId: clampString(raw.studentId, MAX_LENGTHS.studentId),
        name: clampString(raw.name, MAX_LENGTHS.name),
        role: raw.role,
        batch: clampString(raw.batch || 'Fall-2023 (Section A)', 40),
        note: clampString(raw.note, MAX_LENGTHS.shortNote),
      };
    case 'gallery':
      return {
        title: clampString(raw.title, MAX_LENGTHS.shortTitle),
        eventLabel: clampString(raw.eventLabel, 100),
        date: clampString(raw.date, 30),
        imageUrl: clampString(raw.imageUrl, 800000),
        caption: clampString(raw.caption, 500),
      };
    default:
      return raw;
  }
}

export async function createItem(collectionName: string, data: Record<string, unknown>): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in is required to perform this action.');

  const sanitized = sanitizePayload(collectionName, data);
  const payload = {
    ...sanitized,
    authorId: user.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = await addDoc(collection(db, collectionName), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, collectionName);
  }
}

export async function updateItem(
  collectionName: string,
  id: string,
  data: Record<string, unknown>
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in is required to perform this action.');

  const sanitized = sanitizePayload(collectionName, data);
  // Remove authorName on notice update since firestore.rules allows updating content fields only
  if (collectionName === 'notices') {
    delete sanitized.authorName;
  }

  const payload = {
    ...sanitized,
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(doc(db, collectionName, id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${collectionName}/${id}`);
  }
}

export async function deleteItem(collectionName: string, id: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in is required to perform this action.');
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${id}`);
  }
}

export async function addCoAdmin(uid: string, email: string, name: string, role: 'CR' | 'Admin'): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in is required.');
  try {
    await setDoc(doc(db, 'admins', uid.trim()), {
      email: clampString(email, 150),
      name: clampString(name, 120),
      role,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admins/${uid}`);
  }
}

export async function batchSeedCollection(
  items: { collectionName: string; data: Record<string, unknown> }[]
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in is required.');

  const batch = writeBatch(db);
  for (const item of items) {
    const ref = doc(collection(db, item.collectionName));
    const sanitized = sanitizePayload(item.collectionName, item.data);
    batch.set(ref, {
      ...sanitized,
      authorId: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}

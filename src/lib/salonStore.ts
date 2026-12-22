import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import type { ConfessionCategory, ConfessionLetter } from '../data/salonData';
import { db, handleFirestoreError, OperationType } from './firebase';

const VALID_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
const VALID_CATEGORIES: ConfessionCategory[] = ['Tâm Sự', 'Feedback', 'Idea'];
const SESSION_VISIT_KEY = 'reve_interdit_visit_counted_v1';

export const LETTER_CONSTRAINTS = {
  numberMax: 32,
  titleMax: 160,
  dateMax: 48,
  authorMax: 64,
  monogramMax: 4,
  previewMax: 200,
  contentMaxItems: 40,
  contentItemMax: 3000,
  postscriptMax: 300,
} as const;

function sanitizeText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function isValidDocId(id: string): boolean {
  return id.length >= 1 && id.length <= 128 && VALID_ID_REGEX.test(id);
}

export async function recordSiteVisitOncePerSession(): Promise<void> {
  try {
    if (sessionStorage.getItem(SESSION_VISIT_KEY) === '1') {
      return;
    }
  } catch {
    // Proceed even if sessionStorage is restricted
  }

  const statRef = doc(db, 'siteStats', 'global');
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(statRef);
      if (!snap.exists()) {
        tx.set(statRef, {
          visits: 1,
          updatedAt: serverTimestamp(),
        });
      } else {
        const current = snap.data().visits;
        const nextVisits = typeof current === 'number' && Number.isInteger(current) && current >= 1 ? current + 1 : 1;
        tx.update(statRef, {
          visits: nextVisits,
          updatedAt: serverTimestamp(),
        });
      }
    });
    try {
      sessionStorage.setItem(SESSION_VISIT_KEY, '1');
    } catch {
      // Ignore storage write errors
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteStats/global');
  }
}

export function subscribeSiteVisits(onValue: (visits: number) => void): () => void {
  const statRef = doc(db, 'siteStats', 'global');
  return onSnapshot(
    statRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onValue(0);
        return;
      }
      const data = snapshot.data();
      if (typeof data.visits === 'number' && Number.isFinite(data.visits)) {
        onValue(data.visits);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, 'siteStats/global');
    }
  );
}

export function subscribeMuseViews(onChange: (counts: Record<string, number>) => void): () => void {
  const path = 'museViews';
  const q = query(collection(db, path), where('count', '>=', 1), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const next: Record<string, number> = {};
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (typeof data.count === 'number' && Number.isFinite(data.count)) {
          next[docSnap.id] = data.count;
        }
      });
      onChange(next);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function incrementMuseView(museId: string): Promise<void> {
  if (!isValidDocId(museId)) return;
  const viewRef = doc(db, 'museViews', museId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(viewRef);
      if (!snap.exists()) {
        tx.set(viewRef, {
          museId,
          count: 1,
          updatedAt: serverTimestamp(),
        });
      } else {
        const current = snap.data().count;
        const nextCount = typeof current === 'number' && Number.isInteger(current) && current >= 1 ? current + 1 : 1;
        tx.update(viewRef, {
          count: nextCount,
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `museViews/${museId}`);
  }
}

export function subscribeLetters(
  onChange: (letters: ConfessionLetter[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'letters';
  const q = query(
    collection(db, path),
    where('category', 'in', VALID_CATEGORIES),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: { letter: ConfessionLetter; createdMs: number }[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const cat = VALID_CATEGORIES.includes(data.category) ? (data.category as ConfessionCategory) : 'Tâm Sự';
        const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : 0;
        const rawContent = Array.isArray(data.content)
          ? data.content.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          : [];

        list.push({
          createdMs: createdAt,
          letter: {
            id: docSnap.id,
            number: typeof data.number === 'string' ? data.number : 'Thư',
            title: typeof data.title === 'string' ? data.title : '',
            category: cat,
            date: typeof data.date === 'string' ? data.date : '',
            author: typeof data.author === 'string' ? data.author : 'Ẩn danh',
            isAnonymous: Boolean(data.isAnonymous),
            monogram: typeof data.monogram === 'string' ? data.monogram : 'R',
            preview: typeof data.preview === 'string' ? data.preview : '',
            content: rawContent.length > 0 ? rawContent : [''],
            postscript: typeof data.postscript === 'string' ? data.postscript : undefined,
          },
        });
      });

      list.sort((a, b) => b.createdMs - a.createdMs);
      onChange(list.map((entry) => entry.letter));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function createLetterInFirestore(
  letter: Omit<ConfessionLetter, 'id'>
): Promise<ConfessionLetter> {
  const id = `conf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const sanitizedContent = letter.content
    .map((p) => sanitizeText(p, LETTER_CONSTRAINTS.contentItemMax))
    .filter(Boolean)
    .slice(0, LETTER_CONSTRAINTS.contentMaxItems);

  if (sanitizedContent.length === 0) {
    throw new Error('Nội dung thư không được để trống.');
  }

  const sanitizedPostscript = letter.postscript
    ? sanitizeText(letter.postscript, LETTER_CONSTRAINTS.postscriptMax)
    : '';

  const payload: {
    number: string;
    title: string;
    category: ConfessionCategory;
    date: string;
    author: string;
    isAnonymous: boolean;
    monogram: string;
    preview: string;
    content: string[];
    postscript?: string;
    createdAt: ReturnType<typeof serverTimestamp>;
  } = {
    number: sanitizeText(letter.number, LETTER_CONSTRAINTS.numberMax) || 'Thư số I',
    title: sanitizeText(letter.title, LETTER_CONSTRAINTS.titleMax),
    category: VALID_CATEGORIES.includes(letter.category) ? letter.category : 'Tâm Sự',
    date: sanitizeText(letter.date, LETTER_CONSTRAINTS.dateMax),
    author: sanitizeText(letter.author, LETTER_CONSTRAINTS.authorMax) || 'Ẩn danh',
    isAnonymous: Boolean(letter.isAnonymous),
    monogram: sanitizeText(letter.monogram, LETTER_CONSTRAINTS.monogramMax) || 'R',
    preview: sanitizeText(letter.preview, LETTER_CONSTRAINTS.previewMax),
    content: sanitizedContent,
    createdAt: serverTimestamp(),
  };

  if (sanitizedPostscript) {
    payload.postscript = sanitizedPostscript;
  }

  try {
    await setDoc(doc(db, 'letters', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `letters/${id}`);
  }

  return {
    id,
    number: payload.number,
    title: payload.title,
    category: payload.category,
    date: payload.date,
    author: payload.author,
    isAnonymous: payload.isAnonymous,
    monogram: payload.monogram,
    preview: payload.preview,
    content: payload.content,
    postscript: payload.postscript,
  };
}

export async function deleteLetterInFirestore(letterId: string): Promise<void> {
  if (!isValidDocId(letterId)) {
    throw new Error('Mã bức thư không hợp lệ.');
  }
  try {
    await deleteDoc(doc(db, 'letters', letterId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `letters/${letterId}`);
  }
}

import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ADMIN_BOOTSTRAP_EMAIL, OperationType, db, handleFirestoreError } from './firebase';
import {
  ContactMessage,
  ContactStatus,
  MenuItem,
  Reservation,
  ReservationStatus,
  UserProfile,
} from '../types';
import { createSafeDocId, generateReservationCode, hashEmailForId } from '../utils/validation';
import { INITIAL_MENU_ITEMS } from '../data/restaurant';

export async function ensureUserProfile(user: User, fallbackName: string): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: String(data.uid),
        fullName: String(data.fullName || fallbackName),
        email: String(data.email || user.email || ''),
        phone: String(data.phone || ''),
        role: 'customer',
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
    }

    const safeName = (fallbackName || user.displayName || 'Guest').trim().slice(0, 100);
    const payload = {
      uid: user.uid,
      fullName: safeName.length >= 2 ? safeName : 'Guest',
      email: (user.email || '').trim().slice(0, 160),
      phone: '',
      role: 'customer' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    return {
      uid: user.uid,
      fullName: payload.fullName,
      email: payload.email,
      phone: '',
      role: 'customer',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: String(data.uid),
      fullName: String(data.fullName || ''),
      email: String(data.email || ''),
      phone: String(data.phone || ''),
      role: 'customer',
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateUserProfile(
  uid: string,
  fullName: string,
  phone: string
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      fullName: fullName.trim().slice(0, 100),
      phone: phone.trim().slice(0, 24),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user) return false;
  if (user.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL && user.emailVerified) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchMenuItems(): Promise<MenuItem[]> {
  const path = 'menu_items';
  try {
    const q = query(collection(db, path), orderBy('sortOrder', 'asc'), limit(100));
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_MENU_ITEMS;
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        description: String(data.description || ''),
        priceInr: Number(data.priceInr || 0),
        category: data.category,
        isVegetarian: Boolean(data.isVegetarian),
        isSignature: Boolean(data.isSignature),
        available: Boolean(data.available),
        imageKey: String(data.imageKey || 'hero'),
        dietaryNote: data.dietaryNote ? String(data.dietaryNote) : undefined,
        sortOrder: Number(data.sortOrder || 0),
      } as MenuItem;
    });
  } catch (error) {
    console.warn('Falling back to bundled menu catalog:', error);
    return INITIAL_MENU_ITEMS;
  }
}

// Explicit admin-triggered menu seed so Firestore can manage live menu items
export async function seedMenuItemsIfAdmin(): Promise<number> {
  const path = 'menu_items';
  try {
    const batch = writeBatch(db);
    INITIAL_MENU_ITEMS.slice(0, 10).forEach((item) => {
      const ref = doc(db, path, item.id);
      batch.set(ref, {
        name: item.name,
        description: item.description,
        priceInr: item.priceInr,
        category: item.category,
        isVegetarian: item.isVegetarian,
        isSignature: item.isSignature,
        available: item.available,
        imageKey: item.imageKey,
        dietaryNote: item.dietaryNote || '',
        sortOrder: item.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
    return 10;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface CreateReservationInput {
  customerName: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  specialRequests: string;
}

export async function createReservation(
  input: CreateReservationInput,
  currentUser: User | null
): Promise<{ id: string; reservationCode: string }> {
  const id = createSafeDocId('res');
  const reservationCode = generateReservationCode();
  const path = `reservations/${id}`;
  try {
    await setDoc(doc(db, 'reservations', id), {
      reservationCode,
      userId: currentUser ? currentUser.uid : 'guest',
      customerName: input.customerName.trim().slice(0, 100),
      email: input.email.trim().toLowerCase().slice(0, 160),
      phone: input.phone.trim().slice(0, 24),
      date: input.date,
      time: input.time,
      guests: Math.round(input.guests),
      specialRequests: input.specialRequests.trim().slice(0, 500),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, reservationCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserReservations(uid: string): Promise<Reservation[]> {
  const path = 'reservations';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map(mapReservationDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelOwnReservation(reservationId: string): Promise<void> {
  const path = `reservations/${reservationId}`;
  try {
    await updateDoc(doc(db, 'reservations', reservationId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitContactMessage(
  input: {
    fullName: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  },
  currentUser: User | null
): Promise<string> {
  const id = createSafeDocId('msg');
  const path = `contact_messages/${id}`;
  try {
    await setDoc(doc(db, 'contact_messages', id), {
      userId: currentUser ? currentUser.uid : 'guest',
      fullName: input.fullName.trim().slice(0, 100),
      email: input.email.trim().toLowerCase().slice(0, 160),
      phone: input.phone.trim().slice(0, 24),
      subject: input.subject.trim().slice(0, 120),
      message: input.message.trim().slice(0, 2000),
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function subscribeNewsletter(
  email: string,
  source: 'home_newsletter' | 'footer'
): Promise<void> {
  const id = await hashEmailForId(email);
  const path = `newsletter_subscribers/${id}`;
  try {
    await setDoc(doc(db, 'newsletter_subscribers', id), {
      email: email.trim().toLowerCase().slice(0, 160),
      source,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    // Graceful duplicate handling: write-only rules reject overwriting an existing subscriber doc
    const msg = error instanceof Error ? error.message.toLowerCase() : '';
    if (msg.includes('permission') || msg.includes('already exists')) {
      return;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---------- Admin Operations ----------
export async function fetchAdminOverview(): Promise<{
  reservations: Reservation[];
  messages: ContactMessage[];
  customerCount: number;
}> {
  try {
    const [resSnap, msgSnap, usersCount] = await Promise.all([
      getDocs(query(collection(db, 'reservations'), orderBy('createdAt', 'desc'), limit(50))),
      getDocs(query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc'), limit(50))),
      getCountFromServer(collection(db, 'users')),
    ]);
    return {
      reservations: resSnap.docs.map(mapReservationDoc),
      messages: msgSnap.docs.map(mapContactDoc),
      customerCount: usersCount.data().count,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_overview');
  }
}

export async function updateReservationStatus(
  reservationId: string,
  status: ReservationStatus
): Promise<void> {
  const path = `reservations/${reservationId}`;
  try {
    await updateDoc(doc(db, 'reservations', reservationId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateContactStatus(
  messageId: string,
  status: ContactStatus
): Promise<void> {
  const path = `contact_messages/${messageId}`;
  try {
    await updateDoc(doc(db, 'contact_messages', messageId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

function mapReservationDoc(d: { id: string; data: () => Record<string, unknown> }): Reservation {
  const data = d.data();
  return {
    id: d.id,
    reservationCode: String(data.reservationCode || d.id),
    userId: String(data.userId || 'guest'),
    customerName: String(data.customerName || ''),
    email: String(data.email || ''),
    phone: String(data.phone || ''),
    date: String(data.date || ''),
    time: String(data.time || ''),
    guests: Number(data.guests || 1),
    specialRequests: String(data.specialRequests || ''),
    status: (data.status as ReservationStatus) || 'pending',
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

function mapContactDoc(d: { id: string; data: () => Record<string, unknown> }): ContactMessage {
  const data = d.data();
  return {
    id: d.id,
    userId: String(data.userId || 'guest'),
    fullName: String(data.fullName || ''),
    email: String(data.email || ''),
    phone: String(data.phone || ''),
    subject: String(data.subject || ''),
    message: String(data.message || ''),
    status: (data.status as ContactStatus) || 'new',
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

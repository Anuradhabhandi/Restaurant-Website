import { z } from 'zod';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^[+0-9()\-\s]{7,24}$/;
export const DATE_REGEX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
export const TIME_REGEX = /^[0-9]{2}:[0-9]{2}$/;

export const reservationSchema = z.object({
  customerName: z.string().trim().min(2, 'Please enter your full name.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone number.')
    .max(24)
    .regex(PHONE_REGEX, 'Use digits, spaces, +, -, or parentheses.'),
  date: z
    .string()
    .regex(DATE_REGEX, 'Please choose a valid date.')
    .refine((value) => {
      const today = getTodayIsoDate();
      return value >= today;
    }, 'Reservations cannot be made for past dates.'),
  time: z.string().regex(TIME_REGEX, 'Please select a preferred dining time.'),
  guests: z.coerce.number().int().min(1, 'Minimum 1 guest.').max(16, 'For parties above 16, please contact us directly.'),
  specialRequests: z.string().trim().max(500, 'Please keep special requests under 500 characters.').default(''),
});

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  phone: z
    .string()
    .trim()
    .max(24)
    .refine((val) => val.length === 0 || PHONE_REGEX.test(val), 'Please enter a valid phone number.'),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters.').max(120),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(2000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').max(160),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Please enter your full name.').max(100),
    email: z.string().trim().email('Please enter a valid email address.').max(160),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .regex(/[A-Z]/, 'Include at least one uppercase letter.')
      .regex(/[0-9]/, 'Include at least one number.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  password: z.string().min(6, 'Please enter your password.'),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(100),
  phone: z
    .string()
    .trim()
    .max(24)
    .refine((val) => val.length === 0 || PHONE_REGEX.test(val), 'Please enter a valid phone number.'),
});

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateReservationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (let i = 0; i < bytes.length; i += 1) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `LUM-${suffix}`;
}

export function createSafeDocId(prefix: string): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}-${Date.now()}-${hex}`;
}

export async function hashEmailForId(email: string): Promise<string> {
  const normalized = email.trim().toLowerCase();
  const encoded = new TextEncoder().encode(normalized);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  return `sub-${hex.slice(0, 24)}`;
}

// Client-side burst throttle to complement server-side rules and Cloud Functions validation.
export function checkClientCooldown(key: string, cooldownMs: number): { allowed: boolean; waitSeconds: number } {
  try {
    const raw = sessionStorage.getItem(`lumiere_cd_${key}`);
    const lastTs = raw ? Number(raw) : 0;
    const elapsed = Date.now() - lastTs;
    if (lastTs && elapsed < cooldownMs) {
      return { allowed: false, waitSeconds: Math.ceil((cooldownMs - elapsed) / 1000) };
    }
    return { allowed: true, waitSeconds: 0 };
  } catch {
    return { allowed: true, waitSeconds: 0 };
  }
}

export function recordClientCooldown(key: string): void {
  try {
    sessionStorage.setItem(`lumiere_cd_${key}`, String(Date.now()));
  } catch {
    // Ignore storage unavailability
  }
}

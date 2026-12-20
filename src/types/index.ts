export type MenuCategory =
  | 'Starters'
  | 'Main Course'
  | 'Pasta'
  | 'Pizza'
  | 'Desserts'
  | 'Beverages';

export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'seated'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export type ContactStatus = 'new' | 'in_review' | 'resolved';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'customer';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  priceInr: number;
  category: MenuCategory;
  isVegetarian: boolean;
  isSignature: boolean;
  available: boolean;
  imageKey: string;
  dietaryNote?: string;
  sortOrder: number;
}

export interface Reservation {
  id: string;
  reservationCode: string;
  userId: string;
  customerName: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  specialRequests: string;
  status: ReservationStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: ContactStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Interior' | 'Cuisine' | 'Kitchen' | 'Dining Experience' | 'Occasions';
  caption: string;
  imageSrc: string;
  aspect: 'wide' | 'tall' | 'standard';
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  detail: string;
}

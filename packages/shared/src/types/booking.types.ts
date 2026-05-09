import { ServiceCategory } from './vendor.types';

export enum BookingStatus {
  DRAFT = 'DRAFT',
  PENDING_CONFIRMATION = 'PENDING_CONFIRMATION',
  PARTIALLY_CONFIRMED = 'PARTIALLY_CONFIRMED',
  FULLY_CONFIRMED = 'FULLY_CONFIRMED',
  PAYMENT_PENDING = 'PAYMENT_PENDING',
  PAID = 'PAID',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  DISPUTED = 'DISPUTED',
}

export enum ConfirmationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  DECLINED = 'DECLINED',
  TIMEOUT = 'TIMEOUT',
  REPLACED = 'REPLACED',
}

export enum EventType {
  GENDER_REVEAL = 'GENDER_REVEAL',
  WEDDING = 'WEDDING',
  BIRTHDAY = 'BIRTHDAY',
  CORPORATE = 'CORPORATE',
  GRADUATION = 'GRADUATION',
  ENGAGEMENT = 'ENGAGEMENT',
  BABY_SHOWER = 'BABY_SHOWER',
  OTHER = 'OTHER',
}

export interface BookingItem {
  id: string;
  bookingId: string;
  vendorId: string;
  category: ServiceCategory;
  agreedPrice: number;
  confirmationStatus: ConfirmationStatus;
  confirmationDeadline?: Date;
  respondedAt?: Date;
  declineReason?: string;
}

export interface Booking {
  id: string;
  customerId: string;
  eventDate: string;
  eventType: EventType;
  guestCount?: number;
  notes?: string;
  notesAr?: string;
  status: BookingStatus;
  totalAmount: number;
  items: BookingItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ConfirmationUpdate {
  bookingId: string;
  bookingItemId: string;
  vendorId: string;
  category: ServiceCategory;
  status: ConfirmationStatus;
  vendorName: string;
  timeRemaining?: number;
}

export interface ReplacementSuggestion {
  bookingItemId: string;
  category: ServiceCategory;
  suggestedVendor: {
    id: string;
    businessName: string;
    businessNameAr: string;
    overallRating: number;
    basePrice: number;
  };
  reasoning: string;
}

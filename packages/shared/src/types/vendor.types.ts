export enum ServiceCategory {
  DECORATION = 'DECORATION',
  CATERING = 'CATERING',
  CAKE = 'CAKE',
  DJ_ENTERTAINMENT = 'DJ_ENTERTAINMENT',
  VENUE = 'VENUE',
  PHOTOGRAPHY = 'PHOTOGRAPHY',
  VIDEOGRAPHY = 'VIDEOGRAPHY',
  FLOWERS = 'FLOWERS',
  INVITATIONS = 'INVITATIONS',
  KIDS_ENTERTAINMENT = 'KIDS_ENTERTAINMENT',
}

export enum VendorStatus {
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  SUSPENDED = 'SUSPENDED',
}

export interface VendorProfile {
  id: string;
  userId: string;
  businessName: string;
  businessNameAr: string;
  category: ServiceCategory;
  description: string;
  descriptionAr: string;
  commercialRegistration: string;
  basePrice: number;
  currency: 'SAR';
  serviceArea: string;
  status: VendorStatus;
  overallRating: number;
  totalReviews: number;
  strikeCount: number;
  photos: VendorPhoto[];
  createdAt: Date;
  updatedAt: Date;
}

export interface VendorPhoto {
  id: string;
  vendorId: string;
  url: string;
  isPrimary: boolean;
  order: number;
}

export interface AvailabilityBlock {
  id: string;
  vendorId: string;
  date: string;
  reason?: string;
  createdAt: Date;
}

export interface VendorListItem {
  id: string;
  businessName: string;
  businessNameAr: string;
  category: ServiceCategory;
  basePrice: number;
  overallRating: number;
  totalReviews: number;
  primaryPhoto?: string;
  isAvailable: boolean;
}

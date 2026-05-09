export interface ReviewDimensions {
  overall: number;
  punctuality: number;
  quality: number;
  valueForMoney: number;
}

export interface Review {
  id: string;
  bookingId: string;
  bookingItemId: string;
  customerId: string;
  vendorId: string;
  ratings: ReviewDimensions;
  comment?: string;
  commentAr?: string;
  isVerified: boolean;
  isFlagged: boolean;
  vendorResponse?: string;
  vendorResponseAr?: string;
  vendorRespondedAt?: Date;
  createdAt: Date;
}

export interface VendorRatingSummary {
  vendorId: string;
  overallRating: number;
  totalReviews: number;
  dimensions: ReviewDimensions;
  ratingDistribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

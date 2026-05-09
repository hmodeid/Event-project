export enum PaymentStatus {
  INITIATED = 'INITIATED',
  PENDING = 'PENDING',
  CAPTURED = 'CAPTURED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
  PARTIALLY_REFUNDED = 'PARTIALLY_REFUNDED',
}

export enum PaymentMethod {
  CREDIT_CARD = 'creditcard',
  MADA = 'mada',
  APPLE_PAY = 'applepay',
  STC_PAY = 'stcpay',
}

export enum RefundTier {
  FULL = 'FULL',
  HALF = 'HALF',
  NONE = 'NONE',
}

export interface Payment {
  id: string;
  bookingId: string;
  moyasarId: string;
  amount: number;
  currency: 'SAR';
  status: PaymentStatus;
  method?: PaymentMethod;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentSplit {
  id: string;
  paymentId: string;
  vendorId: string;
  grossAmount: number;
  commissionRate: number;
  commissionAmount: number;
  netAmount: number;
  isPaidOut: boolean;
  paidOutAt?: Date;
}

export interface RefundCalculation {
  tier: RefundTier;
  customerRefundAmount: number;
  vendorRetentionAmount: number;
  hoursBeforeEvent: number;
}

export interface PaymentInitiateResult {
  paymentId: string;
  checkoutUrl: string;
  amount: number;
  currency: 'SAR';
}

export * from './categories';

export const VENDOR_RESPONSE_TIMEOUT_MINUTES = 120;
export const VENDOR_WARNING_MINUTES = 30;
export const OTP_TTL_SECONDS = 300;
export const OTP_LENGTH = 6;

export const CANCELLATION_FULL_REFUND_HOURS = 72;
export const CANCELLATION_HALF_REFUND_HOURS = 24;

export const MAX_STRIKES_BEFORE_SUSPENSION = 3;

export const SAUDI_PHONE_REGEX = /^(\+966|966|0)?5\d{8}$/;
export const CR_NUMBER_REGEX = /^\d{10}$/;

export const SUPPORTED_LANGUAGES = ['ar', 'en'] as const;
export const DEFAULT_LANGUAGE = 'ar';

export const SAR_CURRENCY = 'SAR';
export const COUNTRY_CODE = 'SA';
export const COUNTRY_PHONE_PREFIX = '+966';

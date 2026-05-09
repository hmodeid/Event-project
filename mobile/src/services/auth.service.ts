import { api } from './api';

export const authService = {
  requestOtp: (phone: string, role: 'CUSTOMER' | 'VENDOR') =>
    api.post('/auth/request-otp', { phone, role }),

  verifyOtp: (phone: string, code: string) =>
    api.post('/auth/verify-otp', { phone, code }),

  updateFcmToken: (fcmToken: string) =>
    api.patch('/auth/fcm-token', { fcmToken }),

  getProfile: () => api.get('/users/me'),

  updateLanguage: (language: 'ar' | 'en') =>
    api.patch('/users/language', { language }),
};

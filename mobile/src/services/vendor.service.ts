import { api } from './api';

export const vendorService = {
  listAvailable: (date: string, category?: string) =>
    api.get('/vendors', { params: { date, category } }),

  getVendor: (id: string) => api.get(`/vendors/${id}`),

  register: (data: object) => api.post('/vendors/register', data),

  getMyProfile: () => api.get('/vendors/me/profile'),

  updateProfile: (data: object) => api.put('/vendors/me/profile', data),

  blockDates: (dates: string[], reason?: string) =>
    api.post('/vendors/me/availability/block', { dates, reason }),

  unblockDates: (dates: string[]) =>
    api.delete('/vendors/me/availability/unblock', { data: { dates } }),

  getBlockedDates: () => api.get('/vendors/me/availability'),
};

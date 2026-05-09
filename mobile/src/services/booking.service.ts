import { api } from './api';

export const bookingService = {
  createBooking: (data: {
    eventDate: string;
    eventType: string;
    guestCount?: number;
    notes?: string;
    items: Array<{ vendorId: string; category: string; agreedPrice: number }>;
  }) => api.post('/bookings', data),

  getBooking: (bookingId: string) => api.get(`/bookings/${bookingId}`),

  getMyBookings: () => api.get('/bookings/my'),

  respondToRequest: (itemId: string, response: 'CONFIRMED' | 'DECLINED', declineReason?: string) =>
    api.patch(`/bookings/items/${itemId}/respond`, { response, declineReason }),

  cancelBooking: (bookingId: string) => api.delete(`/bookings/${bookingId}`),
};

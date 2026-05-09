import { io, Socket } from 'socket.io-client';
import Constants from 'expo-constants';
import { store } from '../store';
import { updateConfirmationStatus, setBookingStatus } from '../store/slices/booking.slice';

const BASE_URL = Constants.expoConfig?.extra?.apiUrl ?? 'http://localhost:3000';

class SocketService {
  private socket: Socket | null = null;

  connect() {
    if (this.socket?.connected) return;

    const token = store.getState().auth.accessToken;
    this.socket = io(`${BASE_URL}/bookings`, {
      auth: { token },
      transports: ['websocket'],
    });

    this.socket.on('connect', () => console.log('[Socket] Connected'));
    this.socket.on('disconnect', () => console.log('[Socket] Disconnected'));

    this.socket.on('confirmationUpdate', (data) => {
      store.dispatch(
        updateConfirmationStatus({
          bookingItemId: data.bookingItemId,
          vendorId: data.vendorId,
          status: data.status,
          timeRemaining: data.timeRemaining,
          replacement: data.replacement,
        }),
      );
    });

    this.socket.on('bookingStatusChange', (data) => {
      store.dispatch(setBookingStatus(data.status));
    });
  }

  joinBooking(bookingId: string) {
    this.socket?.emit('joinBooking', { bookingId });
  }

  leaveBooking(bookingId: string) {
    this.socket?.emit('leaveBooking', { bookingId });
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }
}

export const socketService = new SocketService();

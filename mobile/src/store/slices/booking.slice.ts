import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface SelectedVendor {
  vendorId: string;
  businessName: string;
  category: string;
  agreedPrice: number;
  primaryPhoto?: string;
}

export interface ConfirmationStatus {
  bookingItemId: string;
  vendorId: string;
  status: 'PENDING' | 'CONFIRMED' | 'DECLINED' | 'TIMEOUT';
  timeRemaining?: number;
  replacement?: {
    vendorId: string;
    businessName: string;
    basePrice: number;
    reasoning: string;
  };
}

export interface BookingState {
  selectedDate: string | null;
  selectedVendors: SelectedVendor[];
  activeBookingId: string | null;
  confirmationStatuses: Record<string, ConfirmationStatus>;
  bookingStatus: string | null;
  totalAmount: number;
}

const initialState: BookingState = {
  selectedDate: null,
  selectedVendors: [],
  activeBookingId: null,
  confirmationStatuses: {},
  bookingStatus: null,
  totalAmount: 0,
};

export const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    setSelectedDate(state, action: PayloadAction<string>) {
      state.selectedDate = action.payload;
      state.selectedVendors = [];
    },
    addVendor(state, action: PayloadAction<SelectedVendor>) {
      const exists = state.selectedVendors.find((v) => v.category === action.payload.category);
      if (exists) {
        state.selectedVendors = state.selectedVendors.map((v) =>
          v.category === action.payload.category ? action.payload : v,
        );
      } else {
        state.selectedVendors.push(action.payload);
      }
    },
    removeVendor(state, action: PayloadAction<string>) {
      state.selectedVendors = state.selectedVendors.filter((v) => v.vendorId !== action.payload);
    },
    setActiveBooking(state, action: PayloadAction<string>) {
      state.activeBookingId = action.payload;
    },
    updateConfirmationStatus(state, action: PayloadAction<ConfirmationStatus>) {
      state.confirmationStatuses[action.payload.bookingItemId] = action.payload;
    },
    setBookingStatus(state, action: PayloadAction<string>) {
      state.bookingStatus = action.payload;
    },
    setTotalAmount(state, action: PayloadAction<number>) {
      state.totalAmount = action.payload;
    },
    resetBooking(state) {
      Object.assign(state, initialState);
    },
  },
});

export const {
  setSelectedDate,
  addVendor,
  removeVendor,
  setActiveBooking,
  updateConfirmationStatus,
  setBookingStatus,
  setTotalAmount,
  resetBooking,
} = bookingSlice.actions;

export default bookingSlice.reducer;

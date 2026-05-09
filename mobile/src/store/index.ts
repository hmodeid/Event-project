import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/auth.slice';
import bookingReducer from './slices/booking.slice';
import vendorReducer from './slices/vendor.slice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    booking: bookingReducer,
    vendor: vendorReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

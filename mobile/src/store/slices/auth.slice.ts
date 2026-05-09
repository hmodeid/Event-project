import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface AuthState {
  userId: string | null;
  phone: string | null;
  role: 'CUSTOMER' | 'VENDOR' | 'ADMIN' | null;
  accessToken: string | null;
  language: 'ar' | 'en';
  hasProfile: boolean;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  userId: null,
  phone: null,
  role: null,
  accessToken: null,
  language: 'ar',
  hasProfile: false,
  isAuthenticated: false,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuth(state, action: PayloadAction<{
      userId: string;
      phone: string;
      role: 'CUSTOMER' | 'VENDOR' | 'ADMIN';
      accessToken: string;
      hasProfile: boolean;
    }>) {
      state.userId = action.payload.userId;
      state.phone = action.payload.phone;
      state.role = action.payload.role;
      state.accessToken = action.payload.accessToken;
      state.hasProfile = action.payload.hasProfile;
      state.isAuthenticated = true;
    },
    setLanguage(state, action: PayloadAction<'ar' | 'en'>) {
      state.language = action.payload;
    },
    setHasProfile(state, action: PayloadAction<boolean>) {
      state.hasProfile = action.payload;
    },
    logout(state) {
      Object.assign(state, initialState);
    },
  },
});

export const { setAuth, setLanguage, setHasProfile, logout } = authSlice.actions;
export default authSlice.reducer;

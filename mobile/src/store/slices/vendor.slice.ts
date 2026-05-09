import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface VendorListItem {
  id: string;
  businessName: string;
  businessNameAr: string;
  category: string;
  basePrice: number;
  overallRating: number;
  totalReviews: number;
  primaryPhoto?: string;
  serviceArea: string;
}

export interface VendorState {
  list: VendorListItem[];
  profile: any | null;
  blockedDates: string[];
  pendingRequests: any[];
  isLoading: boolean;
  error: string | null;
}

const initialState: VendorState = {
  list: [],
  profile: null,
  blockedDates: [],
  pendingRequests: [],
  isLoading: false,
  error: null,
};

export const vendorSlice = createSlice({
  name: 'vendor',
  initialState,
  reducers: {
    setVendorList(state, action: PayloadAction<VendorListItem[]>) {
      state.list = action.payload;
    },
    setVendorProfile(state, action: PayloadAction<any>) {
      state.profile = action.payload;
    },
    setBlockedDates(state, action: PayloadAction<string[]>) {
      state.blockedDates = action.payload;
    },
    setPendingRequests(state, action: PayloadAction<any[]>) {
      state.pendingRequests = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export const {
  setVendorList,
  setVendorProfile,
  setBlockedDates,
  setPendingRequests,
  setLoading,
  setError,
} = vendorSlice.actions;

export default vendorSlice.reducer;

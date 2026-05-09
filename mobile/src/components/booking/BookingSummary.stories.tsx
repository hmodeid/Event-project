import React from 'react';
import { View } from 'react-native';
import { ComponentMeta } from '@storybook/react-native';
import { BookingSummary } from './BookingSummary';
import { colors } from '../../theme';

const meta: ComponentMeta<typeof BookingSummary> = {
  title: 'Booking/BookingSummary',
  component: BookingSummary,
};

export default meta;

const vendors = [
  { vendorId: 'v1', businessName: 'Royal Decorations', category: 'DECORATION', agreedPrice: 2500 },
  { vendorId: 'v2', businessName: 'Crown Catering', category: 'CATERING', agreedPrice: 4000 },
  { vendorId: 'v3', businessName: 'Sweet Moments', category: 'CAKE', agreedPrice: 800 },
];

export const OneVendor = () => (
  <View style={{ padding: 16, backgroundColor: colors.white }}>
    <BookingSummary vendors={[vendors[0]]} />
  </View>
);

export const ThreeVendors = () => (
  <View style={{ padding: 16, backgroundColor: colors.white }}>
    <BookingSummary vendors={vendors} />
  </View>
);

export const PartialConfirmation = () => (
  <View style={{ padding: 16, backgroundColor: colors.white }}>
    <BookingSummary
      vendors={vendors}
      confirmationStatuses={{
        'item-1': { bookingItemId: 'item-1', vendorId: 'v1', status: 'CONFIRMED' },
        'item-2': { bookingItemId: 'item-2', vendorId: 'v2', status: 'PENDING' },
        'item-3': { bookingItemId: 'item-3', vendorId: 'v3', status: 'DECLINED' },
      }}
    />
  </View>
);

export const AllConfirmed = () => (
  <View style={{ padding: 16, backgroundColor: colors.white }}>
    <BookingSummary
      vendors={vendors}
      confirmationStatuses={{
        'item-1': { bookingItemId: 'item-1', vendorId: 'v1', status: 'CONFIRMED' },
        'item-2': { bookingItemId: 'item-2', vendorId: 'v2', status: 'CONFIRMED' },
        'item-3': { bookingItemId: 'item-3', vendorId: 'v3', status: 'CONFIRMED' },
      }}
    />
  </View>
);

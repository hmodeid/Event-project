import React from 'react';
import { ScrollView } from 'react-native';
import { ComponentMeta, ComponentStory } from '@storybook/react-native';
import { VendorCard } from './VendorCard';

const meta: ComponentMeta<typeof VendorCard> = {
  title: 'Vendor/VendorCard',
  component: VendorCard,
};

export default meta;

const baseVendor = {
  id: 'v1',
  businessName: 'Royal Decorations',
  businessNameAr: 'الديكور الملكي',
  category: 'DECORATION',
  basePrice: 2500,
  totalReviews: 48,
  onPress: () => {},
};

export const HighRated: ComponentStory<typeof VendorCard> = () => (
  <ScrollView contentContainerStyle={{ padding: 16 }}>
    <VendorCard {...baseVendor} overallRating={4.8} />
  </ScrollView>
);

export const LowRated: ComponentStory<typeof VendorCard> = () => (
  <ScrollView contentContainerStyle={{ padding: 16 }}>
    <VendorCard {...baseVendor} overallRating={2.5} totalReviews={3} />
  </ScrollView>
);

export const Selected: ComponentStory<typeof VendorCard> = () => (
  <ScrollView contentContainerStyle={{ padding: 16 }}>
    <VendorCard
      {...baseVendor}
      overallRating={4.5}
      isSelected
      onSelect={() => {}}
    />
  </ScrollView>
);

export const WithPhoto: ComponentStory<typeof VendorCard> = () => (
  <ScrollView contentContainerStyle={{ padding: 16 }}>
    <VendorCard
      {...baseVendor}
      overallRating={4.2}
      primaryPhoto="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=400"
      onSelect={() => {}}
    />
  </ScrollView>
);

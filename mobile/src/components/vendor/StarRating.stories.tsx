import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { ComponentMeta } from '@storybook/react-native';
import { StarRating } from './StarRating';
import { colors, typography, spacing } from '../../theme';

const meta: ComponentMeta<typeof StarRating> = {
  title: 'Vendor/StarRating',
  component: StarRating,
};

export default meta;

export const ReadOnly = () => (
  <View style={{ padding: 24, gap: spacing.md }}>
    {[1, 2, 3, 4, 4.5, 5].map((r) => (
      <View key={r} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <StarRating rating={r} />
        <Text style={{ ...typography.body, color: colors.navy }}>{r}</Text>
      </View>
    ))}
  </View>
);

export const Interactive = () => {
  const [rating, setRating] = useState(0);
  return (
    <View style={{ padding: 24, alignItems: 'center', gap: spacing.md }}>
      <Text style={{ ...typography.h3, color: colors.navy }}>Tap to rate</Text>
      <StarRating rating={rating} interactive onRate={setRating} size={32} />
      <Text style={{ ...typography.body, color: colors.gray }}>
        {rating > 0 ? `${rating} / 5` : 'Not rated yet'}
      </Text>
    </View>
  );
};

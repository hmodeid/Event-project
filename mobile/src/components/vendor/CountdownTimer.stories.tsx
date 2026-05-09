import React from 'react';
import { View, Text } from 'react-native';
import { ComponentMeta, ComponentStory } from '@storybook/react-native';
import { CountdownTimer } from './CountdownTimer';
import { colors, typography } from '../../theme';

const meta: ComponentMeta<typeof CountdownTimer> = {
  title: 'Vendor/CountdownTimer',
  component: CountdownTimer,
};

export default meta;

const future = (minutes: number) =>
  new Date(Date.now() + minutes * 60 * 1000).toISOString();

export const FullTime: ComponentStory<typeof CountdownTimer> = () => (
  <View style={{ padding: 32, alignItems: 'center', gap: 24 }}>
    <Text style={{ ...typography.h3, color: colors.navy }}>120 min remaining (large)</Text>
    <CountdownTimer deadlineIso={future(120)} size="lg" />
  </View>
);

export const Warning30Min: ComponentStory<typeof CountdownTimer> = () => (
  <View style={{ padding: 32, alignItems: 'center', gap: 24 }}>
    <Text style={{ ...typography.h3, color: colors.navy }}>Warning state (≤30 min)</Text>
    <CountdownTimer deadlineIso={future(25)} size="lg" />
  </View>
);

export const Expired: ComponentStory<typeof CountdownTimer> = () => (
  <View style={{ padding: 32, alignItems: 'center', gap: 24 }}>
    <Text style={{ ...typography.h3, color: colors.navy }}>Expired</Text>
    <CountdownTimer deadlineIso={future(-1)} size="lg" />
  </View>
);

export const SmallSize: ComponentStory<typeof CountdownTimer> = () => (
  <View style={{ padding: 32, flexDirection: 'row', gap: 16, alignItems: 'center' }}>
    <CountdownTimer deadlineIso={future(90)} size="sm" />
    <CountdownTimer deadlineIso={future(20)} size="sm" />
    <CountdownTimer deadlineIso={future(-1)} size="sm" />
  </View>
);

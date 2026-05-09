import React, { useState } from 'react';
import { View } from 'react-native';
import { ComponentMeta, ComponentStory } from '@storybook/react-native';
import { Input } from './Input';

const meta: ComponentMeta<typeof Input> = {
  title: 'Common/Input',
  component: Input,
};

export default meta;

export const Default: ComponentStory<typeof Input> = () => {
  const [val, setVal] = useState('');
  return (
    <View style={{ padding: 24 }}>
      <Input label="Phone Number" value={val} onChangeText={setVal} placeholder="+966 5XX XXX XXXX" />
    </View>
  );
};

export const WithError: ComponentStory<typeof Input> = () => (
  <View style={{ padding: 24 }}>
    <Input label="Phone Number" value="+966" onChangeText={() => {}} error="Please enter a valid Saudi mobile number" />
  </View>
);

export const ArabicRTL: ComponentStory<typeof Input> = () => (
  <View style={{ padding: 24 }}>
    <Input label="رقم الجوال" value="" onChangeText={() => {}} placeholder="+966 5XX XXX XXXX" />
  </View>
);

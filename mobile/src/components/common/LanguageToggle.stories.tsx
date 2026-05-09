import React from 'react';
import { View } from 'react-native';
import { ComponentMeta } from '@storybook/react-native';
import { LanguageToggle } from './LanguageToggle';
import { colors } from '../../theme';

const meta: ComponentMeta<typeof LanguageToggle> = {
  title: 'Common/LanguageToggle',
  component: LanguageToggle,
};

export default meta;

export const Default = () => (
  <View style={{ padding: 24, backgroundColor: colors.navy, alignItems: 'flex-end' }}>
    <LanguageToggle />
  </View>
);

export const OnLightBackground = () => (
  <View style={{ padding: 24, backgroundColor: colors.white, alignItems: 'flex-end' }}>
    <LanguageToggle />
  </View>
);

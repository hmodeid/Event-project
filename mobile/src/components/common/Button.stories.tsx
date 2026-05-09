import React from 'react';
import { View } from 'react-native';
import { ComponentMeta, ComponentStory } from '@storybook/react-native';
import { Button } from './Button';

const meta: ComponentMeta<typeof Button> = {
  title: 'Common/Button',
  component: Button,
  argTypes: {
    variant: { control: { type: 'select', options: ['primary', 'secondary', 'danger', 'ghost'] } },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
};

export default meta;

type Story = ComponentStory<typeof Button>;

export const Primary: Story = (args) => (
  <View style={{ padding: 24 }}>
    <Button {...args} title="Start Planning" onPress={() => {}} />
  </View>
);
Primary.args = { variant: 'primary' };

export const Secondary: Story = (args) => (
  <View style={{ padding: 24 }}>
    <Button {...args} title="View Details" onPress={() => {}} />
  </View>
);
Secondary.args = { variant: 'secondary' };

export const Danger: Story = (args) => (
  <View style={{ padding: 24 }}>
    <Button {...args} title="Cancel Booking" onPress={() => {}} />
  </View>
);
Danger.args = { variant: 'danger' };

export const Loading: Story = (args) => (
  <View style={{ padding: 24 }}>
    <Button {...args} title="Submitting..." onPress={() => {}} />
  </View>
);
Loading.args = { variant: 'primary', loading: true };

export const Disabled: Story = (args) => (
  <View style={{ padding: 24 }}>
    <Button {...args} title="Not Available" onPress={() => {}} />
  </View>
);
Disabled.args = { variant: 'primary', disabled: true };

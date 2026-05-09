import React from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from '../src/store';
import '../src/i18n';

export const decorators = [
  (Story) => (
    <Provider store={store}>
      <SafeAreaProvider>
        <Story />
      </SafeAreaProvider>
    </Provider>
  ),
];

export const parameters = {
  controls: { matchers: { date: /Date$/ } },
};

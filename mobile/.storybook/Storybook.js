import { getStorybookUI } from '@storybook/react-native';
import './main';

const StorybookUIRoot = getStorybookUI({
  asyncStorage: null,
  shouldDisableKeyboardAvoidingView: true,
});

export { StorybookUIRoot };

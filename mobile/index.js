import { registerRootComponent } from 'expo';

const IS_STORYBOOK = process.env.STORYBOOK === 'true';

let Root;
if (IS_STORYBOOK) {
  const { StorybookUIRoot } = require('./.storybook/Storybook');
  Root = StorybookUIRoot;
} else {
  Root = require('./App').default;
}

registerRootComponent(Root);

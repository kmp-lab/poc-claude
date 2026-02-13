import type { Config } from 'tailwindcss';
import uiPreset from '@beeoutbounder/ui/src/tailwind-preset';

const config: Config = {
  presets: [uiPreset as Config],
  content: ['./src/**/*.{ts,tsx}', '../../packages/ui/src/**/*.{ts,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;

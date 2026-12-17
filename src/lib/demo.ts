import { Platform } from 'react-native';

import type { RootRouteName } from '@/lib/auth/app-gate';

// Only a separately exported web demo can opt in. Never infer this from a URL.
export const IS_DEMO = Platform.OS === 'web' && process.env.EXPO_PUBLIC_DEMO_MODE === '1';

export const DEMO_ROUTES: ReadonlySet<RootRouteName> = new Set([
  '(tabs)',
  'recipe/[id]',
  'settings',
  'kitchen-setup',
  'image-credits',
]);

export const DEMO_PANTRY = [
  'bread',
  'peanut_butter',
  'jam',
  'cheddar_cheese',
  'butter',
  'chicken_breast',
  'olive_oil',
  'honey',
  'garlic',
  'rice',
  'frozen_vegetables',
  'soy_sauce',
  'water',
  'egg',
  'milk',
  'salt',
] as const;

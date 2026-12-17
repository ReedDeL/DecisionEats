import { afterEach, describe, expect, it, vi } from 'vitest';

import { BUNDLED_CATALOG, lookupIngredient } from '@/data/catalog';
import { decide } from '@/engine/decide';

vi.mock('react-native-url-polyfill/auto', () => ({}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('web demo', () => {
  it('requires an explicit build flag and excludes account, photo, and billing routes', async () => {
    vi.stubEnv('EXPO_PUBLIC_DEMO_MODE', undefined);
    const { IS_DEMO, DEMO_ROUTES } = await import('@/lib/demo');
    expect(IS_DEMO).toBe(false);
    expect(DEMO_ROUTES.has('(tabs)')).toBe(true);
    expect(DEMO_ROUTES.has('recipe/[id]')).toBe(true);
    for (const route of [
      'login',
      'auth/callback',
      'auth/reset-password',
      'membership',
      'scan',
    ] as const) {
      expect(DEMO_ROUTES.has(route)).toBe(false);
    }
  });

  it('uses the guest controller with an editable sample and never touches saved data', async () => {
    vi.stubEnv('EXPO_PUBLIC_DEMO_MODE', '1');
    vi.stubEnv('EXPO_PUBLIC_SUPABASE_URL', undefined);
    vi.stubEnv('EXPO_PUBLIC_SUPABASE_ANON_KEY', undefined);
    const disk = { getItem: vi.fn(), setItem: vi.fn(), removeItem: vi.fn() };
    vi.stubGlobal('localStorage', disk);
    const request = vi.fn();
    vi.stubGlobal('fetch', request);
    const { pantrySync } = await import('@/lib/pantry-sync-live');
    const { useKitchenStore, toEnginePreferences } = await import('@/store/kitchen');
    const { DEMO_PANTRY } = await import('@/lib/demo');
    const { authRoute } = await import('@/lib/auth/app-gate');

    const kitchen = useKitchenStore.getState();
    expect(pantrySync.getState().phase).toBe('guest');
    expect(authRoute(kitchen)).toBe('/');
    expect(kitchen.pantry).toEqual(DEMO_PANTRY);
    for (const id of DEMO_PANTRY) expect(lookupIngredient(id)).toBeDefined();
    function readyMeals() {
      const state = useKitchenStore.getState();
      return decide(
        BUNDLED_CATALOG,
        new Set(state.pantry),
        toEnginePreferences(state),
        30
      ).buckets.ready.map(({ recipe }) => recipe.id);
    }
    expect(readyMeals().slice(0, 4)).toContain('hc-staple-pbj');
    expect(readyMeals().slice(0, 4)).toContain('hc-staple-grilled-cheese');
    kitchen.togglePantryItem('bread');
    expect(readyMeals()).not.toContain('hc-staple-pbj');
    kitchen.togglePantryItem('bread');
    expect(readyMeals()).toContain('hc-staple-pbj');
    expect(request).not.toHaveBeenCalled();
    expect(disk.getItem).not.toHaveBeenCalled();
    expect(disk.setItem).not.toHaveBeenCalled();
    expect(disk.removeItem).not.toHaveBeenCalled();
  });
});

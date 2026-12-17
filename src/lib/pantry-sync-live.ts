import { useSyncExternalStore } from 'react';

import { DEMO_PANTRY, IS_DEMO } from '@/lib/demo';
import { createPantrySyncApi } from '@/lib/pantry-sync-api';
import { createPantrySyncController, GUEST_PANTRY_KEY } from '@/lib/pantry-sync';
import { setJSON, storage } from '@/lib/storage';
import { queryClient } from '@/lib/query-client';
import { supabase } from '@/lib/supabase';
import { installPantryMutationSink, useKitchenStore } from '@/store/kitchen';

export const pantrySync = createPantrySyncController({
  storage,
  api: createPantrySyncApi(supabase, queryClient),
  onPantry: (ids) => useKitchenStore.getState().replacePantryFromSync(ids),
});

installPantryMutationSink((id, present) => pantrySync.setIntent(id, present));

if (IS_DEMO) {
  // The guest controller reads the sample synchronously and owns subsequent edits.
  setJSON(GUEST_PANTRY_KEY, DEMO_PANTRY);
  void pantrySync.setIdentity(null);
  const kitchen = useKitchenStore.getState();
  kitchen.setEquipment(['microwave', 'stove', 'oven']);
  kitchen.completeOnboarding();
}

export function usePantrySyncState() {
  return useSyncExternalStore(pantrySync.subscribe, pantrySync.getState, pantrySync.getState);
}

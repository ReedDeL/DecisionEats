import { useEffect, useState } from 'react';

import { IS_DEMO } from '@/lib/demo';
import { supabase } from '@/lib/supabase';

export interface AuthSessionState {
  isLoading: boolean;
  isAuthenticated: boolean;
  hasVerifiedEmail: boolean;
  userId: string | null;
  email: string | null;
}

const initialAuthSessionState: AuthSessionState = {
  isLoading: !IS_DEMO,
  isAuthenticated: false,
  hasVerifiedEmail: false,
  userId: null,
  email: null,
};

export function useAuthSession(): AuthSessionState {
  const [state, setState] = useState(initialAuthSessionState);

  useEffect(() => {
    if (IS_DEMO) return;
    let active = true;
    let authEventSeen = false;

    void supabase.auth.getSession().then(({ data, error }) => {
      if (active && !authEventSeen) {
        setState({
          isLoading: false,
          isAuthenticated: !error && data.session !== null,
          hasVerifiedEmail: !error && !!data.session?.user.email_confirmed_at,
          userId: !error ? (data.session?.user.id ?? null) : null,
          email: !error ? (data.session?.user.email ?? null) : null,
        });
      }
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventSeen = true;
      if (active)
        setState({
          isLoading: false,
          isAuthenticated: session !== null,
          hasVerifiedEmail: !!session?.user.email_confirmed_at,
          userId: session?.user.id ?? null,
          email: session?.user.email ?? null,
        });
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return state;
}

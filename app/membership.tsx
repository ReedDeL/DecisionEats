import { Redirect, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Header } from '@/components/ui/Header';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useAuthSession } from '@/lib/auth/useAuthSession';
import { hostedTestCheckout, monthlyTestQuote } from '@/lib/subscription-checkout';
import { supabase } from '@/lib/supabase';
import { useKitchenStore } from '@/store/kitchen';
import { space } from '@/theme/tokens';

function SandboxCheckout({ userId }: { userId: string }) {
  const [price, setPrice] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);

  async function invoke(body: { action: 'quote' } | Record<string, never>) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session || session.user.id !== userId || !active.current)
      throw new Error('Account changed');
    const result = await supabase.functions.invoke('create-subscription-checkout', {
      body,
      headers: { Authorization: 'Bearer ' + session.access_token },
    });
    if (result.error || !active.current) throw new Error('Test checkout unavailable');
    return result.data as unknown;
  }

  async function proceed() {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError(false);
    try {
      if (price === null) {
        const quote = await monthlyTestQuote(invoke);
        if (active.current) setPrice(quote);
      } else {
        const url = await hostedTestCheckout(invoke);
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (active.current && session?.user.id === userId) window.location.assign(url);
      }
    } catch {
      if (active.current) {
        setPrice(null);
        setError(true);
      }
    } finally {
      inFlight.current = false;
      if (active.current) setBusy(false);
    }
  }

  return (
    <Card variant="alt">
      <Text variant="heading">Private Stripe test</Text>
      <Text variant="body" tone="muted">
        Invited test accounts only. Use test card details. This rehearsal won’t charge you or
        activate Plus.
      </Text>
      {price && (
        <Text accessibilityLiveRegion="polite" variant="bodyStrong">
          Test subscription · {price}
        </Text>
      )}
      {error && (
        <Text accessibilityLiveRegion="polite" variant="body">
          Test checkout is unavailable for this account. You can keep using Free.
        </Text>
      )}
      <PrimaryButton
        label={price ? 'Open Stripe test checkout' : 'Check test price'}
        onPress={() => void proceed()}
        loading={busy}
        variant="secondary"
        accessibilityHint={
          price
            ? 'Opens a test subscription on Stripe'
            : 'Shows the monthly test price for an invited account'
        }
      />
    </Card>
  );
}

export default function MembershipScreen() {
  const router = useRouter();
  const { userId, isLoading } = useAuthSession();
  const ready = useKitchenStore((state) => state.onboardingDone);
  if (Platform.OS !== 'web') return <Redirect href="/" />;

  return (
    <Screen header={<Header backLabel="Back" fallbackHref="/" />}>
      <View style={styles.column}>
        <Text variant="display">DecisionEats plans</Text>
        <Card>
          <Text variant="title">Free</Text>
          <Text variant="body">
            Choose a meal, plan your week and manage your pantry. Sign in with a verified account
            for photo scans. We plan to support Free with ads.
          </Text>
          <PrimaryButton
            label={ready ? 'Back to my kitchen' : 'Start free'}
            accessibilityHint="Opens DecisionEats"
            onPress={() => router.replace('/')}
          />
        </Card>
        <Card>
          <Text variant="title">Plus · Coming soon</Text>
          <Text variant="body">
            Get more pantry photo uploads and use DecisionEats without ads. Pricing and upload
            limits will be available before subscriptions open.
          </Text>
          {!isLoading && !userId && (
            <>
              <Text variant="caption" tone="muted">
                Invited to test checkout? Sign in, finish kitchen setup, then open Plans in
                Settings.
              </Text>
              <PrimaryButton
                label="Sign in"
                variant="ghost"
                onPress={() => router.push({ pathname: '/login', params: { intent: 'account' } })}
                accessibilityHint="Opens account sign-in"
              />
            </>
          )}
          {userId && !ready && (
            <Text variant="caption">
              Finish kitchen setup, then open Plans in Settings to access private testing.
            </Text>
          )}
        </Card>
        {!isLoading && userId && ready && <SandboxCheckout key={userId} userId={userId} />}
      </View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  column: { maxWidth: 590, width: '100%', alignSelf: 'center', gap: space.lg },
});

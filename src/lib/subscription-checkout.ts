/** The caller may navigate to hosted Checkout. Only a verified server event can change access. */
type Invoke = (body: { action: 'quote' } | Record<string, never>) => Promise<unknown>;

export async function monthlyTestQuote(invoke: Invoke): Promise<string> {
  const data = await invoke({ action: 'quote' });
  if (
    !data ||
    typeof data !== 'object' ||
    !('currency' in data) ||
    data.currency !== 'usd' ||
    !('interval' in data) ||
    data.interval !== 'month' ||
    !('unitAmount' in data) ||
    typeof data.unitAmount !== 'number' ||
    !Number.isSafeInteger(data.unitAmount) ||
    data.unitAmount <= 0
  ) {
    throw new Error('No valid test price');
  }
  return (
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
      data.unitAmount / 100
    ) + ' USD per month'
  );
}

export async function hostedTestCheckout(invoke: Invoke): Promise<string> {
  const data = await invoke({});
  if (!data || typeof data !== 'object' || !('url' in data) || typeof data.url !== 'string')
    throw new Error('Checkout link missing');
  const url = new URL(data.url);
  if (
    url.origin !== 'https://checkout.stripe.com' ||
    url.username ||
    url.password ||
    !/^\/c\/pay\/cs_test_[a-zA-Z0-9]+$/.test(url.pathname)
  ) {
    throw new Error('Unexpected checkout link');
  }
  return url.href;
}

export function checkoutReturnMessage(value: unknown): string | null {
  if (value === 'canceled') return 'Test checkout canceled. Your plan hasn’t changed.';
  if (value === 'returned') return 'Back from test checkout. No paid features have been activated.';
  return null;
}

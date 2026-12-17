import { describe, expect, it, vi } from 'vitest';
import {
  checkoutReturnMessage,
  hostedTestCheckout,
  monthlyTestQuote,
} from '@/lib/subscription-checkout';

describe('web test checkout', () => {
  it('shows server cents in USD before the separate checkout action', async () => {
    const url = 'https://checkout.stripe.com/c/pay/cs_test_123#stripe';
    const invoke = vi
      .fn()
      .mockResolvedValueOnce({ currency: 'usd', interval: 'month', unitAmount: 123 })
      .mockResolvedValueOnce({ url });
    await expect(monthlyTestQuote(invoke)).resolves.toBe('$1.23 USD per month');
    expect(invoke.mock.calls).toEqual([[{ action: 'quote' }]]);
    await expect(hostedTestCheckout(invoke)).resolves.toBe(url);
    expect(invoke.mock.calls[1]).toEqual([{}]);
  });
  it.each([
    null,
    { unitAmount: 0 },
    { unitAmount: 12.5 },
    { currency: 'cad' },
    { interval: 'year' },
  ])('rejects invalid quotes %o', async (change) => {
    await expect(
      monthlyTestQuote(
        async () => change && { currency: 'usd', interval: 'month', unitAmount: 100, ...change }
      )
    ).rejects.toThrow();
  });
  it.each([
    'https://checkout.stripe.com.fake.site/c/pay/cs_test_12',
    'https://checkout.stripe.com/c/pay/cs_live_12',
    'http://checkout.stripe.com/c/pay/cs_test_12',
    'javascript:void(0)',
    'https://someone@checkout.stripe.com/c/pay/cs_test_12',
  ])('rejects a non-sandbox URL %s', async (url) => {
    await expect(hostedTestCheckout(async () => ({ url }))).rejects.toThrow();
  });
  it('never treats the return URL as proof of paid access', () => {
    expect(checkoutReturnMessage('canceled')).toContain('canceled');
    expect(checkoutReturnMessage('returned')).toContain('No paid features');
    expect(checkoutReturnMessage('active')).toBeNull();
  });
});

import { needsNinCapture, needsTransactionSetup } from './transaction-gate';

const base = {
  kycComplete: false,
  phoneVerified: true,
  pinSet: true,
  transactionReady: false,
  ninVerified: true,
};

describe('mobile transaction gate mirrors web (phone + NIN + PIN)', () => {
  it('does not block on incomplete selfie/GPS KYC', () => {
    expect(needsTransactionSetup(base)).toBe(false);
  });

  it('blocks only for missing phone verification or PIN', () => {
    expect(needsTransactionSetup({ ...base, phoneVerified: false })).toBe(true);
    expect(needsTransactionSetup({ ...base, pinSet: false })).toBe(true);
    expect(needsTransactionSetup(null)).toBe(false);
  });

  it('captures NIN in-flow when not on file', () => {
    expect(needsNinCapture({ ...base, ninVerified: false })).toBe(true);
    expect(needsNinCapture(base)).toBe(false);
    expect(needsNinCapture(null)).toBe(false);
  });
});

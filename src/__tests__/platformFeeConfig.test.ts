import {
  FEE_SPONSOR_LOW_BALANCE_XLM,
  MAX_PROTOCOL_FEE_BPS,
  isFeeSponsorLowBalance,
  validateProtocolFeeBps,
} from '@/lib/platformFeeConfig';

describe('validateProtocolFeeBps', () => {
  it('accepts whole basis points within range', () => {
    expect(validateProtocolFeeBps(0)).toBeNull();
    expect(validateProtocolFeeBps(250)).toBeNull();
    expect(validateProtocolFeeBps(MAX_PROTOCOL_FEE_BPS)).toBeNull();
  });

  it('rejects fractional, negative and out-of-range values', () => {
    expect(validateProtocolFeeBps(1.5)).not.toBeNull();
    expect(validateProtocolFeeBps(-1)).not.toBeNull();
    expect(validateProtocolFeeBps(MAX_PROTOCOL_FEE_BPS + 1)).not.toBeNull();
    expect(validateProtocolFeeBps(Number.NaN)).not.toBeNull();
  });
});

describe('isFeeSponsorLowBalance', () => {
  it('uses the default threshold when none is given', () => {
    expect(isFeeSponsorLowBalance(FEE_SPONSOR_LOW_BALANCE_XLM - 1)).toBe(true);
    expect(isFeeSponsorLowBalance(FEE_SPONSOR_LOW_BALANCE_XLM)).toBe(false);
  });

  it('treats a balance below a custom threshold as low', () => {
    expect(isFeeSponsorLowBalance(9.99, 10)).toBe(true);
    expect(isFeeSponsorLowBalance(10, 10)).toBe(false);
  });

  it('fails safe when the balance could not be read', () => {
    expect(isFeeSponsorLowBalance(Number.NaN)).toBe(true);
    expect(isFeeSponsorLowBalance(Number.POSITIVE_INFINITY)).toBe(true);
  });
});

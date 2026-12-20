/** Highest protocol fee expressible in basis points (100%). */
export const MAX_PROTOCOL_FEE_BPS = 10000;

/** Default low-balance threshold for the fee sponsor account, in XLM. */
export const FEE_SPONSOR_LOW_BALANCE_XLM = 50;

/**
 * Validates a protocol fee value before it is submitted to the fee contract.
 * Returns an error message, or null when the value is acceptable.
 */
export function validateProtocolFeeBps(value: number): string | null {
  if (!Number.isInteger(value)) {
    return 'Fee must be a whole number of basis points.';
  }
  if (value < 0 || value > MAX_PROTOCOL_FEE_BPS) {
    return `Fee must be between 0 and ${MAX_PROTOCOL_FEE_BPS} basis points.`;
  }
  return null;
}

/**
 * Returns true when the fee sponsor balance should raise an alert.
 * A non-finite balance (failed or missing balance read) is treated as low, so the alert fires.
 */
export function isFeeSponsorLowBalance(
  balanceXlm: number,
  thresholdXlm: number = FEE_SPONSOR_LOW_BALANCE_XLM,
): boolean {
  if (!Number.isFinite(balanceXlm)) {
    return true;
  }
  return balanceXlm < thresholdXlm;
}

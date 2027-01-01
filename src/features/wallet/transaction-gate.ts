import type { TransactionReadiness } from './api';

/**
 * Mirror of the web transaction gate (registration-flow transactionGatePath):
 * only a missing verified phone or transaction PIN blocks the payment flow.
 * Selfie/GPS/consent (kycComplete) must never block a transaction, and a
 * missing NIN is collected inside the payment flow for both transfer scopes.
 */
export function needsTransactionSetup(
  readiness: TransactionReadiness | null,
): boolean {
  if (!readiness) return false;
  return !readiness.phoneVerified || !readiness.pinSet;
}

export function needsNinCapture(
  readiness: TransactionReadiness | null,
): boolean {
  return readiness?.ninVerified === false;
}

import { ApiError } from '@/api/client';

/**
 * Interstate pricing v4: one price per lane; the only choice is hub
 * collection vs doorstep last-mile. Amounts always come from the backend
 * quote response (including the breakdown), never client-side pricing.
 */
export type DeliveryOption = 'hub' | 'last_mile';

export type DeliveryOptionChoice = {
  value: DeliveryOption;
  label: string;
  promise: string;
};

export const DELIVERY_OPTIONS: readonly DeliveryOptionChoice[] = [
  {
    value: 'hub',
    label: 'Hub collection',
    promise:
      'Recipient collects the parcel at a Pepsa hub in the destination city.',
  },
  {
    value: 'last_mile',
    label: 'Doorstep delivery',
    promise:
      'Delivered to the recipient’s doorstep for an additional last-mile charge.',
  },
];

export const DEFAULT_DELIVERY_OPTION: DeliveryOption = 'hub';

export function deliveryOptionChoice(
  value: DeliveryOption,
): DeliveryOptionChoice {
  return (
    DELIVERY_OPTIONS.find((option) => option.value === value) ??
    DELIVERY_OPTIONS[0]
  );
}

/**
 * Payload fragment for quote/order requests. Interstate requests carry the
 * selected option; last-mile requests omit the key entirely so that flow is
 * unchanged.
 */
export function deliveryOptionField(
  interstate: boolean,
  selected: DeliveryOption,
): { deliveryOption?: DeliveryOption } {
  return interstate ? { deliveryOption: selected } : {};
}

export function isInterstateDeliveryType(
  deliveryType: string | undefined,
): boolean {
  return deliveryType?.trim().toLowerCase() === 'interstate';
}

export const BULK_COURIER_REQUIRED = 'BULK_COURIER_REQUIRED';

/**
 * User-facing message for a failed quote/order request. Backend interstate
 * pricing outcomes (bulk threshold, unavailable route, missing declared
 * value) already carry clean, actionable messages, so they surface as-is.
 */
export function orderRequestErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (!(error instanceof Error) || !error.message) return fallback;
  return error.message;
}

export function isBulkCourierRequired(error: unknown): boolean {
  return error instanceof ApiError && error.code === BULK_COURIER_REQUIRED;
}

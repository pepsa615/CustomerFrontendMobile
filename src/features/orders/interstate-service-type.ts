import { ApiError } from '@/api/client';

/**
 * Interstate service types priced by BAS. The client only carries the
 * selected type and its delivery promise; amounts always come from the
 * backend quote response, never from client-side pricing.
 */
export type InterstateServiceType =
  'standard_package' | 'standard_express' | 'prime_package' | 'prime_express';

export type InterstateServiceTypeOption = {
  value: InterstateServiceType;
  label: string;
  promise: string;
};

export const INTERSTATE_SERVICE_TYPES: readonly InterstateServiceTypeOption[] =
  [
    {
      value: 'standard_package',
      label: 'Standard Package',
      promise: 'Within 2–4 days; recipient collects at a designated spot.',
    },
    {
      value: 'standard_express',
      label: 'Standard Express',
      promise:
        'Within 12 working hours; recipient collects at a designated spot.',
    },
    {
      value: 'prime_package',
      label: 'Prime Package',
      promise: 'Within 2–4 days; delivered to the recipient’s doorstep.',
    },
    {
      value: 'prime_express',
      label: 'Prime Express',
      promise:
        'Within 12 working hours; delivered to the recipient’s doorstep.',
    },
  ];

export const DEFAULT_INTERSTATE_SERVICE_TYPE: InterstateServiceType =
  'standard_package';

export function interstateServiceTypeOption(
  value: InterstateServiceType,
): InterstateServiceTypeOption {
  return (
    INTERSTATE_SERVICE_TYPES.find((option) => option.value === value) ??
    INTERSTATE_SERVICE_TYPES[0]
  );
}

/**
 * Payload fragment for quote/order requests. Interstate requests carry the
 * selected type; last-mile requests omit the key entirely so that flow is
 * unchanged.
 */
export function interstateServiceTypeField(
  interstate: boolean,
  selected: InterstateServiceType,
): { interstateServiceType?: InterstateServiceType } {
  return interstate ? { interstateServiceType: selected } : {};
}

export function isInterstateDeliveryType(
  deliveryType: string | undefined,
): boolean {
  return deliveryType?.trim().toLowerCase() === 'interstate';
}

export const DELIVERY_OPTION_UNAVAILABLE = 'DELIVERY_OPTION_UNAVAILABLE';

export function isDeliveryOptionUnavailable(error: unknown): boolean {
  return (
    error instanceof ApiError && error.code === DELIVERY_OPTION_UNAVAILABLE
  );
}

function availableServiceTypes(details: unknown): InterstateServiceType[] {
  const candidates: unknown[] = Array.isArray(details)
    ? details
    : details && typeof details === 'object'
      ? [
          (details as Record<string, unknown>).availableServiceTypes,
          (details as Record<string, unknown>).availableInterstateServiceTypes,
          (details as Record<string, unknown>).availableTypes,
          (details as Record<string, unknown>).available,
        ].flatMap((value) => (Array.isArray(value) ? value : []))
      : [];
  const known = new Set<string>(
    INTERSTATE_SERVICE_TYPES.map((option) => option.value),
  );
  return candidates.filter(
    (value): value is InterstateServiceType =>
      typeof value === 'string' && known.has(value),
  );
}

/**
 * User-facing message for a failed quote/order request. An unoffered
 * interstate service type surfaces the backend's specific message (plus any
 * available types it names) so the user can pick another type; the selection
 * is never switched silently.
 */
export function orderRequestErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (!(error instanceof Error) || !error.message) return fallback;
  if (!isDeliveryOptionUnavailable(error)) return error.message;
  const available = availableServiceTypes(
    error instanceof ApiError ? error.details : undefined,
  ).filter(
    (value) =>
      !error.message.includes(value) &&
      !error.message.includes(interstateServiceTypeOption(value).label),
  );
  if (!available.length) return error.message;
  const labels = available.map(
    (value) => interstateServiceTypeOption(value).label,
  );
  return `${error.message} Available on this route: ${labels.join(', ')}.`;
}

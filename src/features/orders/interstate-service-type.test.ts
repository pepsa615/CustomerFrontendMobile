import { ApiError } from '@/api/client';
import {
  DEFAULT_INTERSTATE_SERVICE_TYPE,
  INTERSTATE_SERVICE_TYPES,
  interstateServiceTypeField,
  isDeliveryOptionUnavailable,
  isInterstateDeliveryType,
  orderRequestErrorMessage,
} from './interstate-service-type';

describe('interstate service types', () => {
  it('offers the four BAS service types with their exact promises', () => {
    expect(INTERSTATE_SERVICE_TYPES).toEqual([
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
    ]);
  });

  it('defaults to Standard Package', () => {
    expect(DEFAULT_INTERSTATE_SERVICE_TYPE).toBe('standard_package');
  });

  it('sends the selected type for interstate payloads', () => {
    expect(interstateServiceTypeField(true, 'prime_express')).toEqual({
      interstateServiceType: 'prime_express',
    });
    expect(
      JSON.stringify({
        ...interstateServiceTypeField(true, DEFAULT_INTERSTATE_SERVICE_TYPE),
      }),
    ).toBe('{"interstateServiceType":"standard_package"}');
  });

  it('omits the key entirely for last-mile payloads', () => {
    const field = interstateServiceTypeField(false, 'prime_express');
    expect(field).toEqual({});
    expect(JSON.stringify({ ...field })).toBe('{}');
  });

  it('recognises interstate delivery types regardless of casing', () => {
    expect(isInterstateDeliveryType('interstate')).toBe(true);
    expect(isInterstateDeliveryType('INTERSTATE')).toBe(true);
    expect(isInterstateDeliveryType('last_mile')).toBe(false);
    expect(isInterstateDeliveryType(undefined)).toBe(false);
  });
});

describe('unoffered interstate service type rejection', () => {
  const rejection = new ApiError(
    422,
    'DELIVERY_OPTION_UNAVAILABLE',
    'Standard Express is not available for Ibadan to Lagos.',
    {
      availableServiceTypes: [
        'standard_package',
        'prime_package',
        'prime_express',
      ],
    },
  );

  it('detects the specific backend error code', () => {
    expect(isDeliveryOptionUnavailable(rejection)).toBe(true);
    expect(
      isDeliveryOptionUnavailable(
        new ApiError(500, 'REQUEST_FAILED', 'Request failed'),
      ),
    ).toBe(false);
    expect(isDeliveryOptionUnavailable(new Error('offline'))).toBe(false);
  });

  it('shows the backend message and names the available types', () => {
    expect(orderRequestErrorMessage(rejection, 'Quote failed')).toBe(
      'Standard Express is not available for Ibadan to Lagos. ' +
        'Available on this route: Standard Package, Prime Package, Prime Express.',
    );
  });

  it('does not repeat available types the backend already named', () => {
    const named = new ApiError(
      422,
      'DELIVERY_OPTION_UNAVAILABLE',
      'Not available. Choose standard_package, prime_package or prime_express.',
      { availableServiceTypes: ['standard_package', 'prime_package'] },
    );
    expect(orderRequestErrorMessage(named, 'Quote failed')).toBe(
      'Not available. Choose standard_package, prime_package or prime_express.',
    );
  });

  it('shows the backend message alone when no details are provided', () => {
    const bare = new ApiError(
      422,
      'DELIVERY_OPTION_UNAVAILABLE',
      'That service type is not offered on this route.',
    );
    expect(orderRequestErrorMessage(bare, 'Quote failed')).toBe(
      'That service type is not offered on this route.',
    );
  });

  it('passes other errors through and falls back for unknown failures', () => {
    expect(
      orderRequestErrorMessage(
        new Error('Network unavailable'),
        'Quote failed',
      ),
    ).toBe('Network unavailable');
    expect(orderRequestErrorMessage('boom', 'Quote failed')).toBe(
      'Quote failed',
    );
  });
});

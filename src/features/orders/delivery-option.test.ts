import { ApiError } from '@/api/client';
import {
  DEFAULT_DELIVERY_OPTION,
  DELIVERY_OPTIONS,
  deliveryOptionField,
  isBulkCourierRequired,
  isInterstateDeliveryType,
  orderRequestErrorMessage,
} from './delivery-option';

describe('interstate delivery options (v4)', () => {
  it('offers hub collection vs doorstep delivery only', () => {
    expect(DELIVERY_OPTIONS.map((option) => option.value)).toEqual([
      'hub',
      'last_mile',
    ]);
    expect(DELIVERY_OPTIONS[0].label).toBe('Hub collection');
    expect(DELIVERY_OPTIONS[1].label).toBe('Doorstep delivery');
  });

  it('defaults to hub collection', () => {
    expect(DEFAULT_DELIVERY_OPTION).toBe('hub');
  });

  it('sends the selected option for interstate payloads', () => {
    expect(deliveryOptionField(true, 'last_mile')).toEqual({
      deliveryOption: 'last_mile',
    });
    expect(
      JSON.stringify({ ...deliveryOptionField(true, DEFAULT_DELIVERY_OPTION) }),
    ).toBe('{"deliveryOption":"hub"}');
  });

  it('omits the key entirely for last-mile payloads', () => {
    const field = deliveryOptionField(false, 'last_mile');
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

describe('interstate pricing error messages', () => {
  it('detects the bulk courier threshold', () => {
    const bulk = new ApiError(
      422,
      'BULK_COURIER_REQUIRED',
      'Parcels of 100 kg and above need our bulk courier service.',
    );
    expect(isBulkCourierRequired(bulk)).toBe(true);
    expect(isBulkCourierRequired(new Error('offline'))).toBe(false);
    expect(orderRequestErrorMessage(bulk, 'Quote failed')).toBe(bulk.message);
  });

  it('passes backend messages through and falls back for unknown failures', () => {
    expect(
      orderRequestErrorMessage(
        new ApiError(
          422,
          'ROUTE_UNAVAILABLE',
          'This interstate route is not available right now.',
        ),
        'Quote failed',
      ),
    ).toBe('This interstate route is not available right now.');
    expect(orderRequestErrorMessage('boom', 'Quote failed')).toBe(
      'Quote failed',
    );
  });
});

import { apiRequest } from '@/api/client';
import { ordersApi } from './api';

jest.mock('@/api/client', () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = jest.mocked(apiRequest);

const place = {
  address: '1 Ring Road',
  city: 'Ibadan',
  state: 'Oyo',
  country: 'Nigeria',
};
const destination = {
  address: '2 Allen Avenue',
  city: 'Lagos',
  state: 'Lagos',
  country: 'Nigeria',
};

beforeEach(() => {
  mockedApiRequest.mockReset();
  mockedApiRequest.mockResolvedValue({ id: 'order-1' });
});

describe('interstate delivery option payloads (v4)', () => {
  it('sends deliveryOption and declaredValue in the quick quote payload', async () => {
    await ordersApi.quickQuote('token', {
      pickup: place,
      delivery: destination,
      parcel: { category: 'Mail and small parcel' },
      returnOrder: false,
      termsAccepted: true,
      deliveryOption: 'last_mile',
      declaredValue: 50000,
    });
    expect(mockedApiRequest).toHaveBeenCalledWith(
      '/orders/quotes/quick',
      'token',
      expect.objectContaining({ method: 'POST' }),
    );
    const body = JSON.parse(
      (mockedApiRequest.mock.calls[0][2] as { body: string }).body,
    ) as Record<string, unknown>;
    expect(body.deliveryOption).toBe('last_mile');
    expect(body.declaredValue).toBe(50000);
    expect(body).not.toHaveProperty('interstateServiceType');
    expect(body.mobilityMethod).toBeUndefined();
  });

  it('sends deliveryOption in the order details payload', async () => {
    await ordersApi.updateDetails('token', 'order-1', {
      deliveryOption: 'hub',
    });
    expect(mockedApiRequest).toHaveBeenCalledWith(
      '/orders/order-1/details',
      'token',
      expect.objectContaining({ method: 'PATCH' }),
    );
    const body = JSON.parse(
      (mockedApiRequest.mock.calls[0][2] as { body: string }).body,
    ) as Record<string, unknown>;
    expect(body).toEqual({ deliveryOption: 'hub' });
  });

  it('leaves last-mile payloads without the field', async () => {
    await ordersApi.quickQuote('token', {
      mobilityMethod: 'motorcycle',
      pickup: place,
      delivery: { ...destination, city: 'Ibadan', state: 'Oyo' },
      parcel: { category: 'Mail and small parcel' },
      returnOrder: false,
      termsAccepted: true,
    });
    const body = JSON.parse(
      (mockedApiRequest.mock.calls[0][2] as { body: string }).body,
    ) as Record<string, unknown>;
    expect(body).not.toHaveProperty('deliveryOption');
    expect(body.mobilityMethod).toBe('motorcycle');
  });
});

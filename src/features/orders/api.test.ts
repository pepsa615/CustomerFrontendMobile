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

describe('interstate service type payloads', () => {
  it('sends interstateServiceType in the quick quote payload', async () => {
    await ordersApi.quickQuote('token', {
      pickup: place,
      delivery: destination,
      parcel: { category: 'Mail and small parcel' },
      returnOrder: false,
      termsAccepted: true,
      interstateServiceType: 'prime_package',
    });
    expect(mockedApiRequest).toHaveBeenCalledWith(
      '/orders/quotes/quick',
      'token',
      expect.objectContaining({ method: 'POST' }),
    );
    const body = JSON.parse(
      (mockedApiRequest.mock.calls[0][2] as { body: string }).body,
    ) as Record<string, unknown>;
    expect(body.interstateServiceType).toBe('prime_package');
    expect(body.mobilityMethod).toBeUndefined();
  });

  it('sends interstateServiceType in the order details payload', async () => {
    await ordersApi.updateDetails('token', 'order-1', {
      interstateServiceType: 'prime_express',
    });
    expect(mockedApiRequest).toHaveBeenCalledWith(
      '/orders/order-1/details',
      'token',
      expect.objectContaining({ method: 'PATCH' }),
    );
    const body = JSON.parse(
      (mockedApiRequest.mock.calls[0][2] as { body: string }).body,
    ) as Record<string, unknown>;
    expect(body).toEqual({ interstateServiceType: 'prime_express' });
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
    expect(body).not.toHaveProperty('interstateServiceType');
    expect(body.mobilityMethod).toBe('motorcycle');
  });
});

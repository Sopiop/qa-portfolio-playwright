import type { Booking } from '../api/types';

export const ADMIN = {
  username: process.env.BOOKER_USERNAME ?? 'admin',
  password: process.env.BOOKER_PASSWORD ?? 'password123',
};

export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  const suffix = Date.now().toString().slice(-6);
  return {
    firstname: `Qa${suffix}`,
    lastname: 'Portfolio',
    totalprice: 250,
    depositpaid: true,
    bookingdates: { checkin: '2027-01-10', checkout: '2027-01-15' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}

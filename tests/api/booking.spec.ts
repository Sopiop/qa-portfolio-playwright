import { test, expect } from '../../fixtures';
import { buildBooking, ADMIN } from '../../test-data/bookings';
import { isBooking, type Booking, type BookingIdItem, type CreateBookingResponse } from '../../api/types';

test.describe('Restful Booker API @api', () => {
  test('health check responds @smoke', async ({ bookingApi }) => {
    const res = await bookingApi.ping();
    expect(res.status()).toBe(201);
  });

  test.describe('Auth', () => {
    test('valid credentials return a token @smoke', async ({ bookingApi }) => {
      const body = await bookingApi.createToken(ADMIN.username, ADMIN.password);
      expect(body.token).toMatch(/^[a-z0-9]{10,}$/i);
    });

    test('invalid credentials are rejected without a token @regression', async ({ bookingApi }) => {
      const body = await bookingApi.createToken(ADMIN.username, 'wrong-password');
      expect(body.token).toBeUndefined();
      expect(body.reason).toBe('Bad credentials');
    });
  });

  test('full CRUD lifecycle of a booking @smoke @regression', async ({ bookingApi, authToken }) => {
    const payload = buildBooking();
    let id = 0;

    await test.step('POST /booking creates a booking', async () => {
      const res = await bookingApi.create(payload);
      expect(res.status()).toBe(200);
      const body = (await res.json()) as CreateBookingResponse;
      expect(body.bookingid).toBeGreaterThan(0);
      expect(isBooking(body.booking)).toBe(true);
      expect(body.booking).toEqual(payload);
      id = body.bookingid;
    });

    await test.step('GET /booking/:id returns the stored booking', async () => {
      const res = await bookingApi.get(id);
      expect(res.status()).toBe(200);
      expect(await res.json()).toEqual(payload);
    });

    await test.step('GET /booking?firstname= finds the booking id', async () => {
      const res = await bookingApi.listIds({ firstname: payload.firstname, lastname: payload.lastname });
      expect(res.status()).toBe(200);
      const ids = ((await res.json()) as BookingIdItem[]).map((b) => b.bookingid);
      expect(ids).toContain(id);
    });

    const updated: Booking = { ...payload, totalprice: 999, depositpaid: false, additionalneeds: 'Late checkout' };

    await test.step('PUT /booking/:id replaces the booking (token auth)', async () => {
      const res = await bookingApi.update(id, updated, authToken);
      expect(res.status()).toBe(200);
      expect(await res.json()).toEqual(updated);
    });

    await test.step('PATCH /booking/:id partially updates the booking', async () => {
      const res = await bookingApi.patch(id, { lastname: 'Patched' }, authToken);
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(isBooking(body)).toBe(true);
      expect(body).toEqual({ ...updated, lastname: 'Patched' });
    });

    await test.step('DELETE /booking/:id removes the booking', async () => {
      const res = await bookingApi.delete(id, authToken);
      // Restful Booker returns 201 Created on successful delete (documented API quirk).
      expect(res.status()).toBe(201);
    });

    await test.step('GET after delete returns 404', async () => {
      const res = await bookingApi.get(id);
      expect(res.status()).toBe(404);
    });
  });

  test.describe('Negative cases @regression', () => {
    test('GET non-existent booking returns 404', async ({ bookingApi }) => {
      const res = await bookingApi.get(999_999_999);
      expect(res.status()).toBe(404);
    });

    test('PUT without token is forbidden and booking is unchanged', async ({ bookingApi }) => {
      const original = buildBooking();
      const created = (await (await bookingApi.create(original)).json()) as CreateBookingResponse;

      const res = await bookingApi.update(created.bookingid, { ...original, firstname: 'Hacker' });
      expect(res.status()).toBe(403);

      const after = await bookingApi.get(created.bookingid);
      expect((await after.json()).firstname).toBe(original.firstname);
    });

    test('PUT with an invalid token is forbidden', async ({ bookingApi }) => {
      const res = await bookingApi.update(1, buildBooking(), 'invalid-token');
      expect(res.status()).toBe(403);
    });

    test('DELETE without token is forbidden', async ({ bookingApi }) => {
      const created = (await (await bookingApi.create(buildBooking())).json()) as CreateBookingResponse;
      const res = await bookingApi.delete(created.bookingid);
      expect(res.status()).toBe(403);
    });

    test('POST with missing required fields is not accepted', async ({ bookingApi }) => {
      const res = await bookingApi.create({ firstname: 'OnlyName' });
      // The API should ideally answer 400; it currently returns 500. Either way it must not succeed.
      expect(res.ok()).toBe(false);
      expect([400, 500]).toContain(res.status());
    });
  });
});

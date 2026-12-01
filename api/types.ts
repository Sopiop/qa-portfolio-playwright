export interface BookingDates {
  checkin: string;
  checkout: string;
}

export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: BookingDates;
  additionalneeds?: string;
}

export interface CreateBookingResponse {
  bookingid: number;
  booking: Booking;
}

export interface BookingIdItem {
  bookingid: number;
}

export interface AuthResponse {
  token?: string;
  reason?: string;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Lightweight runtime type guard: checks shape and primitive types of a Booking payload. */
export function isBooking(value: unknown): value is Booking {
  if (typeof value !== 'object' || value === null) return false;
  const b = value as Record<string, unknown>;
  const dates = b.bookingdates as Record<string, unknown> | undefined;
  return (
    typeof b.firstname === 'string' &&
    typeof b.lastname === 'string' &&
    typeof b.totalprice === 'number' &&
    typeof b.depositpaid === 'boolean' &&
    typeof dates === 'object' &&
    dates !== null &&
    typeof dates.checkin === 'string' &&
    ISO_DATE.test(dates.checkin) &&
    typeof dates.checkout === 'string' &&
    ISO_DATE.test(dates.checkout) &&
    (b.additionalneeds === undefined || typeof b.additionalneeds === 'string')
  );
}

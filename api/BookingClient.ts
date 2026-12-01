import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { AuthResponse, Booking } from './types';

/** Thin API client for Restful Booker. Tests assert on the raw APIResponse. */
export class BookingClient {
  constructor(private readonly request: APIRequestContext) {}

  async createToken(username: string, password: string): Promise<AuthResponse> {
    const res = await this.request.post('/auth', { data: { username, password } });
    return (await res.json()) as AuthResponse;
  }

  ping(): Promise<APIResponse> {
    return this.request.get('/ping');
  }

  listIds(params?: Record<string, string>): Promise<APIResponse> {
    return this.request.get('/booking', { params });
  }

  get(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`);
  }

  create(booking: Partial<Booking>): Promise<APIResponse> {
    return this.request.post('/booking', { data: booking });
  }

  update(id: number, booking: Booking, token?: string): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data: booking, headers: this.authHeader(token) });
  }

  patch(id: number, partial: Partial<Booking>, token?: string): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data: partial, headers: this.authHeader(token) });
  }

  delete(id: number, token?: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: this.authHeader(token) });
  }

  private authHeader(token?: string): Record<string, string> {
    return token ? { Cookie: `token=${token}` } : {};
  }
}

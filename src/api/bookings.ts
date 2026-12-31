import { Booking, SearchTab } from '../types';
import { API_BASE } from './config';

export interface CreateBookingPayload {
  destinationName: string;
  location: string;
  type: SearchTab;
  date: string;
  quantity: number;
  travelers: string;
  price: number;
}

export interface CheckoutSummary {
  bookingCount: number;
  pendingCount: number;
  confirmedCount: number;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
}

export interface CheckoutResponse {
  message: string;
  recipientEmail: string;
  confirmedBookingIds: string[];
  summary: CheckoutSummary;
  bookings: Booking[];
}

interface ApiErrorPayload {
  message?: string;
  fieldErrors?: Record<string, string>;
}

async function request<T>(path: string, token: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errorData = (await response.json()) as ApiErrorPayload;
      if (errorData.fieldErrors && Object.keys(errorData.fieldErrors).length > 0) {
        message = Object.values(errorData.fieldErrors).join(', ');
      } else if (errorData.message) {
        message = errorData.message;
      }
    } catch {
      // Keep fallback status message when response body is not JSON
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function fetchBookings(token: string): Promise<Booking[]> {
  return request<Booking[]>('/api/bookings', token);
}

export function fetchBookingSummary(token: string): Promise<CheckoutSummary> {
  return request<CheckoutSummary>('/api/bookings/summary', token);
}

export function createBooking(token: string, payload: CreateBookingPayload): Promise<Booking> {
  return request<Booking>('/api/bookings', token, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function confirmBooking(token: string, id: string): Promise<Booking> {
  return request<Booking>(`/api/bookings/${encodeURIComponent(id)}/confirm`, token, {
    method: 'PATCH',
  });
}

export function deleteBooking(token: string, id: string): Promise<void> {
  return request<void>(`/api/bookings/${encodeURIComponent(id)}`, token, {
    method: 'DELETE',
  });
}

export function checkoutBookings(
  token: string,
  bookingIds: string[]
): Promise<CheckoutResponse> {
  return request<CheckoutResponse>('/api/bookings/checkout', token, {
    method: 'POST',
    body: JSON.stringify({ bookingIds }),
  });
}

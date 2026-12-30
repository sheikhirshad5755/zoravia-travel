import { Booking, SearchTab } from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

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

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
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

export function fetchBookings(): Promise<Booking[]> {
  return request<Booking[]>('/api/bookings');
}

export function fetchBookingSummary(): Promise<CheckoutSummary> {
  return request<CheckoutSummary>('/api/bookings/summary');
}

export function createBooking(payload: CreateBookingPayload): Promise<Booking> {
  return request<Booking>('/api/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function confirmBooking(id: string): Promise<Booking> {
  return request<Booking>(`/api/bookings/${encodeURIComponent(id)}/confirm`, {
    method: 'PATCH',
  });
}

export function deleteBooking(id: string): Promise<void> {
  return request<void>(`/api/bookings/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function checkoutBookings(
  bookingIds: string[],
  email?: string
): Promise<CheckoutResponse> {
  return request<CheckoutResponse>('/api/bookings/checkout', {
    method: 'POST',
    body: JSON.stringify(email ? { bookingIds, email } : { bookingIds }),
  });
}
